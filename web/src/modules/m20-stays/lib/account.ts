/**
 * A booker's Protopia Portal account, server only (service role). Two ways in, one ending:
 *
 * - On the booking's "Your account" step (Sonia, 29 Nov: "sign in, their email prefilled and set password, and then
 *   option to continue as guest") they choose a password with the request: startAccount makes the account at once,
 *   with the email NOT confirmed. Supabase refuses to sign in an unconfirmed email ("Confirm email" is on for the
 *   project: its public auth settings say mailer_autoconfirm false), and the stay is not joined to the account yet.
 *   Opening the private link proves the email: claimOnFirstOpen joins them, then finishChosenAccount confirms it, only
 *   for the request the password was chosen on. An email that already has an account (or an earlier placeholder) is
 *   never touched here.
 * - Later, on the private link: AccountBox → /api/stays/link/[token]/account sets the password, then finishAccount.
 *
 * As with any sign-up by email and password, someone could type another person's email: the account still waits for
 * that person to open the link we email them, and the request email says to ignore it if they didn't ask.
 */
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { COMMUNITY_NAME } from '@/core/lib/instance'
import { logStay, profileByEmail } from './server'
import { setAvatar } from './photo'
import type { StayPersonRow, StayRow } from './types'

/** 8 to 72 characters (bcrypt reads no further than 72) */
export const goodPassword = (p: unknown): p is string => typeof p === 'string' && p.length >= 8 && p.length <= 72

/** The account for a new booker who chose a password: 'made', or 'exists' (that email has a profile already: left alone) */
export async function startAccount(service: SupabaseClient, p: { email: string; firstName: string; lastName?: string | null; password: string; stayId: string }): Promise<'made' | 'exists'> {
  const email = p.email.trim().toLowerCase()
  if (await profileByEmail(service, email)) return 'exists'
  const { data, error } = await service.auth.admin.createUser({
    email, password: p.password, email_confirm: false,
    user_metadata: { first_name: p.firstName.trim(), last_name: p.lastName?.trim() || undefined, placeholder: true, password_for_stay: p.stayId },
  })
  if (error || !data.user) return 'exists'
  // As a placeholder: outside Members until it's theirs
  await service.from('user_profiles').update({ approved: false, last_name: p.lastName?.trim() || null }).eq('id', data.user.id)
  return 'made'
}

/**
 * On the first opening of the booker's link, once claimOnFirstOpen has joined them to their profile: a password chosen
 * on this request becomes their account. One chosen on another request whose link was never opened stops counting
 * (whoever typed it never proved the email).
 */
export async function finishChosenAccount(service: SupabaseClient, stay: StayRow, person: StayPersonRow, profileId: string | null) {
  if (!person.is_booker || !profileId || !person.email) return
  const { data } = await service.auth.admin.getUserById(profileId)
  const user = data.user
  const forStay = user?.user_metadata?.password_for_stay as string | undefined
  if (!user || !forStay || user.email?.toLowerCase() !== person.email.toLowerCase()) return
  if (forStay !== stay.id) {
    const bytes = crypto.getRandomValues(new Uint8Array(24))
    await service.auth.admin.updateUserById(user.id, {
      password: btoa(String.fromCharCode(...bytes)), user_metadata: { ...user.user_metadata, password_for_stay: null },
    })
    await logStay(service, stay.id, 'warning', { body: 'A password chosen on another request for this email no longer counts: they can choose one on their link' })
    return
  }
  await finishAccount(service, user, person, stay)
}

/**
 * A later opening of the booker's link: is the password chosen on this request settled (made into their account, or
 * never chosen here)? Waits up to about 5 seconds for a first opening that is still at work. False: still waiting
 * after that, so the caller finishes it.
 */
export async function chosenAccountSettled(service: SupabaseClient, stay: StayRow, person: StayPersonRow): Promise<boolean> {
  if (!person.email) return true
  const found = await profileByEmail(service, person.email.toLowerCase())
  if (!found?.placeholder) return true
  for (let i = 0; i < 10; i++) {
    const { data } = await service.auth.admin.getUserById(found.id)
    if (data.user?.user_metadata?.password_for_stay !== stay.id) return true
    await new Promise(r => setTimeout(r, 500))
  }
  return false
}

/**
 * The account becomes theirs: email confirmed, no longer a placeholder (with the password, when it's set now), member
 * once the deposit is checked (stays_promote), their "Who sees you" choice, and the booking's photo as their profile
 * photo when they have none. Throws when the account can't be saved; the rest only logs.
 */
export async function finishAccount(service: SupabaseClient, user: User, person: StayPersonRow, stay: StayRow, password?: string) {
  const { error } = await service.auth.admin.updateUserById(user.id, {
    ...(password ? { password } : {}), email_confirm: true,
    user_metadata: { ...user.user_metadata, placeholder: false, password_for_stay: null },
  })
  if (error) throw new Error(error.message)
  await service.rpc('stays_promote', { p_profile: user.id })
  // No longer a placeholder: `approved` back to true, like anyone who signed up (Members then shows them as their own
  // "Show me to other members" says; the booking tells them members "find each other in Members"). Admin's Account
  // said "Placeholder profile" after the account was made (QA, 29 Nov).
  // Who sees you, as the booker chose it in the booking (shared unless they made it private): their own switch, now
  // that the account is theirs (Sonia, 28 Nov: "the show my profile should be another slide … default is it is shared")
  const shownChoice = person.is_booker && typeof stay.answers?.show_profile === 'boolean' ? { show_to_members: stay.answers.show_profile } : {}
  const { error: shown } = await service.from('user_profiles').update({ approved: true, ...shownChoice }).eq('id', user.id)
  if (shown) await logStay(service, stay.id, 'warning', { body: `Account made, but the profile wasn't updated (out of placeholder, "Show me to other members"): ${shown.message}` })
  const { data: mine } = await service.from('stay_people').select('photo_path').eq('id', person.id).maybeSingle()
  const path = (mine as { photo_path?: string | null } | null)?.photo_path
  if (path) {
    const { data: prof } = await service.from('user_profiles').select('avatar_url').eq('id', user.id).maybeSingle()
    if (!prof?.avatar_url) {
      const { data: file } = await service.storage.from('stay-photos').download(path)
      if (file) await setAvatar(service, user.id, { bytes: new Uint8Array(await file.arrayBuffer()), type: file.type || 'image/jpeg' })
    }
  }
  await logStay(service, stay.id, 'changed', { body: `${person.first_name} made their ${COMMUNITY_NAME} Portal account`, data: { person: person.id } })
}
