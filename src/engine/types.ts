export type Id = string;

export type CategoryId =
  | 'slang' | 'pidgin' | 'food' | 'everyday-wahala' | 'culture'
  | 'nollywood' | 'actors' | 'musicians' | 'celebrities' | 'football' | 'places'
  | 'internet' | 'relationships' | 'school' | 'work' | 'throwback' | 'politics-history';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Card {
  id: Id;
  text: string;
  difficulty: Difficulty;
  /** The pack it came from; absent on custom cards. */
  category?: CategoryId;
  hint?: string;
  explanation?: string;
  /** Language or region, such as "Yoruba". */
  context?: string;
}

export interface Pack {
  id: Id;
  source: 'builtin' | 'custom';
  categoryId: CategoryId | 'custom';
  name: string;
  description?: string;
  emoji: string;
  cards: Card[];
  createdAt?: number;
  updatedAt?: number;
}

export interface Player {
  id: Id;
  /** Empty when a team was set up without names: anyone on the team may hold the phone. */
  name: string;
}

export type ColorKey = 'green' | 'yellow' | 'coral' | 'purple' | 'blue';

export interface Side {
  id: Id;
  name: string;
  colorKey: ColorKey;
  playerIds: Id[];
}

export type ModeId = 'classic' | 'quick' | 'everyone' | 'category' | 'difficulty' | 'custom' | 'party';

/** A Party Mode twist applied to one round. */
export type Modifier = 'double' | 'no-skip' | 'speed' | 'hard' | 'bonus';

export interface Rules {
  turnSeconds: 30 | 60 | 90 | 120;
  end: { kind: 'rounds'; rounds: number } | { kind: 'score'; target: number };
  missLimit: number | null;
}

export interface MatchConfig {
  mode: ModeId;
  /** Deal only these levels. Absent means all. */
  difficulties?: Difficulty[];
  players: Player[];
  sides: Side[];
  packIds: Id[];
  rules: Rules;
}

export type Outcome = 'correct' | 'missed';

export interface CardResult {
  cardId: Id;
  text: string;
  outcome: Outcome;
}

export interface TurnRecord {
  turnIndex: number;
  sideId: Id;
  holderId: Id;
  results: CardResult[];
  modifier?: Modifier;
}

type Phase =
  | { name: 'ready' }
  /** Marks before `lockedUntil` are ignored, so one action cannot score two cards. */
  | { name: 'playing'; endsAt: number; lockedUntil: number }
  | { name: 'paused'; remainingMs: number }
  | { name: 'review' }
  | { name: 'scoreboard' }
  | { name: 'finished'; winnerSideIds: Id[] };

export interface MatchState {
  schemaVersion: 3;
  seed: number;
  id: Id;
  config: MatchConfig;
  phase: Phase;
  turnIndex: number;
  currentResults: CardResult[];
  turns: TurnRecord[];
  deck: Card[];
  cursor: number;
  suddenDeathSideIds: Id[] | null;
  startedAt: number;
}

export type Command =
  | { type: 'START_TURN'; now: number }
  | { type: 'MARK'; outcome: Outcome; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'RESUME'; now: number }
  | { type: 'TIME_UP'; now: number }
  | { type: 'CONFIRM_TURN' }
  | { type: 'NEXT_TURN' };

export interface MatchRecord {
  id: Id;
  startedAt: number;
  finishedAt: number;
  config: MatchConfig;
  turns: TurnRecord[];
  winnerSideIds: Id[];
}

export interface Tally {
  correct: number;
  missed: number;
  /** What decides the game: see `turnPoints`. */
  points: number;
}

export interface LifetimeStats {
  matchesPlayed: number;
  cardsGuessed: number;
  cardsMissed: number;
  bestTurn: { playerName: string; correct: number } | null;
  winsByName: Record<string, number>;
}
