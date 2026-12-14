import type { Outcome } from './types';

/** Screen-normal gravity in m/s². Positive: screen faces the floor. */
const TILT_TRIGGER = 6.5;
export const TILT_UPRIGHT = 3.5;

const G = 9.81;
/** How much of each new reading to take. Keeps one jolt from counting as a tilt. */
const SMOOTHING = 0.5;

/**
 * Converts an accelerometer z reading (in g) to the convention above. With the screen facing
 * the sky iOS reports -1 and Android +1, so only Android needs its sign flipped.
 */
export function screenDownGravity(zInG: number, platform: string): number {
  return (platform === 'android' ? -zInG : zInG) * G;
}

export function smooth(previous: number | null, next: number): number {
  return previous === null ? next : previous + (next - previous) * SMOOTHING;
}

export interface TiltState {
  armed: boolean;
}

export const initialTilt: TiltState = { armed: false };

export function detectTilt(state: TiltState, z: number): [TiltState, Outcome | null] {
  if (Math.abs(z) < TILT_UPRIGHT) return [{ armed: true }, null];
  if (!state.armed || Math.abs(z) < TILT_TRIGGER) return [state, null];
  return [{ armed: false }, z > 0 ? 'correct' : 'missed'];
}
