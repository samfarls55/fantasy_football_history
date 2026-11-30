import { Exact } from './decimal.ts';
import { readArchive } from './store.ts';
import { identity } from './game-records.ts';
import { completedContests, inScope } from './scope.ts';
import type { CategoryDefinition } from './records.ts';
import { recordUnit } from './wording.ts';
import type { Archive, Contest } from './types.ts';

/** `from` is the week they took it by a title or a win, or just the season when the belt passed to them. A reign nobody holds is a vacancy. */
interface Reign { personId: string | null; from: { year: string; week: number | null }; defenses: Contest[] }

const lastWeek = (game: Contest) => Math.max(...game.weeks);

/** Every reign, oldest first. A league with no resolved title has none. */
function beltReigns(archive: Archive): Reign[] {
  const reigns: Reign[] = [];
  const champions: string[] = [];
  for (const season of archive.seasons.toReversed()) {
    const plays = (personId: string) => season.teams.some(team => team.personId === personId);
    const take = (personId: string | null, game?: Contest) => reigns.push({ personId, from: { year: season.year, week: game ? lastWeek(game) : null }, defenses: [] });
    if (reigns.length) {
      const held = reigns.at(-1)!.personId;
      if (held && !plays(held)) take(champions.findLast(plays) ?? null);
      for (const game of completedContests(archive, { scope: 'combined', seasonId: season.id }).sort((a, b) => lastWeek(a) - lastWeek(b) || a.id.localeCompare(b.id))) {
        const { personId, defenses } = reigns.at(-1)!;
        // A vacant belt waits for a title: no game takes it, No owner's included.
        if (!personId || !game.sides.some(side => side.personId === personId)) continue;
        if (game.tie || game.winnerId === personId) defenses.push(game);
        else take(game.winnerId, game);
      }
    }
    if (!season.championId) continue;
    champions.push(season.championId);
    if (!reigns.at(-1)?.personId) take(season.championId, archive.contests.find(game => game.seasonId === season.id && game.championship));
  }
  return reigns;
}

export const beltRule = 'The first champion starts with it, and beating the holder in the regular season or championship playoffs takes it. A tie keeps it. If the holder leaves, it goes to the latest champion still playing.';
/** When a reign began, said the same way everywhere: the week it was taken, or the season alone when the belt passed on. */
export function reignStart({ year, week }: Reign['from']): string { return week === null ? year : `Week\u00a0${week}, ${year}`; }
/** A reign's defenses, said the same way everywhere. */
export function reignDefenses(count: number): string { return count === 0 ? 'No defenses yet' : `${count} ${recordUnit('defenses', count)}`; }

/** Every reign with a defense. */
export const beltCandidates: CategoryDefinition['candidates'] = (archive, selection) =>
  beltReigns(archive).filter(({ from, defenses }) => defenses.length && (!selection.season || from.year === selection.season)).map(({ personId, from, defenses }) => {
    const last = defenses.at(-1)!;
    return { ...identity(archive, personId!, last.year), id: `${personId}:${from.year}:${from.week ?? 'passed'}`, metric: Exact.from(defenses.length), sample: null,
      leaderContext: `from ${reignStart(from)}`, period: { year: last.year, week: lastWeek(last), playedAt: last.playedAt },
      href: `/managers/${personId}/`, historyLabel: 'Open career' };
  });

/**
 * Every reign, oldest first, and each season with games, its weeks with the reigns that run over them; who the holder has beaten this reign, and who they meet next.
 * A span runs from the week its reign was taken, or week 1 of a season it was carried into, up to the week the next one was taken.
 * A reign passed on as its season opened and lost in week 1 held the belt into that week only: it gets the first half of week 1, and the reign that took it the rest.
 */
export async function readBelt(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const personOf = (personId: string | null) => archive.people.find(person => person.id === personId) ?? null;
  const all = beltReigns(archive);
  const reigns = all.map(({ personId, from, defenses }) => ({ person: personOf(personId), from, defenses: defenses.length }));
  const holder = all.at(-1)?.personId ?? null;
  const opponent = (personIds: string[]) => personOf(personIds.find(personId => personId !== holder)!)!;
  // A tie defends the belt but beats nobody, and a roster nobody owned has no one to list.
  const beaten = holder ? all.at(-1)!.defenses.filter(game => game.winnerId === holder).flatMap(game => {
    const person = personOf(game.sides.find(side => side.personId !== holder)?.personId ?? null);
    return person ? [{ person, week: lastWeek(game), year: game.year }] : [];
  }) : [];
  const upcoming = archive.seasons[0]?.upcoming;
  const game = holder ? upcoming?.games.find(game => game.personIds.includes(holder) && inScope(game.competition, 'combined')) : undefined;
  const next = game ? { week: upcoming!.week, opponent: opponent(game.personIds) } : null;
  const lostAtOnce = (index: number) => {
    const from = reigns[index]?.from;
    const following = reigns[index + 1]?.from;
    return from?.week === null && following?.year === from.year && following.week === 1;
  };
  const seasons = archive.seasons.toReversed().filter(season => reigns.length && season.year >= reigns[0].from.year && season.completedWeeks.length).map(season => {
    const weeks = season.completedWeeks.at(-1)!;
    const spans = reigns.flatMap((reign, index) => {
      const following = reigns[index + 1]?.from;
      if (reign.from.year > season.year || following && (following.year < season.year || following.year === season.year && (following.week ?? 1) === 1 && !lostAtOnce(index))) return [];
      const start = reign.from.year === season.year ? (reign.from.week ?? 1) + (lostAtOnce(index - 1) ? 0.5 : 0) : 1;
      const end = following?.year === season.year ? following.week! + (lostAtOnce(index) ? 0.5 : 0) : weeks + 1;
      return [{ ...reign, start, end }];
    });
    return { year: season.year, weeks, spans };
  });
  return { reigns, seasons, beaten, next };
}

/** A person's reigns, and the most defenses in one. */
export async function readManagerBelt(personId: string, options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  const reigns = archive && beltReigns(archive);
  if (!reigns?.length) return null;
  const runs = reigns.filter(reign => reign.personId === personId).map(reign => reign.defenses.length);
  return { reigns: runs.length, bestRun: runs.length ? Math.max(...runs) : null };
}
