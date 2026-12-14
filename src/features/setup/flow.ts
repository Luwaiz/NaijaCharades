import type { Href } from 'expo-router';
import { MODES, type Mode } from '@/engine/modes';
import { useSetup } from '@/stores/setup';

type Step = Mode['steps'][number];

export const stepHref = (step: Step): Href => `/setup/${step}`;

/** Where a setup screen sits in the chosen mode's steps. */
export function useFlow(step: Step) {
  const mode = useSetup((s) => s.mode);
  const { steps, name } = MODES[mode];
  const index = steps.indexOf(step);
  const following = steps[index + 1];
  return {
    mode,
    label: `${name} · step ${index + 1} of ${steps.length}`,
    next: following ? stepHref(following) : null,
  };
}
