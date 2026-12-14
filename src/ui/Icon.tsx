import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';
import { useResponsive } from './responsive';

const paths = {
  play: 'M8 5v14l11-7z',
  bolt: 'M13 2 4 14h6l-1 8 9-12h-6z',
  sliders: 'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M16 4v4M8 10v4M18 16v4',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  trophy: 'M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 20h8',
  history: 'M3 12a9 9 0 1 0 3-6.700M3 4v4h4M12 8v4l3 2',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M4 13l5 5L20 7',
  skip: 'M5 5l9 7-9 7zM18 5v14',
  pause: 'M8 5v14M16 5v14',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 7M18 14a7 7 0 0 1 4 7',
  user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  help: 'M9 9a3 3 0 1 1 4 3c-1 .500-1 1-1 2M12 18h0M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 24, color = colors.onInk }: { name: IconName; size?: number; color?: string }) {
  const { s } = useResponsive();
  const filled = name === 'play' || name === 'bolt';
  return (
    <Svg width={s(size)} height={s(size)} viewBox="0 0 24 24">
      <Path
        d={paths[name]}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
