import { shuffle } from './rng';
import { configProblem } from './rules';
import { turnRules } from './turn';
import { canMiss, currentHolderId, currentSide, verdict } from './selectors';
import type { Card, CardResult, Command, Difficulty, Id, MatchConfig, MatchState, Outcome } from './types';

/** How long after a mark the next one is ignored. */
export const MARK_COOLDOWN_MS = 600;

const wordKey = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase();

/** One card per word, even when two packs both contain it. */
export function uniqueCards(cards: readonly Card[]): Card[] {
  return [...new Map(cards.map((c) => [wordKey(c.text), c])).values()].filter((c) => wordKey(c.text) !== '');
}

export function createMatch(
  config: MatchConfig,
  cards: Card[],
  opts: { id: Id; seed: number; now: number; seenIds?: readonly Id[] },
): MatchState {
  const problem = configProblem(config);
  if (problem) throw new Error(problem);
  const { difficulties } = config;
  const pool = uniqueCards(cards).filter((c) => !difficulties || difficulties.includes(c.difficulty));
  if (pool.length === 0) throw new Error('A match needs at least one card');
  const seen = new Set(opts.seenIds);
  const [fresh, state] = shuffle(pool.filter((c) => !seen.has(c.id)), opts.seed);
  const [stale] = shuffle(pool.filter((c) => seen.has(c.id)), state);
  return {
    schemaVersion: 3,
    seed: opts.seed,
    id: opts.id,
    config,
    phase: { name: 'ready' },
    turnIndex: 0,
    currentResults: [],
    turns: [],
    // The match is saved after every card, so it keeps only what play needs.
    deck: [...fresh, ...stale].map(({ id, text, difficulty }) => ({ id, text, difficulty })),
    cursor: 0,
    suddenDeathSideIds: null,
    startedAt: opts.now,
  };
}

/** Brings cards of the wanted level to the front of what is left; the rest keep their order. */
function dealFirst(deck: Card[], cursor: number, level: Difficulty): Card[] {
  const left = deck.slice(cursor);
  return [...deck.slice(0, cursor), ...left.filter((c) => c.difficulty === level), ...left.filter((c) => c.difficulty !== level)];
}

/** Records the card on screen and moves on. Running out of cards ends the turn. */
function record(state: MatchState, outcome: Outcome): MatchState {
  const card = state.deck[state.cursor] as Card;
  const result: CardResult = { cardId: card.id, text: card.text, outcome };
  const next = { ...state, currentResults: [...state.currentResults, result], cursor: state.cursor + 1 };
  return next.cursor < next.deck.length ? next : { ...next, phase: { name: 'review' } };
}

function timeUp(state: MatchState): MatchState {
  return { ...record(state, 'missed'), phase: { name: 'review' } };
}

/** Pure: commands that do not fit the current phase are ignored. */
export function reduce(state: MatchState, command: Command): MatchState {
  const { phase } = state;
  switch (command.type) {
    case 'START_TURN': {
      if (phase.name !== 'ready') return state;
      const { difficulty, seconds } = turnRules(state);
      return {
        ...state,
        deck: difficulty ? dealFirst(state.deck, state.cursor, difficulty) : state.deck,
        currentResults: [],
        phase: { name: 'playing', endsAt: command.now + seconds * 1000, lockedUntil: command.now },
      };
    }
    case 'MARK':
      if (phase.name !== 'playing') return state;
      if (command.now >= phase.endsAt) return timeUp(state);
      if (command.now < phase.lockedUntil) return state;
      if (command.outcome === 'missed' && !canMiss(state)) return state;
      return record({ ...state, phase: { ...phase, lockedUntil: command.now + MARK_COOLDOWN_MS } }, command.outcome);
    case 'PAUSE':
      if (phase.name !== 'playing') return state;
      return { ...state, phase: { name: 'paused', remainingMs: Math.max(0, phase.endsAt - command.now) } };
    case 'RESUME':
      if (phase.name !== 'paused') return state;
      return { ...state, phase: { name: 'playing', endsAt: command.now + phase.remainingMs, lockedUntil: command.now } };
    case 'TIME_UP':
      if (phase.name !== 'playing' || command.now < phase.endsAt) return state;
      return timeUp(state);
    case 'CONFIRM_TURN':
      if (phase.name !== 'review') return state;
      return {
        ...state,
        turns: [
          ...state.turns,
          {
            turnIndex: state.turnIndex,
            sideId: currentSide(state).id,
            holderId: currentHolderId(state),
            results: state.currentResults,
            modifier: turnRules(state).modifier ?? undefined,
          },
        ],
        turnIndex: state.turnIndex + 1,
        currentResults: [],
        phase: { name: 'scoreboard' },
      };
    case 'NEXT_TURN': {
      if (phase.name !== 'scoreboard') return state;
      const v = verdict(state);
      return v.over
        ? { ...state, phase: { name: 'finished', winnerSideIds: v.winnerSideIds } }
        : { ...state, suddenDeathSideIds: v.suddenDeathSideIds, phase: { name: 'ready' } };
    }
  }
}
