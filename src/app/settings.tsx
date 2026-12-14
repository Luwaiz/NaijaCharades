import { useRouter } from 'expo-router';
import { useState } from 'react';
import { DEFAULT_RULES } from '@/engine/rules';
import { FeelSettings } from '@/features/settings/FeelSettings';
import { RulesFields } from '@/features/setup/RulesFields';
import { useHistory } from '@/stores/history';
import { useSettings } from '@/stores/settings';
import { saveDefaultRules } from '@/stores/setup';
import { colors } from '@/theme';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

export default function Settings() {
  const router = useRouter();
  const rules = useSettings((s) => s.rules);
  const [clearing, setClearing] = useState(false);
  return (
    <Screen title="Settings">
      <FeelSettings />

      <Txt variant="heading">Default game settings</Txt>
      <Txt color={colors.onInkSoft}>Used by Quick Play and filled in for every new game.</Txt>
      <RulesFields rules={rules} onChange={saveDefaultRules} />
      <Button size="sm" tone="ink" label="Restore defaults" onPress={() => saveDefaultRules(DEFAULT_RULES)} />

      <Txt variant="heading">More</Txt>
      <Button tone="cream" icon="help" label="How to play" onPress={() => router.push('/onboarding')} />
      <Button tone="coral" icon="trash" label="Clear game history" onPress={() => setClearing(true)} />
      <Txt center color={colors.onInkSoft}>
        Naija Charades works offline. Your games stay on this phone.
      </Txt>
      <Dialog
        visible={clearing}
        title="Clear history?"
        message="Past games, stats and the leaderboard will be deleted."
        confirmLabel="Clear"
        onConfirm={() => {
          useHistory.getState().clear();
          setClearing(false);
        }}
        onCancel={() => setClearing(false)}
      />
    </Screen>
  );
}
