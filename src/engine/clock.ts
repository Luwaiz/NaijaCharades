/** A longer silence than this between timer ticks means the app was suspended. */
export const MAX_TICK_GAP_MS = 1500;

/**
 * The last moment the turn was really running. Pausing as of this time means a phone call
 * or screen lock never eats the clock, even if the background event arrives late.
 */
export function lastAliveAt(lastTick: number, now: number): number {
  return now - lastTick > MAX_TICK_GAP_MS ? lastTick : now;
}
