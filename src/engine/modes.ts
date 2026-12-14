import type { ModeId, Modifier } from './types';

export interface Mode {
  id: ModeId;
  name: string;
  emoji: string;
  tagline: string;
  /** 'guesser' holds the phone to their forehead; 'actor' looks at the screen and acts. */
  holder: 'guesser' | 'actor';
  sides: 'teams' | 'players';
  /** Setup screens in order. An empty list starts straight away. */
  steps: ('teams' | 'categories' | 'rules')[];
  howItWorks: string[];
}

const SCORING = '1 point for each correct word. Skipped and missed words score nothing.';
const FOREHEAD = 'One player holds the phone to their forehead and guesses. Teammates act without speaking or spelling.';

export const MODES: Record<ModeId, Mode> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    emoji: '🎭',
    tagline: 'Team against team',
    holder: 'guesser',
    sides: 'teams',
    steps: ['teams', 'categories', 'rules'],
    howItWorks: ['2 to 4 teams take turns.', FOREHEAD, SCORING, 'Most points wins. A tie goes to sudden death.'],
  },
  quick: {
    id: 'quick',
    name: 'Quick Play',
    emoji: '⚡',
    tagline: 'Start at once',
    holder: 'guesser',
    sides: 'teams',
    steps: [],
    howItWorks: ['Two ready-made teams and three random categories.', 'Your default time and rounds.', FOREHEAD, SCORING],
  },
  everyone: {
    id: 'everyone',
    name: 'Everyone Plays',
    emoji: '🙌',
    tagline: 'Each person acts',
    holder: 'actor',
    sides: 'players',
    steps: ['teams', 'categories', 'rules'],
    howItWorks: [
      '2 to 8 players, each on their own.',
      'On your turn, look at the phone and act. Everyone else guesses.',
      'You, the actor, earn 1 point for each word guessed. Tilt down when they get it, up to skip.',
      'Most points wins. A tie goes to sudden death.',
    ],
  },
  category: {
    id: 'category',
    name: 'Category Challenge',
    emoji: '🎯',
    tagline: 'One category only',
    holder: 'guesser',
    sides: 'teams',
    steps: ['categories', 'teams', 'rules'],
    howItWorks: ['Pick a single category. Every word comes from it.', FOREHEAD, SCORING],
  },
  difficulty: {
    id: 'difficulty',
    name: 'Difficulty Challenge',
    emoji: '📈',
    tagline: 'Easy to hard',
    holder: 'guesser',
    sides: 'teams',
    steps: ['teams', 'categories', 'rules'],
    howItWorks: [
      'Words get harder: first Easy, then Medium, then Hard.',
      'Every team gets the same level in the same round. Sudden death is Hard.',
      FOREHEAD,
      SCORING,
    ],
  },
  custom: {
    id: 'custom',
    name: 'Custom Game',
    emoji: '🛠️',
    tagline: 'Your rules',
    holder: 'guesser',
    sides: 'teams',
    steps: ['teams', 'categories', 'rules'],
    howItWorks: ['Choose teams, categories, difficulty, time, rounds and skips.', FOREHEAD, SCORING],
  },
  party: {
    id: 'party',
    name: 'Party Mode',
    emoji: '🎉',
    tagline: 'Expect surprises',
    holder: 'guesser',
    sides: 'teams',
    steps: ['teams', 'rules'],
    howItWorks: [
      'Four random categories.',
      'Each round has a surprise twist, the same for every team.',
      FOREHEAD,
      '1 point for each correct word, unless the twist says otherwise.',
    ],
  },
};

export const BONUS = { atLeast: 5, points: 3 };

export const MODIFIERS: Record<Modifier, { name: string; rule: string }> = {
  double: { name: 'Double points', rule: 'Every correct word is worth 2.' },
  'no-skip': { name: 'No skipping', rule: 'You must get each word before moving on.' },
  speed: { name: 'Speed round', rule: 'Half the usual time.' },
  hard: { name: 'Hard words only', rule: 'Only the toughest words.' },
  bonus: { name: 'Bonus round', rule: `Get ${BONUS.atLeast} or more for ${BONUS.points} extra points.` },
};
