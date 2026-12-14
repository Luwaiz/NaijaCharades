import * as Haptics from 'expo-haptics';
import { useSettings } from '@/stores/settings';

function run(effect: () => Promise<void>) {
  if (useSettings.getState().haptics) effect().catch(() => {});
}

export const haptic = {
  tap: () => run(() => Haptics.selectionAsync()),
  tick: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  correct: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  missed: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  timeUp: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
