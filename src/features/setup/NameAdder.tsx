import { StyleSheet } from 'react-native';
import { IconButton } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Row } from '@/ui/layout';

/** A text box with an add button, which also adds on the keyboard's done key. */
export function NameAdder({ value, onChange, onAdd, placeholder, label, maxLength }: {
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
  placeholder: string;
  /** What the button does, for screen readers. */
  label: string;
  maxLength?: number;
}) {
  return (
    <Row>
      <Field
        style={styles.fill}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChangeText={onChange}
        onSubmitEditing={onAdd}
        submitBehavior="submit"
        returnKeyType="done"
      />
      <IconButton icon="plus" label={label} onPress={onAdd} />
    </Row>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
