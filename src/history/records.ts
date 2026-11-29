import { readArchive } from './store.ts';
import { Exact } from './decimal.ts';
import { careerMetrics } from './metrics.ts';
import { pickupCandidates } from './pickups.ts';
import { dropCandidates } from './drops.ts';
import { repeatPickupCandidates } from './move-habits.ts';
import { exCandidates } from './ex.ts';
import { lopsidedTradeCandidates } from './lopsided-trades.ts';
import { bridesmaidCandidates } from './careers.ts';
import { contributionCandidates } from './contributions.ts';
import { beltCandidates } from './belt.ts';
import { pickCandidates, slotCandidates } from './drafts.ts';
import { benchCandidates } from './bench.ts';
import { currentPositions, lowestStarterCandidates, worstManagedCandidates } from './lineups.ts';
import { marginCandidates, scoreCandidates, streakCandidates } from './game-records.ts';
import { resultCandidates } from './luck.ts';
import { armyCandidates, charmCandidates, journeymanCandidates } from './player-records.ts';
import { perArchive } from './per-archive.ts';
import { gameScopes } from './scope.ts';
import { seasonCandidates } from './season-comparisons.ts';
import { plural } from './wording.ts';
import type { Place } from './places.ts';
import type { Archive, Scope } from './types.ts';

