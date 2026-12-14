import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { EmojiPicker } from '@/features/packs/EmojiPicker';
import { EMOJIS, usePackEditor } from '@/features/packs/usePackEditor';
import { NameAdder } from '@/features/setup/NameAdder';
import { PACK_LIMITS } from '@/stores/packs';
import { colors } from '@/theme';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Dialog } from '@/ui/Dialog';
import { Field } from '@/ui/Field';
import { Wrap } from '@/ui/layout';
import { Screen } from '@/ui/Screen';
import { Txt } from '@/ui/Txt';

export default function PackEditor() {
  const { packId } = useLocalSearchParams<{ packId: string }>();
  const pack = usePackEditor(packId);
  const [deleting, setDeleting] = useState(false);
  const short = PACK_LIMITS.minCards - pack.cards.length;

  return (
    <Screen
      title={pack.isNew ? 'New word pack' : 'Edit pack'}
      footer={
        <Button
          size="lg"
          icon="check"
          label={short > 0 ? `Save (${short} more to play)` : 'Save pack'}
          disabled={!pack.canSave}
          onPress={pack.save}
        />
      }>
      <Field value={pack.name} onChangeText={pack.setName} maxLength={PACK_LIMITS.nameLength} placeholder="Pack name" />
      <EmojiPicker options={EMOJIS} value={pack.emoji} onChange={pack.setEmoji} />
      <NameAdder value={pack.word} onChange={pack.setWord} onAdd={pack.addWords} placeholder="Add a word or phrase" label="Add word" />
      <Txt color={colors.onInkSoft}>
        {pack.cards.length} of {PACK_LIMITS.cards} cards. Separate several words with commas.
      </Txt>
      {pack.cards.length === 0 && <Txt center>Your words will appear here. Add the first one above.</Txt>}
      <Wrap>
        {pack.cards.map((c) => (
          <Chip key={c.id} label={c.text} onRemove={() => pack.removeCard(c.id)} />
        ))}
      </Wrap>
      {!pack.isNew && <Button tone="coral" icon="trash" label="Delete pack" onPress={() => setDeleting(true)} />}
      <Dialog visible={pack.asking} title="Discard changes?" confirmLabel="Discard" onConfirm={pack.discard} onCancel={pack.stay} />
      <Dialog
        visible={deleting}
        title="Delete this pack?"
        confirmLabel="Delete"
        onConfirm={() => {
          setDeleting(false);
          pack.remove();
        }}
        onCancel={() => setDeleting(false)}
      />
    </Screen>
  );
}
