import type { MatchRecord } from '@/engine/types';

export const formatDate = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

const winnerNames = (r: MatchRecord) =>
  r.config.sides.filter((s) => r.winnerSideIds.includes(s.id)).map((s) => s.name).join(' & ');

export const resultTitle = (r: MatchRecord) =>
  r.winnerSideIds.length > 1 ? `Draw: ${winnerNames(r)}` : `${winnerNames(r)} won`;