export const recordGroups = ['Careers', 'Seasons', 'Matchups', 'Players'] as const;
export type RecordGroup = typeof recordGroups[number];
export interface HistoricalPeriod { year: string; week: number; playedAt: string | null }
export function comparePeriods(a: HistoricalPeriod | null, b: HistoricalPeriod | null): number {
  if (!a || !b) return a ? 1 : b ? -1 : 0;
  return a.year.localeCompare(b.year) || a.week - b.week || (a.playedAt ?? '').localeCompare(b.playedAt ?? '');
}
export function periodLabel(period: HistoricalPeriod | null): string { return period ? `Week ${period.week} · ${period.year}` : '—'; }
export function latestPeriod(rows: HistoricalPeriod[]): HistoricalPeriod | null { return rows.reduce<HistoricalPeriod | null>((latest, row) => comparePeriods(row, latest) > 0 ? { year: row.year, week: row.week, playedAt: row.playedAt } : latest, null); }
export interface RecordCandidate {
  /** A record a draft slot holds has no person. */
  id: string; personId?: string; name: string; avatar: string | null; metric: Exact;
  /** Shown in place of the figure: a record that ranks by its rate. */
  shown?: string;
  sample: string | null; period: HistoricalPeriod | null; href: string;
  detail?: string; matchupLabel?: string;
  /** The person they met. Matchup records: how they fared, and whether a tie makes it the opponent's record too. */
  opponentId?: string; result?: 'won' | 'lost' | 'tied'; shared?: boolean;
  /** The ex: the managers who started him. */
  startedForIds?: string[];
  /** Trades: what each side received, and what it scored for them. */
  sides?: { manager: string; received: string[]; points: number }[];
  /** Season records: the regular-season record and points per game behind the figure. */
  record?: string; pointsPerGame?: number; leaderContext?: string; historyLabel?: string; secondary?: { name: string; href: string }[];
  /** Slot records: who won from it, and when. */
  winners?: { personId: string; year: string }[];
}
export interface RecordSelection { storePath?: string; season?: string; scope?: Scope; sort?: string; limit?: number; result?: string }
export interface CategoryDefinition {
  key: string; name: string; group: RecordGroup;
  /** Where its card lives. A record without a place shows on manager pages alone. */
  place?: Place;
  /** Left out of its place when this other record already names every result that leads it. */
  unless?: string;
  /** What the figure counts, shown beside it; a percent figure carries its own sign too when it compares with the league. */
  unit: string; percent?: boolean; signed?: boolean;
  displayPrecision: number;
  /** One line on how the record is counted. */
  rule: string;
  /** A record nobody wants. */
  shame?: boolean;
  /** Player records: what the manager did with the player. */
  verb?: string;
  /** What to call the places below first when all of them show, rather than the runners-up. */
  rest?: string;
  /** The places below first show without opening them. */
  open?: boolean;
  scope: 'games' | 'none' | 'regular'; order?: 'ascending' | 'descending'; completedSeasons?: boolean;
  candidates: (archive: Archive, selection: RecordSelection) => RecordCandidate[];
}
type CareerCategory = 'championships' | 'wins' | 'win-percentage' | 'career-points';
function careerCandidates(key: CareerCategory): CategoryDefinition['candidates'] {
  return (archive, selection) => archive.people.filter(person => archive.seasons.some(season => (!selection.season || season.year === selection.season) && season.teams.some(team => team.personId === person.id))).flatMap(person => {
    const metrics = careerMetrics(archive, { personId: person.id }, selection);
    const metric = key === 'career-points' ? metrics.points : key === 'win-percentage' ? metrics.winPercentage : Exact.from(key === 'wins' ? metrics.facts.wins : metrics.facts.championships);
    if (!metric) return [];
    const latestTeam = archive.seasons.flatMap(season => season.teams.filter(team => team.personId === person.id).map(team => ({ year: season.year, team }))).sort((a, b) => b.year.localeCompare(a.year))[0].team;
    const contributing = key === 'championships' ? archive.contests.filter(game => game.complete && game.championship && metrics.titleSeasons.some(season => season.id === game.seasonId)) : key === 'wins' ? metrics.games.filter(game => game.winnerId === person.id) : key === 'win-percentage' ? metrics.games : metrics.performances;
    const periods = contributing.map(row => ({ year: row.year, week: 'week' in row ? row.week : Math.max(...row.weeks), playedAt: row.playedAt }));
    const query = new URLSearchParams();
    if (selection.season) query.set('season', selection.season);
    if (key !== 'championships') query.set('scope', selection.scope ?? 'regular');
    return [{ id: person.id, personId: person.id, name: person.name, avatar: latestTeam.avatar, metric,
      sample: key === 'win-percentage' ? `${metrics.facts.record} · ${plural(metrics.facts.games, 'game')}` : null,
      period: latestPeriod(periods), href: `/managers/${person.id}/${query.size ? `?${query}` : ''}`, historyLabel: 'Open career' }];
  });
}
/** Register future category calculators here; all categories use the same ranking/read/page flow. Cards on a tab follow this order two to a row, so opposites sit together. */
export const recordCategories: CategoryDefinition[] = [
  { key: 'championships', name: 'Most championships', group: 'Careers', unit: 'titles', displayPrecision: 0, scope: 'none', candidates: careerCandidates('championships'),
    rule: 'Championship games won.' },
  { key: 'wins', name: 'Most wins', group: 'Careers', unit: 'wins', displayPrecision: 0, scope: 'games', candidates: careerCandidates('wins'),
    rule: 'Regular-season games won, all seasons together.' },
  { key: 'win-percentage', name: 'Highest win percentage', group: 'Careers', unit: 'of games won', percent: true, displayPrecision: 1, scope: 'games', candidates: careerCandidates('win-percentage'),
    rule: 'Regular-season games won, with a tie counting as half a win.' },
  { key: 'career-points', name: 'Most career points', group: 'Careers', unit: 'points', displayPrecision: 2, scope: 'games', candidates: careerCandidates('career-points'),
    rule: 'Official regular-season scores added up, all seasons together.' },
  { key: 'best-without-title', name: 'Best season without a title', group: 'Seasons', place: 'home', unit: 'scoring vs league', percent: true, signed: true, displayPrecision: 1, shame: true, scope: 'regular', completedSeasons: true, candidates: seasonCandidates('best-without-title'),
    rule: 'Their regular-season points per game vs the league average, among teams that didn’t win the title.' },
  { key: 'luckiest-season', name: 'Luckiest season', group: 'Seasons', place: 'luck', unit: 'wins above expected', displayPrecision: 1, scope: 'regular', completedSeasons: true, candidates: seasonCandidates('luckiest-season'),
    rule: 'Each regular-season week counts as the share of the league they outscored. Added up, those are their expected wins; this is how many more they got.' },
  { key: 'unluckiest-season', name: 'Unluckiest season', group: 'Seasons', place: 'luck', unit: 'wins below expected', displayPrecision: 1, shame: true, scope: 'regular', completedSeasons: true, candidates: seasonCandidates('unluckiest-season'),
    rule: 'Each regular-season week counts as the share of the league they outscored. Added up, those are their expected wins; this is how many fewer they got.' },
  { key: 'points-in-win', name: 'Fewest points in a win', group: 'Matchups', place: 'luck', unit: 'points', displayPrecision: 2, scope: 'regular', order: 'ascending', candidates: resultCandidates('won'),
    rule: 'The winner’s official score in a regular-season game. A tie isn’t a win.' },
  { key: 'points-in-loss', name: 'Most points in a loss', group: 'Matchups', place: 'luck', unit: 'points', displayPrecision: 2, shame: true, scope: 'regular', candidates: resultCandidates('lost'),
    rule: 'The loser’s official score in a regular-season game. A tie isn’t a loss.' },
  { key: 'dominant-season', name: 'Most dominant season', group: 'Seasons', place: 'legacy', unless: 'best-without-title', unit: 'scoring vs league', percent: true, signed: true, displayPrecision: 1, scope: 'regular', completedSeasons: true, candidates: seasonCandidates('dominant-season'),
    rule: 'Their regular-season points per game vs the league average.' },
  { key: 'belt-run', name: 'Longest belt run', group: 'Matchups', place: 'rivalries', unit: 'defenses', displayPrecision: 0, scope: 'none', candidates: beltCandidates,
    rule: 'Games in one reign the belt holder didn’t lose, regular season and championship playoffs together.' },
  { key: 'bridesmaid', name: 'Most finals lost without a title', group: 'Careers', place: 'legacy', unit: 'finals', displayPrecision: 0, shame: true, scope: 'none', candidates: bridesmaidCandidates,
    rule: 'Championship games lost by managers who have never won one.' },
  { key: 'highest-score', name: 'Highest score', group: 'Matchups', place: 'games', unit: 'points', displayPrecision: 2, scope: 'games', candidates: scoreCandidates,
    rule: 'A team’s official score for one regular-season week.' },
  { key: 'lowest-score', name: 'Lowest score', group: 'Matchups', place: 'games', unit: 'points', displayPrecision: 2, shame: true, scope: 'games', order: 'ascending', candidates: scoreCandidates,
    rule: 'A team’s official score for one regular-season week. A real zero counts; an unplayed week doesn’t.' },
  { key: 'biggest-blowout', name: 'Biggest blowout', group: 'Matchups', place: 'games', unit: 'points', displayPrecision: 2, scope: 'games', candidates: marginCandidates,
    rule: 'The gap between the two final scores of a regular-season game.' },
  { key: 'closest-game', name: 'Closest game', group: 'Matchups', place: 'games', unit: 'points', displayPrecision: 2, scope: 'games', order: 'ascending', candidates: marginCandidates,
    rule: 'The gap between the two final scores of a regular-season game. A tie counts as zero.' },
  { key: 'winning-streak', name: 'Longest winning streak', group: 'Careers', place: 'games', unit: 'wins', displayPrecision: 0, scope: 'games', candidates: streakCandidates('winning'),
    rule: 'Regular-season wins in a row, carried from one season into the next. A tie ends it.' },
  { key: 'losing-streak', name: 'Longest losing streak', group: 'Careers', place: 'games', unit: 'losses', displayPrecision: 0, shame: true, scope: 'games', candidates: streakCandidates('losing'),
    rule: 'Regular-season losses in a row, carried from one season into the next. A tie ends it.' },
  { key: 'worst-managed-week', name: 'Worst-managed week', group: 'Matchups', place: 'lineups', unit: 'points below best lineup', displayPrecision: 2, shame: true, scope: 'regular', candidates: worstManagedCandidates,
    rule: `Points the best legal lineup from that regular-season week’s roster would have added. ${currentPositions}` },
  { key: 'benched-player', name: 'Best benched player', group: 'Players', place: 'lineups', unit: 'points', displayPrecision: 2, verb: 'benched', shame: true, scope: 'games', candidates: benchCandidates,
    rule: 'The most points one player scored in a regular-season week spent on the bench.' },
  { key: 'lowest-starter', name: 'Lowest starter score', group: 'Players', place: 'lineups', unit: 'points', displayPrecision: 2, verb: 'started', shame: true, scope: 'games', order: 'ascending', candidates: lowestStarterCandidates,
    rule: 'A player’s recorded score in a regular-season starting lineup. An empty slot doesn’t count.' },
  { key: 'productive-pickup', name: 'Best pickup', group: 'Players', place: 'moves', unit: 'points as a starter', displayPrecision: 2, verb: 'picked up', scope: 'games', candidates: pickupCandidates,
    rule: 'What the player scored as a starter for that manager in the weeks after the pickup, until the manager let the player go or the regular season ended.' },
  { key: 'productive-drop', name: 'Worst drop', group: 'Players', place: 'moves', unit: 'points for other managers', displayPrecision: 2, verb: 'dropped', shame: true, scope: 'games', candidates: dropCandidates,
    rule: 'What the player scored in other managers’ starting lineups in the weeks after the drop, through the end of that regular season.' },
  { key: 'cant-quit-you', name: 'Can’t quit you', group: 'Players', place: 'moves', unit: 'pickups', displayPrecision: 0, verb: 'picked up', scope: 'none', candidates: repeatPickupCandidates,
    rule: 'The most pickups of one player by one manager: completed waiver claims and free-agent moves, all seasons together. At least two.' },
  { key: 'the-ex', name: 'The ex', group: 'Players', place: 'moves', unit: 'points against his old team', displayPrecision: 2, verb: 'let go of', shame: true, scope: 'games', candidates: exCandidates,
    rule: 'The most points a player scored as a starter against the manager who dropped or traded him, in later regular-season weeks that season, until that manager got him back.' },
  { key: 'lopsided-trade', name: 'Most lopsided trade', group: 'Players', place: 'moves', unit: 'more points as starters', displayPrecision: 2, scope: 'games', candidates: lopsidedTradeCandidates,
    rule: 'The gap between what each side’s new players scored in its starting lineups in the weeks after the trade, until each player left or that regular season ended. Only trades between two managers, with no picks or waiver budget.' },
  { key: 'player-contributions', name: 'Top scorer for one manager', group: 'Players', place: 'players', unit: 'points as a starter', displayPrecision: 2, verb: 'started', scope: 'games', candidates: contributionCandidates,
    rule: 'What the player scored in that manager’s regular-season starting lineups, all seasons together.' },
  { key: 'one-man-army', name: 'One-man army', group: 'Players', place: 'players', unit: 'of the team’s score', percent: true, displayPrecision: 1, verb: 'started', scope: 'regular', candidates: armyCandidates,
    rule: 'The largest share of a team’s official score from one starter in a regular-season week. A team score of zero or below doesn’t count.' },
  { key: 'lucky-charms', name: 'Lucky charms', group: 'Players', place: 'players', unit: 'when he starts', displayPrecision: 1, open: true, scope: 'regular', candidates: charmCandidates('best'),
    rule: 'His teams’ record in the decided regular-season games he started for any manager, ranked by the share won. At least 5 starts for every season of the league.' },
  { key: 'curses', name: 'Curses', group: 'Players', place: 'players', unit: 'when he starts', displayPrecision: 1, shame: true, open: true, scope: 'regular', order: 'ascending', candidates: charmCandidates('worst'),
    rule: 'His teams’ record in the decided regular-season games he started for any manager, ranked by the share lost. At least 5 starts for every season of the league.' },
  { key: 'journeyman', name: 'Journeyman', group: 'Players', place: 'players', unit: 'managers', displayPrecision: 0, scope: 'regular', candidates: journeymanCandidates,
    rule: 'The most managers who had him on their roster, starting or on the bench, in a regular-season week. Team defenses don’t count.' },
  { key: 'best-steal', name: 'Best steal', group: 'Players', place: 'draft', unit: 'points as a starter', displayPrecision: 2, verb: 'drafted', scope: 'regular', completedSeasons: true, candidates: pickCandidates('best-steal'),
    rule: 'The most points a pick from the second half of the rounds scored in the drafter’s regular-season starting lineups that season. Finished seasons with a snake or linear draft of full rosters; known keepers don’t count.' },
  { key: 'worst-bust', name: 'Worst bust', group: 'Players', place: 'draft', unit: 'points as a starter', displayPrecision: 2, verb: 'drafted', shame: true, scope: 'regular', order: 'ascending', completedSeasons: true, candidates: pickCandidates('worst-bust'),
    rule: 'The fewest points a first-round pick scored in the drafter’s regular-season starting lineups that season. Finished seasons with a snake or linear draft of full rosters; known keepers don’t count.' },
  { key: 'titles-by-slot', name: 'Titles by draft slot', group: 'Seasons', place: 'draft', unit: 'titles', displayPrecision: 0, rest: 'Other slots', scope: 'none', completedSeasons: true, candidates: slotCandidates,
    rule: 'Champions who drafted from that slot. Seasons with a snake or linear draft of full rosters.' },
];
export const recordSorts = ['rank', 'name', 'newest', 'oldest', 'value-asc'] as const;
export type RecordSort = typeof recordSorts[number];
export function categoryHref(key: string, selection: RecordSelection = {}): string {
  const category = recordCategories.find(category => category.key === key)!;
  const query = new URLSearchParams();
  if (selection.season) query.set('season', selection.season);
  if (category.scope === 'games') query.set('scope', selection.scope ?? 'regular');
  if (selection.sort && selection.sort !== 'rank') query.set('sort', selection.sort);
  if (selection.limit && selection.limit !== 10) query.set('limit', String(selection.limit));
  if (selection.result) query.set('result', selection.result);
  return `/records/${key}/${query.size ? `?${query}` : ''}`;
}
export function recordUnit(unit: string, value: number): string { return value === 1 ? unit.replace(/\blosses\b/, 'loss').replace(/\b(points|titles|wins|games|defenses|starts|times|pickups|claims|trades|weeks|places|seasons|trips|finals|managers|reigns)\b/g, word => word.slice(0, -1)) : unit; }
export function formatRecordValue(value: number, maximumFractionDigits = 8): string { return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(value); }
const byName = new Intl.Collator(undefined, { numeric: true }).compare;
function rankCategory(archive: Archive, category: CategoryDefinition, options: RecordSelection) {
  const seasons = archive.seasons.filter(season => !category.completedSeasons || season.complete).map(season => season.year);
  const season = seasons.includes(options.season!) ? options.season : undefined;
  const scope = category.scope === 'none' ? undefined : category.scope === 'regular' ? 'regular' : gameScopes.includes(options.scope!) ? options.scope! : 'regular';
  const sort: RecordSort = recordSorts.includes(options.sort as RecordSort) ? options.sort as RecordSort : 'rank';
  let limit = Number.isSafeInteger(options.limit) && options.limit! >= 10 ? options.limit! : 10;
  const selection = { season, scope, sort, limit };
  const seasonId = archive.seasons.find(row => row.year === season)?.id;
  const blocked = archive.coverage.some(issue => issue.blocks.includes(category.key) && (!seasonId || !issue.seasonId || issue.seasonId === seasonId));
  const candidates = (blocked ? [] : category.candidates(archive, selection)).sort((a, b) => (category.order === 'ascending' ? a.metric.compare(b.metric) : b.metric.compare(a.metric)) || byName(a.name, b.name) || a.id.localeCompare(b.id));
  const nameOf = new Map(archive.people.map(person => [person.id, person.name]));
  let rank = 1;
  const ranked = candidates.map((row, index) => {
    if (index && row.metric.compare(candidates[index - 1].metric)) rank = index + 1;
    const { metric, startedForIds, ...rest } = row;
    return { ...rest, manager: nameOf.get(row.personId!), opponent: nameOf.get(row.opponentId!), startedFor: startedForIds?.map(id => nameOf.get(id)!), winners: row.winners?.map(winner => ({ manager: nameOf.get(winner.personId)!, year: winner.year })), rank, value: metric.toNumber(), exactKey: metric.key };
  });
  const selectedResult = ranked.find(row => row.id === options.result);
  limit = Math.max(limit, selectedResult?.rank ?? 10);
  selection.limit = limit;
  let displayPrecision = category.displayPrecision;
  if (category.percent) {
    const values = [...new Map(ranked.filter(row => row.rank <= limit).map(row => [row.exactKey, row.value])).values()];
    // Add decimals only when distinct ranked values would otherwise share a label.
    while (displayPrecision < 20 && values.some((value, index) => index > 0 && formatRecordValue(value, displayPrecision) === formatRecordValue(values[index - 1], displayPrecision))) displayPrecision++;
  }
  const leaders = ranked.filter(row => row.rank === 1);
  let rows = ranked.filter(row => row.rank <= limit);
  if (sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name) || a.rank - b.rank || a.id.localeCompare(b.id));
  if (sort === 'newest' || sort === 'oldest') rows.sort((a, b) => (sort === 'oldest' ? 1 : -1) * comparePeriods(a.period, b.period) || a.rank - b.rank || a.id.localeCompare(b.id));
  if (sort === 'value-asc') rows.sort((a, b) => {
    const left = candidates.find(row => row.id === a.id)!.metric;
    const right = candidates.find(row => row.id === b.id)!.metric;
    return left.compare(right) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  });
  const result = selectedResult?.id;
  const nextRank = ranked.find(row => row.rank > limit)?.rank;
  const nextLimit = nextRank ? Math.max(limit + 10, nextRank) : null;
  return { category: { ...category, displayPrecision }, seasons, season, scope: scope ?? null, sort, limit, result, rows, leaders, blocked, total: ranked.length, nextLimit,
    href: categoryHref(category.key, { ...selection, result }), nextHref: nextLimit ? categoryHref(category.key, { ...selection, result, limit: nextLimit }) : null };
}
type Ranking = ReturnType<typeof rankCategory>;
const rankings = perArchive(() => new Map<CategoryDefinition, Ranking>());
/** A record in its default selection, which every page reads. */
function ranking(archive: Archive, category: CategoryDefinition): Ranking {
  const known = rankings(archive);
  const view = known.get(category) ?? rankCategory(archive, category, {});
  known.set(category, view);
  return view;
}
/** Nobody holds a count or total of zero, unless the lowest wins. */
const isHeld = ({ leaders, category }: Ranking) => leaders.length > 0 && (leaders[0].value !== 0 || category.order === 'ascending');
/** Whether anyone holds the record in this league. */
export function hasRecord(archive: Archive, category: CategoryDefinition): boolean {
  return isHeld(ranking(archive, category));
}
/** Visitor reads always load the durable publication, never an in-flight refresh candidate. */
export async function readCategory(key: string, options: RecordSelection = {}) {
  const category = recordCategories.find(category => category.key === key);
  if (!category) return null;
  const archive = await readArchive(options.storePath);
  return archive ? rankCategory(archive, category, options) : null;
}
/** What a record card shows. */
export interface CardView {
  category: Omit<CategoryDefinition, 'group' | 'scope' | 'candidates'>;
  rows: CardRow[]; leaders: CardRow[];
}
type CardRow = Partial<Ranking['rows'][number]> & { names?: string[] } & Pick<Ranking['rows'][number], 'id' | 'rank' | 'name' | 'value' | 'sample' | 'manager'>;
/** Whether the record named in this one's `unless` already leads with this result. */
function isTold(archive: Archive, category: Pick<CategoryDefinition, 'unless'>, row: { id: string }): boolean {
  return recordCategories.some(other => other.key === category.unless && ranking(archive, other).leaders.some(leader => leader.id === row.id));
}
/** A record's card in its place. A record nobody holds has no card, nor does one another record already tells. */
function recordCard(archive: Archive, category: CategoryDefinition) {
  const view = ranking(archive, category);
  return isHeld(view) && view.leaders.some(row => !isTold(archive, category, row)) ? view : null;
}
/** The record cards of these places, in registry order. */
export async function readPlaceRecords(places: readonly Place[], options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  return recordCategories.filter(category => category.place && places.includes(category.place)).flatMap(category => recordCard(archive, category) ?? []);
}
/** Whether a person leads this record, alone, tied, or as either side of a tied game. A record another record already tells for them isn't theirs twice. */
function leads(archive: Archive, view: Ranking, personId: string): boolean {
  return isHeld(view) && view.leaders.some(row => (row.personId === personId || row.shared && row.opponentId === personId) && !isTold(archive, view.category, row));
}
/** Every record a person leads, fame before shame, with their own row first on each. */
export async function readRecordsHeld(personId: string, options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  return recordCategories.map(category => ranking(archive, category)).filter(view => leads(archive, view, personId))
    .map(view => ({ ...view, leaders: view.leaders.toSorted((a, b) => Number(b.personId === personId) - Number(a.personId === personId)) }))
    .sort((a, b) => Number(a.category.shame ?? false) - Number(b.category.shame ?? false));
}
/** How many of these places' records each person leads, fame and shame apart. Current managers all count; former ones once they lead one. */
export async function readRecordCounts(places: readonly Place[], options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const views = recordCategories.filter(category => category.place && places.includes(category.place)).map(category => ranking(archive, category));
  return archive.people.map(person => {
    const led = views.filter(view => leads(archive, view, person.id));
    const shame = led.filter(view => view.category.shame).length;
    return { personId: person.id, name: person.name, current: person.current, fame: led.length - shame, shame };
  }).filter(row => row.current || row.fame + row.shame > 0);
}
export async function readRecordCollection(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  return recordGroups.map(name => ({ name, categories: recordCategories.filter(category => category.group === name).map(category => {
    const view = ranking(archive, category);
    return { ...category, displayPrecision: view.category.displayPrecision, leaders: view.leaders, href: categoryHref(category.key) };
  }) }));
}

