'use client'
import { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { usePathname, useRouter } from 'next/navigation'
import BackLayer from '@/core/components/BackLayer'
import { Icon } from '@/core/components/v4'
import { ASK_EVENT, INSTRUCT_EVENT, type AgentContext } from '@/core/lib/agent-context'
import { clampWidth, lend, makeRoom, OWN_PAGE, readList, restore, say, set, shapeOf, show, useAssistant, useSize, waiting } from './store'
import './assistant-shell.css'

// Most pages are opened without it: its window comes with the first use
const Panel = dynamic(() => import('./Panel'), { ssr: false })

/** True while the assistant stands beside the page, which then has less room (AppShell makes the menu slim) */
export function useBeside() {
  const s = useAssistant()
  const size = useSize()
  const path = usePathname()
  return s.open && path !== OWN_PAGE && shapeOf(s.layout, size) === 'dock'
}

/**
 * The assistant on every page of the portal: floating on the right, beside the page, or full screen. Its own page is
 * app/assistant. Opened from the top bar, with ⌘J / Ctrl+J, or by a page that hands it something (core/lib/agent-context).
 */
export default function Assistant({ isLoggedIn }: { isLoggedIn: boolean }) {
  const s = useAssistant()
  const size = useSize()
  const path = usePathname()
  const router = useRouter()
  const own = path === OWN_PAGE
  const shape = shapeOf(s.layout, size)

  useEffect(() => { lend({ push: href => router.push(href), refresh: () => router.refresh() }) }, [router])
  useEffect(() => { restore(isLoggedIn) }, [isLoggedIn])
  const inUse = s.open || own
  useEffect(() => { if (inUse && isLoggedIn) void readList() }, [inUse, isLoggedIn])

  useEffect(() => {
    const open = () => { if (window.location.pathname !== OWN_PAGE) show({ open: true }) }
    const onAsk = (e: Event) => { open(); say(String((e as CustomEvent).detail ?? '')) }
    const onInstruct = (e: Event) => {
      const d = (e as CustomEvent).detail as { text?: string; ctx?: AgentContext } | undefined
      open(); say(String(d?.text ?? ''), d?.ctx)
    }
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'j' || window.location.pathname === OWN_PAGE) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener(ASK_EVENT, onAsk)
    window.addEventListener(INSTRUCT_EVENT, onInstruct)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener(ASK_EVENT, onAsk); window.removeEventListener(INSTRUCT_EVENT, onInstruct); window.removeEventListener('keydown', onKey) }
  }, [])

  // Another page opened under the full screen (a link in the menu, a notification): show it
  const was = useRef(path)
  useEffect(() => {
    if (was.current === path) return
    was.current = path
    if (!own && s.open && shape === 'full') makeRoom()
  }, [path, own, s.open, shape])

  if (!s.open || own) return null
  return (
    <aside className={`asst-at asst-at--${shape}`} role={shape === 'dock' ? undefined : 'dialog'} aria-modal={shape === 'full' || undefined} aria-label="Assistant" style={shape === 'dock' ? { ['--asst-w' as string]: `${s.width}px` } : undefined}>
      {shape !== 'dock' && <BackLayer onBack={() => show({ open: false })} />}
      {shape === 'dock' && <Edge width={s.width} />}
      <Panel place={shape} />
    </aside>
  )
}

let current = false
function toggle() { show({ open: !current }) }

/** Drag it to make the assistant wider or narrower; the arrow keys do it too */
function Edge({ width }: { width: number }) {
  const start = useRef<{ x: number; w: number } | null>(null)
  return <div className="asst-edge" role="separator" aria-orientation="vertical" aria-label="Width of the assistant" aria-valuenow={width} aria-valuemin={340} aria-valuemax={720} tabIndex={0}
    onPointerDown={e => { start.current = { x: e.clientX, w: width }; e.currentTarget.setPointerCapture(e.pointerId) }}
    onPointerMove={e => { if (start.current) set({ width: clampWidth(start.current.w + start.current.x - e.clientX) }) }}
    onPointerUp={() => { start.current = null; show({}) }}
    onKeyDown={e => { const by = e.key === 'ArrowLeft' ? 20 : e.key === 'ArrowRight' ? -20 : 0; if (by) show({ width: clampWidth(width + by) }) }} />
}

/** In the top bar, on every page. A dot says that it works, waits for a yes, or has answered while it was closed */
export function AssistantButton() {
  const s = useAssistant()
  const own = usePathname() === OWN_PAGE
  useEffect(() => { current = s.open }, [s.open])
  if (own) return null
  const sign = s.open ? '' : s.busy ? 'busy' : waiting(s.messages).length || s.news ? 'news' : ''
  return (
    <button type="button" className={`asst-open${s.open ? ' on' : ''}`} aria-expanded={s.open} aria-label="Assistant" title="Ask, or say what to do (⌘J or Ctrl+J)" onClick={toggle}>
      <Icon name="spark" size={20} /><span>Ask</span>{sign && <i className={sign} />}
    </button>
  )
}
