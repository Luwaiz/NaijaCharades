import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useFlow } from '@/features/setup/flow';
import { PackGrid } from '@/features/setup/PackGrid';
import { SelectionSummary } from '@/features/setup/SelectionSummary';
import { usePlayablePacks } from '@/stores/packs';
import { MAX_MIX, toggleInMix, useSetup } from '@/stores/setup';
import { Button } from '@/ui/Button';
import { Row } from '@/ui/layout';
import { useResponsive } from '@/ui/responsive';
import { Screen } from '@/ui/Screen';

export default function CategorySelect() {
  const router = useRouter();
  const packs = usePlayablePacks();
  const { packIds, categoryId, set } = useSetup();
  const { mode, label, next } = useFlow('categories');
  const single = mode === 'category';
  // Leaves out packs deleted since they were picked, and any beyond the limit.
  const mix = packIds.filter((id) => packs.some((p) => p.id === id)).slice(0, MAX_MIX);
  const selected = single ? [categoryId] : mix;
  const total = packs.filter((p) => selected.includes(p.id)).reduce((n, p) => n + p.cards.length, 0);
  const { isShort } = useResponsive();

  const summary = !single && <SelectionSummary chosen={mix.length} max={MAX_MIX} />;
  const clear = !single && mix.length > 0 && <Button size="sm" tone="ink" label="Clear all" onPress={() => set({ packIds: [] })} />;
  const proceed = (
    <Button
      size="lg"
      label={total ? `Next (${total} cards)` : 'Pick a category'}
      disabled={!total || !next}
      onPress={() => {
        if (!next) return;
        if (!single) set({ packIds: mix });
        router.push(next);
      }}
    />
  );

  return (
    <Screen
      wide
      title={single ? 'Pick one category' : `Pick up to ${MAX_MIX} categories`}
      subtitle={label}
      footer={
        isShort ? (
          <Row>
            <View style={styles.summary}>{summary}</View>
            {clear}
            <View style={styles.proceed}>{proceed}</View>
          </Row>
        ) : (
          <>
            {summary}
            {proceed}
          </>
        )
      }>
      {!isShort && clear}
      <PackGrid
        packs={packs}
        selected={selected}
        onPress={(p) => set(single ? { categoryId: p.id } : { packIds: toggleInMix(mix, p.id) })}
      />
      {mode === 'custom' && <Button tone="ink" icon="plus" label="Make your own word pack" onPress={() => router.push('/packs')} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { flex: 1 },
  proceed: { flex: 1 },
});
