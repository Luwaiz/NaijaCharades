import { BUILTIN_PACKS } from '.';

const all = BUILTIN_PACKS.flatMap((p) => p.cards.map((card) => ({ card, pack: p })));
const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const repeated = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);

test('there are 17 categories and at least 500 entries', () => {
  expect(BUILTIN_PACKS).toHaveLength(17);
  expect(all.length).toBeGreaterThanOrEqual(500);
});

test('ids and words are unique across the whole database', () => {
  expect(repeated(BUILTIN_PACKS.map((p) => p.id))).toEqual([]);
  expect(repeated(all.map(({ card }) => card.id))).toEqual([]);
  expect(repeated(all.map(({ card }) => normalise(card.text)))).toEqual([]);
});

test('every entry is well formed', () => {
  const problems = all.filter(({ card, pack }) => {
    const { id, text, difficulty, category, ...optional } = card;
    return (
      !id.startsWith(pack.id + '-') ||
      category !== pack.id ||
      !['easy', 'medium', 'hard'].includes(difficulty) ||
      text !== text.trim() ||
      text.length === 0 ||
      text.length > 80 ||
      Object.entries(optional).some(
        ([key, value]) => !['hint', 'explanation', 'context'].includes(key) || !String(value).trim(),
      )
    );
  });
  expect(problems.map((p) => p.card.id)).toEqual([]);
});

test('every category is substantial and spans all difficulties', () => {
  for (const p of BUILTIN_PACKS) {
    expect(p.cards.length).toBeGreaterThanOrEqual(25);
    expect(new Set(p.cards.map((c) => c.difficulty)).size).toBe(3);
  }
});

test('no category dominates', () => {
  for (const p of BUILTIN_PACKS) expect(p.cards.length / all.length).toBeLessThan(0.1);
});
