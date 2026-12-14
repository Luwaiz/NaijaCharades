import { feedback } from '@/services/feedback';
import { useSettings } from '@/stores/settings';
import { ToggleRow } from '@/ui/ToggleRow';
import { Txt } from '@/ui/Txt';

/** Sound, vibration and motion. Turning one on plays a sample. */
export function FeelSettings() {
  const { haptics, sound, reducedMotion, set } = useSettings();
  const toggle = (key: 'sound' | 'haptics') => (on: boolean) => {
    set({ [key]: on });
    if (on) feedback.preview();
  };
  return (
    <>
      <Txt variant="heading">Sound and feel</Txt>
      <ToggleRow label="Sound" hint="Ticks, buzzer and cheers" value={sound} onChange={toggle('sound')} />
      <ToggleRow label="Vibration" value={haptics} onChange={toggle('haptics')} />
      <ToggleRow label="Reduce motion" hint="Calmer animations" value={reducedMotion} onChange={(v) => set({ reducedMotion: v })} />
    </>
  );
}
