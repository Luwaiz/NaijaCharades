import { MODES } from '@/engine/modes';
import type { MatchState } from '@/engine/types';
import { Finished } from './phases/Finished';
import { Paused } from './phases/Paused';
import { Playing } from './phases/Playing';
import { Ready } from './phases/Ready';
import { Review } from './phases/Review';
import { Scoreboard } from './phases/Scoreboard';

/** The screen for whatever phase the engine is in. */
export function PhaseView({ match, held, onLeave, onDiscard }: {
  match: MatchState;
  /** True while a dialog is covering the game, so countdowns wait. */
  held: boolean;
  /** Leave and keep the game for later. */
  onLeave: () => void;
  /** Leave and throw the game away. */
  onDiscard: () => void;
}) {
  switch (match.phase.name) {
    case 'ready':
      return <Ready key={match.turnIndex} match={match} held={held} onExit={onLeave} />;
    case 'playing':
      return <Playing match={match} endsAt={match.phase.endsAt} />;
    case 'paused':
      return <Paused remainingMs={match.phase.remainingMs} holder={MODES[match.config.mode].holder} held={held} onExit={onLeave} onEnd={onDiscard} />;
    case 'review':
      return <Review match={match} />;
    case 'scoreboard':
      return <Scoreboard match={match} onExit={onLeave} />;
    case 'finished':
      return <Finished match={match} winnerSideIds={match.phase.winnerSideIds} onHome={onDiscard} />;
  }
}
