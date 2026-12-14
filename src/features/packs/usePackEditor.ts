import { randomUUID } from 'expo-crypto';
import { usePreventRemove, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import type { Card, Id } from '@/engine/types';
import { PACK_LIMITS, usePacks } from '@/stores/packs';

export const EMOJIS = ['🎉', '🔥', '😂', '👨‍👩‍👧', '💼', '🎓', '⚽', '❤️'];

/** The draft of one custom pack, and saving, deleting or abandoning it. */
export function usePackEditor(packId: Id) {
  const router = useRouter();
  const [existing] = useState(() => usePacks.getState().custom.find((p) => p.id === packId));
  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing?.emoji ?? EMOJIS[0]!);
  const [cards, setCards] = useState<Card[]>(existing?.cards ?? []);
  const [word, setWord] = useState('');
  const [done, setDone] = useState(false);
  const [asking, setAsking] = useState(false);

  const dirty =
    word.trim() !== '' || name !== (existing?.name ?? '') ||
    (existing ? cards !== existing.cards : cards.length > 0) || emoji !== (existing?.emoji ?? EMOJIS[0]);

  usePreventRemove(dirty && !done, () => setAsking(true));

  useEffect(() => {
    if (done) {
      if (router.canGoBack()) router.back();
      else router.replace('/packs');
    }
  }, [done, router]);

  // Commas and new lines separate words, so a whole list can be pasted at once.
  const addWords = () => {
    const have = new Set(cards.map((c) => c.text.toLowerCase()));
    const added: Card[] = [];
    for (const raw of word.split(/[,\n]/)) {
      const text = raw.trim().slice(0, PACK_LIMITS.cardLength);
      if (!text || have.has(text.toLowerCase())) continue;
      have.add(text.toLowerCase());
      added.push({ id: randomUUID(), text, difficulty: 'medium' });
    }
    setCards([...cards, ...added].slice(0, PACK_LIMITS.cards));
    setWord('');
  };

  const save = () => {
    const now = Date.now();
    usePacks.getState().save({
      id: existing?.id ?? randomUUID(),
      source: 'custom',
      categoryId: 'custom',
      name: name.trim(),
      emoji,
      cards,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    setDone(true);
  };

  return {
    isNew: !existing,
    name,
    setName,
    emoji,
    setEmoji,
    cards,
    removeCard: (id: Id) => setCards(cards.filter((c) => c.id !== id)),
    word,
    setWord,
    addWords,
    canSave: !!name.trim() && cards.length > 0,
    save,
    /** True while the "Discard changes?" question is showing. */
    asking,
    stay: () => setAsking(false),
    discard: () => {
      setDone(true);
      setAsking(false);
    },
    remove: () => {
      usePacks.getState().remove(existing!.id);
      setDone(true);
    },
  };
}