const homeCategories = ['best-without-title', 'benched-player', 'unluckiest-season', 'productive-pickup', 'productive-drop', 'winning-streak'];
/** One publication supplies the entire Home, including every category's recent places. */
export async function readHome(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const categories = recordCategories.map(category => ranking(archive, category));
  const identity = (row: Ranking['rows'][number]) => {
    const owner = archive.people.find(person => person.id === row.personId)!;
    return { ...row, owner: { id: owner.id, name: owner.name, avatar: owner.avatar } };
  };
  const features = homeCategories.map(key => {
    const view = categories.find(view => view.category.key === key)!;
    return { category: view.category, leaders: view.leaders.map(identity), blocked: view.blocked, href: categoryHref(key) };
  });
  const candidates = [...new Map(categories.flatMap(view => view.rows.filter(row => row.period).map(row => ({
    ...identity(row), category: view.category, categoryHref: categoryHref(view.category.key, { result: row.id }),
  }))).map(row => [`${row.category.key}/${row.id}`, row])).values()]
    .sort((a, b) => comparePeriods(b.period, a.period) || a.category.key.localeCompare(b.category.key) || a.id.localeCompare(b.id));
  // Give each category a place before filling spare places with repeated categories.
  const selected = new Set<typeof candidates[number]>();
  const selectedCategories = new Set<string>();
  for (const row of candidates) {
    if (selectedCategories.has(row.category.key)) continue;
    selected.add(row);
    selectedCategories.add(row.category.key);
    if (selected.size === 6) break;
  }
  for (const row of candidates) {
    if (selected.size === 6) break;
    selected.add(row);
  }
  const recent = candidates.filter(row => selected.has(row));
  return { features, recent };
}
