/** A screen whose short side is at least this many points is treated as a tablet. */
const TABLET_SHORT_SIDE = 600;

export const isTabletSize = (width: number, height: number) => Math.min(width, height) >= TABLET_SHORT_SIDE;

/**
 * How much to grow or shrink text and controls for a screen. Ordinary phones are 1, very
 * narrow ones a little less, and tablets up to 1.5 so the game reads across a room.
 */
export function deviceScale(width: number, height: number): number {
  const short = Math.min(width, height);
  if (short < 360) return 0.88;
  if (!isTabletSize(width, height)) return 1;
  return Math.min(1.5, 1 + (short - 500) / 700);
}
