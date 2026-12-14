import type { ViewStyle } from 'react-native';

/** Width of one tile in a wrapping grid. The cap stops a lone last tile filling its row. */
export function tileWidth(columns: number): ViewStyle {
  if (columns === 2) return { width: '47%', flexGrow: 1 };
  return columns === 3 ? { width: '30.5%', maxWidth: '32%', flexGrow: 1 } : { width: '22.5%', maxWidth: '24%', flexGrow: 1 };
}
