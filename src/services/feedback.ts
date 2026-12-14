import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useSettings } from '@/stores/settings';
import { haptic } from './haptics';

const sources = {
  correct: require('../../assets/sounds/correct.wav'),
  skip: require('../../assets/sounds/skip.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  go: require('../../assets/sounds/go.wav'),
  timeUp: require('../../assets/sounds/time-up.wav'),
  win: require('../../assets/sounds/win.wav'),
  drumroll: require('../../assets/sounds/drumroll.wav'),
};
type Sound = keyof typeof sources;

const players: Partial<Record<Sound, AudioPlayer>> = {};
let configured = false;

function play(name: Sound) {
  if (!useSettings.getState().sound) return;
  try {
    if (!configured) {
      configured = true;
      // Keep the party's music playing underneath the effects.
      setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => {});
    }
    const player = (players[name] ??= createAudioPlayer(sources[name]));
    player
      .seekTo(0)
      .catch(() => {})
      .then(() => player.play());
  } catch {
    // Sound is a nicety: never let it interrupt a turn.
  }
}

/** Sound and vibration for each game moment. The holder cannot see the screen. */
export const feedback = {
  countdown: () => (haptic.tick(), play('tick')),
  start: () => (haptic.tick(), play('go')),
  correct: () => (haptic.correct(), play('correct')),
  missed: () => (haptic.missed(), play('skip')),
  timeUp: () => (haptic.timeUp(), play('timeUp')),
  drumroll: () => (haptic.tick(), play('drumroll')),
  win: () => (haptic.correct(), play('win')),
  /** Lets the player hear and feel a setting they have just switched on. */
  preview: () => (haptic.correct(), play('correct')),
};
