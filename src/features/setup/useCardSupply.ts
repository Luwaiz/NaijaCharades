import { uniqueCards } from '@/engine/reducer';
import { cardsNeeded } from '@/engine/rules';
import type { MatchConfig } from '@/engine/types';
import { allPacks, usePacks } from '@/stores/packs';

/** How many words this setup can draw on, against how many the game may use. */
export function useCardSupply(config: MatchConfig) {
  const custom = usePacks((s) => s.custom);
  const available = uniqueCards(allPacks(custom).filter((p) => config.packIds.includes(p.id)).flatMap((p) => p.cards)).filter(
    (c) => !config.difficulties || config.difficulties.includes(c.difficulty),
  ).length;
  return { available, needed: cardsNeeded(config) };
}
