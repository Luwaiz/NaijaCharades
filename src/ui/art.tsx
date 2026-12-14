import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';
import { useResponsive } from './responsive';

/** "Gangan", the talking drum mascot. */
export function Drum({ size = 160 }: { size?: number }) {
  const { s } = useResponsive();
  return (
    <Svg width={s(size)} height={s(size)} viewBox="0 0 200 200">
      <Path d="M52 40Q100 100 52 160H148Q100 100 148 40Z" fill="#B5652B" />
      <Path d="M60 44 96 156M80 44l52 112M100 44 68 156M120 44 68 156M140 44l-36 112M100 44l32 112" stroke={colors.marigold} strokeWidth={3} />
      <Ellipse cx={100} cy={40} rx={52} ry={16} fill={colors.cream} stroke={colors.coral} strokeWidth={7} />
      <Ellipse cx={100} cy={160} rx={52} ry={16} fill={colors.creamDim} stroke={colors.coral} strokeWidth={7} />
      <Rect x={62} y={78} width={76} height={46} rx={23} fill={colors.ink} />
      <Circle cx={84} cy={97} r={8} fill={colors.cream} />
      <Circle cx={116} cy={97} r={8} fill={colors.cream} />
      <Circle cx={86} cy={98} r={4} fill={colors.ink} />
      <Circle cx={114} cy={98} r={4} fill={colors.ink} />
      <Path d="M86 110q14 12 28 0" stroke={colors.cream} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d="M168 66q14 14 6 34M180 56q22 24 8 58M32 66q-14 14-6 34" stroke={colors.marigold} strokeWidth={6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** A player holding the phone to their forehead. */
export function ForeheadArt({ size = 160 }: { size?: number }) {
  const { s } = useResponsive();
  return (
    <Svg width={s(size)} height={s(size)} viewBox="0 0 200 200">
      <Path d="M40 196q6-52 60-52t60 52z" fill={colors.purple} />
      <Circle cx={100} cy={104} r={48} fill="#8A5230" />
      <Path d="M54 92q4-44 46-44t46 44q-20-22-46-22T54 92z" fill="#1B120C" />
      <Rect x={46} y={38} width={108} height={52} rx={10} fill={colors.ink} stroke={colors.cream} strokeWidth={4} />
      <Rect x={60} y={52} width={80} height={24} rx={6} fill={colors.marigold} />
      <G fill="#1B120C">
        <Circle cx={82} cy={114} r={5} />
        <Circle cx={118} cy={114} r={5} />
      </G>
      <Path d="M82 130q18 16 36 0" stroke="#1B120C" strokeWidth={5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function TrophyArt({ size = 160 }: { size?: number }) {
  const { s } = useResponsive();
  return (
    <Svg width={s(size)} height={s(size)} viewBox="0 0 200 200">
      <Path d="M60 40H30q0 46 40 52M140 40h30q0 46-40 52" stroke={colors.marigold} strokeWidth={12} fill="none" />
      <Path d="M58 28h84v46q0 46-42 46T58 74z" fill={colors.marigold} />
      <Path d="M88 118h24v30H88z" fill="#C9860A" />
      <Rect x={62} y={146} width={76} height={24} rx={6} fill={colors.coral} />
      <Path d="M100 46l8 17 18 2-13 13 4 18-17-9-17 9 4-18-13-13 18-2z" fill={colors.cream} />
    </Svg>
  );
}
