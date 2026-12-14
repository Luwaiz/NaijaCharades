import type { CategoryId, Pack } from '@/engine/types';
import actors from './packs/actors.json';
import celebrities from './packs/celebrities.json';
import culture from './packs/culture.json';
import everydayWahala from './packs/everyday-wahala.json';
import food from './packs/food.json';
import football from './packs/football.json';
import internet from './packs/internet.json';
import musicians from './packs/musicians.json';
import nollywood from './packs/nollywood.json';
import pidgin from './packs/pidgin.json';
import places from './packs/places.json';
import politicsHistory from './packs/politics-history.json';
import relationships from './packs/relationships.json';
import school from './packs/school.json';
import slang from './packs/slang.json';
import throwback from './packs/throwback.json';
import work from './packs/work.json';

// Listed in the order the category screen shows them. See README.md before editing.
const files = [
  slang,
  pidgin,
  food,
  everydayWahala,
  culture,
  nollywood,
  actors,
  musicians,
  celebrities,
  football,
  places,
  internet,
  relationships,
  school,
  work,
  throwback,
  politicsHistory,
];

// The content tests check the fields that JSON typing cannot (difficulty, category).
export const BUILTIN_PACKS = files.map((file) => ({
  ...file,
  source: 'builtin' as const,
  categoryId: file.id as CategoryId,
})) as Pack[];
