import type { Difficulty } from '@/engine/types';
import { useSetup } from '@/stores/setup';
import { Segmented } from '@/ui/Segmented';
import { Txt } from '@/ui/Txt';

const LEVELS: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export function DifficultyPicker() {
  const { difficulties, set } = useSetup();
  const toggle = (level: Difficulty) =>
    set({ difficulties: difficulties.includes(level) ? difficulties.filter((d) => d !== level) : [...difficulties, level] });
  return (
    <>
      <Txt variant="label">Difficulty</Txt>
      <Segmented options={LEVELS} value={difficulties} onChange={toggle} />
    </>
  );
}
