/**
 * Work-trade and food, one rule for every screen, export and agreement (Sonia, 28 Nov: "if people do 20 h a week or
 * more then they get full bed exchange and pay for food 20 usd"). From `stays.food.fromHours` hours a week (20) the
 * bed is covered and the stay pays `stays.food.perDay` (USD 20) a day for food. Under that, the room's price applies;
 * what fewer hours take off the price is still being worked out (the pricing proposal), so nothing is taken off here.
 */
import { STAY_SETTINGS, type StaySettings } from './config'

export interface WorkTrade {
  /** The bed is covered by their hours */
  covered: boolean
  /** Food a day, when covered */
  perDay: number
  /** Food for the whole stay (perDay × nights), when covered and the nights are known */
  food: number | null
  /** The hours a week that cover the bed (20) */
  fromHours: number
}

export function workTradeOf(
  hoursPerWeek: number | null | undefined,
  nights: number | null | undefined,
  rule: StaySettings['food'] | undefined = STAY_SETTINGS?.food,
): WorkTrade {
  const fromHours = rule?.fromHours && rule.fromHours > 0 ? rule.fromHours : 20
  const perDay = rule?.perDay && rule.perDay > 0 ? rule.perDay : 0
  const covered = (hoursPerWeek ?? 0) >= fromHours
  return { covered, perDay, food: covered && perDay > 0 && nights ? Math.round(perDay * nights * 100) / 100 : null, fromHours }
}
