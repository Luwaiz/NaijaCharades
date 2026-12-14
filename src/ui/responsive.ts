import { useWindowDimensions } from 'react-native';
import { deviceScale, isTabletSize } from '@/theme/scale';

/** The screen's size class, and `s()` to size things for it. Follows rotation and split view. */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const scale = deviceScale(width, height);
  return {
    width,
    height,
    scale,
    isTablet: isTabletSize(width, height),
    isLandscape: width > height,
    /** Little height to spare, as on a phone held sideways. */
    isShort: height < 500,
    s: (size: number) => Math.round(size * scale),
  };
}
