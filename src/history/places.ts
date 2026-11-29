import { readArchive } from './store.ts';
import { hasStat, managerStats } from './manager-stats.ts';
import { hasRecord, recordCategories } from './records.ts';
import { swapSeasons } from './schedule-swap.ts';

/** Where a stat lives: a section of the record book, and the same group of the managers' comparison. Home holds the headline record, which the book's Legacy section keeps;
 *  rivalries holds the belt's record, which stays with the belt. */
export const places = ['home', 'legacy', 'games', 'luck', 'lineups', 'players', 'draft', 'moves', 'rivalries'] as const;
export type Place = typeof places[number];
/** Every league has seasons and managers, so champions and careers always have a place. */
const always: Place[] = ['home', 'legacy'];

/** The places this league has a stat for, in order. */
export async function readPlaces(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  return places.filter(place => always.includes(place) || place === 'luck' && swapSeasons(archive).length > 0
    || recordCategories.some(category => category.place === place && hasRecord(archive, category))
    || managerStats.some(stat => stat.place === place && hasStat(archive, stat)));
}
