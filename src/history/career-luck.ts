import { exactSum } from './decimal.ts';
import { readArchive } from './store.ts';
import { seasonComparisons } from './season-comparisons.ts';

/**
 * Each person's actual and expected regular-season wins, added up over their completed, fully covered seasons:
 * the same season comparisons that rank the luckiest and unluckiest seasons. A season without full coverage adds nothing.
 */
export async function readCareerLuck(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const seasons = archive.seasons.filter(season => season.complete).flatMap(season => seasonComparisons(archive, season)
    .flatMap(comparison => comparison.fullSeasonCoverage && comparison.expectedWins
      ? [{ personId: season.teams.find(team => team.id === comparison.teamId)!.personId, actual: comparison.actualWins, expected: comparison.expectedWins }] : []));
  const byPerson = Map.groupBy(seasons, season => season.personId);
  return archive.people.flatMap(person => {
    const own = byPerson.get(person.id);
    if (!own) return [];
    const actual = exactSum(own.map(season => season.actual));
    const expected = exactSum(own.map(season => season.expected));
    const above = actual.subtract(expected);
    return [{ personId: person.id, name: person.name, current: person.current, seasons: own.length,
      actual: actual.toNumber(), expected: expected.toNumber(), aboveExpected: above.toNumber(), exactKey: above.key }];
  });
}
