import { useState } from 'react';
import { CardSupplyNotice } from '@/features/setup/CardSupplyNotice';
import { DifficultyPicker } from '@/features/setup/DifficultyPicker';
import { useFlow } from '@/features/setup/flow';
import { RulesFields } from '@/features/setup/RulesFields';
import { useCardSupply } from '@/features/setup/useCardSupply';
import { useStartMatch } from '@/features/setup/useStartMatch';
import { buildConfig, editRules, modeRules } from '@/stores/config';
import { useSetup } from '@/stores/setup';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';

export default function GameConfig() {
  const draft = useSetup();
  const { mode, label } = useFlow('rules');
  const rules = modeRules(mode, draft.rules);
  const { request, dialog } = useStartMatch();
  // Party Mode picks categories at random: keep one pick while this screen is open.
  const [seed] = useState(() => Date.now());

  const config = buildConfig(draft, seed);
  const { available, needed } = useCardSupply(config);

  return (
    <Screen
      title="Game rules"
      subtitle={label}
      footer={<Button size="lg" icon="play" label="Start game" disabled={!available} onPress={() => request(config)} />}>
      {mode === 'custom' && <DifficultyPicker />}
      <RulesFields
        rules={rules}
        onChange={(next) => draft.set({ rules: editRules(draft.rules, rules, next) })}
        roundChoices={mode === 'difficulty' ? [3, 6] : undefined}
        allowTarget={mode !== 'difficulty' && mode !== 'party'}
        allowSkips={mode !== 'party'}
      />
      <CardSupplyNotice available={available} needed={needed} />
      {dialog}
    </Screen>
  );
}
