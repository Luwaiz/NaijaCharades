import { View } from 'react-native';
import { tones, type Tone } from '@/theme';
import { surface } from './surface';

export function Card({ tone = 'cream', children }: { tone?: Tone; children: React.ReactNode }) {
  return <View style={[surface.card, { backgroundColor: tones[tone].face, borderColor: tones[tone].lip }]}>{children}</View>;
}
