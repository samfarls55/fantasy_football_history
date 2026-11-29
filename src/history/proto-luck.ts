import { readArchive } from './store.ts';
import { seasonComparisons } from './season-comparisons.ts';

/** PROTOTYPE (proto/four-tabs): each manager's actual and expected regular-season wins, added up over their completed, fully covered seasons. */
export async function readCareerLuck(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const totals = new Map<string, { actual: number; expected: number; seasons: number }>();
  for (const season of archive.seasons.filter(season => season.complete)) {
    for (const comparison of seasonComparisons(archive, season)) {
      if (!comparison.fullSeasonCoverage || !comparison.expectedWins) continue;
      const { personId } = season.teams.find(team => team.id === comparison.teamId)!;
      const total = totals.get(personId) ?? { actual: 0, expected: 0, seasons: 0 };
      totals.set(personId, { actual: total.actual + comparison.actualWins.toNumber(), expected: total.expected + comparison.expectedWins.toNumber(), seasons: total.seasons + 1 });
    }
  }
  return archive.people.flatMap(person => {
    const total = totals.get(person.id);
    return total ? [{ name: person.name, current: person.current, ...total }] : [];
  });
}
