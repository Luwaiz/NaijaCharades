import { Modal, StyleSheet, View } from 'react-native';
import { colors, radius, space } from '@/theme';
import { Button } from './Button';
import { useResponsive } from './responsive';
import { Txt } from './Txt';

/** Confirmation that looks the same everywhere (React Native's Alert does nothing on web). */
export function Dialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** Leave out for a message with a single button. */
  onCancel?: () => void;
}) {
  const { s } = useResponsive();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel ?? onConfirm}
      supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { maxWidth: s(420) }]}>
          <Txt variant="title" center>
            {title}
          </Txt>
          {message && (
            <Txt center color={colors.onInkSoft}>
              {message}
            </Txt>
          )}
          <Button label={confirmLabel} tone="coral" onPress={onConfirm} />
          {onCancel && <Button label="Cancel" tone="cream" onPress={onCancel} />}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(5,15,11,0.8)', alignItems: 'center', justifyContent: 'center', padding: space.xl },
  sheet: { width: '100%', backgroundColor: colors.inkSoft, borderRadius: radius.lg, padding: space.xl, gap: space.md },
});
