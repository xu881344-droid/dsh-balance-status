/**
 * Host half of the balance status bar bundle.
 * Copyright (c) 2026 Tovan. MIT License. Project: DSH Balance Status Bar.
 *
 * The browser widget renders the bar; this half only declares the settings
 * form so the browser can read and write the fields over the settings Remote.
 * Every field is volatile so the settings forms can edit it without restarting
 * the plugin, and each write persists through the active profile patch.
 */
import z from '@deepseek-ai/schemastery'

export const Config = z.object({
  /** Full-scale amount: the bar is full at this balance. Also the legacy manual balance field. */
  balance: z.number().default(100).volatile(),
  /** Warning line: below it the bar turns highlight yellow, above it sky blue. */
  warningLine: z.number().default(20).volatile(),
  /** Fill color while the balance is below the warning line. */
  fillLow: z.string().default('#FFD400').volatile(),
  /** Fill color while the balance is at or above the warning line. */
  fillHigh: z.string().default('#87CEEB').volatile(),
  /** Optional background image (data URL) chosen by the user. */
  backgroundImage: z.string().default('').volatile(),
  /** Ambient surface effect: wave | maple | rain | sakura | meteor. */
  effect: z.string().default('wave').volatile(),
})

export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
}
