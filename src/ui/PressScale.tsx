import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptic } from '@/services/haptics';

/** Every tappable surface shrinks and ticks the same way. */
export function PressScale({
  style,
  outerStyle,
  onPress,
  disabled,
  children,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  outerStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[outerStyle, animated]}>
      <Pressable
        accessibilityRole="button"
        {...rest}
        disabled={disabled}
        onPressIn={() => scale.set(withSpring(0.95, { duration: 120 }))}
        onPressOut={() => scale.set(withSpring(1, { duration: 250 }))}
        onPress={(e) => {
          haptic.tap();
          onPress?.(e);
        }}
        style={[style, disabled && { opacity: 0.4 }]}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
