import type { AstroGlobal } from 'astro';
import { ensureLeague, leagueStorePath } from './leagues.ts';
import { readSeasons } from './history/read.ts';
import { withHistorySnapshot } from './history/store.ts';
import { readPlaces, type Place } from './history/places.ts';
import { leagueArt, sized, type ArtWidth } from './history/artwork.ts';

type Page = Pick<AstroGlobal, 'params' | 'url'> & Partial<Pick<AstroGlobal, 'locals'>>;

/**
 * Vercel's CDN answers a page it rendered in the last 10 minutes without running the function, so most visits skip the
 * function's cold start and the archive read. After that, for up to 12 hours (the archive's own refresh age), it answers
 * with the page it holds and renders a new one behind it. Browsers keep nothing, and a failed page is never held.
 */
export const cdnCache = 'public, max-age=0, s-maxage=600, stale-while-revalidate=43200';

/** Every page under a league opens the same way: import it if needed, then read the places it has a stat for and its whole view from one publication, or say why it can't be shown. */
export async function openLeague<T>(page: Page & Pick<AstroGlobal, 'response' | 'locals'>, read: (storePath: string) => Promise<T>) {
  const id = page.params.id!;
  const { status, archive } = /^\d+$/.test(id) ? await ensureLeague(id) : { status: 'missing' as const, archive: null };
  if (status === 'ready') {
    page.response.headers.set('Cache-Control', cdnCache);
    const storePath = leagueStorePath(id);
    // Logos and headshots ride along for every component the page renders.
    page.locals.art = leagueArt(archive!);
    return withHistorySnapshot(archive, async () => ({ failure: null, places: (await readPlaces({ storePath }))!, view: await read(storePath) }), storePath);
  }
  page.response.status = status === 'missing' ? 404 : status === 'guillotine' ? 422 : 502;
  return { failure: status, places: [] as Place[], view: null };
}

/** One of the four pages: its league's name, the places that have a stat, whatever else it reads, and the frame its layout takes. */
export async function openPage<T>(page: Page & Pick<AstroGlobal, 'response' | 'locals'>, key: PageKey, read: (storePath: string) => Promise<T>) {
  const { failure, places, view } = await openLeague(page, async storePath => ({ league: (await readSeasons(storePath))![0].name, ...await read(storePath) }));
  return { frame: { failure, page: key, league: view?.league, places }, view };
}

/** A manager's team logo: their custom upload, else their Sleeper avatar, sized for a circle up to half the width. */
export function faceOf(page: Page, name: string, width: ArtWidth = 96): string | null {
  const url = page.locals?.art?.faces.get(name.toLowerCase());
  return url ? sized(url, width) : null;
}

/** A player's Sleeper headshot, or his NFL logo for a team defense, sized like a face. */
export function headOf(page: Page, player: string, width: ArtWidth = 96): string | null {
  const url = page.locals?.art?.heads.get(player);
  return url ? sized(url, width) : null;
}

/** The Sleeper username the visitor looked up, from ?u=. */
export function viewer(page: Page): string {
  return page.url.searchParams.get('u')?.trim() ?? '';
}

/** A link inside this league; ?u= rides along so the visitor stays marked. */
export function leagueHref(page: Page, path = '', query: Record<string, string> = {}): string {
  const u = viewer(page);
  const search = new URLSearchParams({ ...(u && { u }), ...query }).toString();
  return `/leagues/${page.params.id}${path}${search && `?${search}`}`;
}

/** The four pages every league has, in tab order. */
export const pages = [
  { key: 'rafters', name: 'Rafters', path: '' },
  { key: 'records', name: 'Records', path: '/records' },
  { key: 'rivalries', name: 'Rivalries', path: '/rivalries' },
  { key: 'managers', name: 'Managers', path: '/managers' },
] as const;
export type PageKey = typeof pages[number]['key'];
export function pageHref(page: Page, key: PageKey, query: Record<string, string> = {}): string {
  return leagueHref(page, pages.find(entry => entry.key === key)!.path, query);
}

/** The record book's sections and the Managers comparison's groups: one list, each group holding the stats of one or more places. The longest belt run lives with the belt, on Rivalries. */
export const groups = [
  { key: 'legacy', name: 'Legacy', places: ['legacy'] },
  { key: 'games', name: 'Games', places: ['games'] },
  { key: 'excuses', name: 'Excuses', places: ['luck', 'lineups'] },
  { key: 'players', name: 'Players', places: ['players', 'draft'] },
  { key: 'moves', name: 'Moves', places: ['moves'] },
] as const satisfies { key: string; name: string; places: Place[] }[];
export type GroupKey = typeof groups[number]['key'];
export type Group = typeof groups[number];
/** The seven groups became five: an old ?compare= or record book anchor naming one of these opens the group that took it. */
export const retiredGroups = { luck: 'excuses', lineups: 'excuses', draft: 'players' } as const satisfies Record<string, GroupKey>;
/** The group a ?compare= or anchor names, retired or not. */
export function findGroup(key: string | null): Group | undefined {
  const current = retiredGroups[key as keyof typeof retiredGroups] ?? key;
  return groups.find(group => group.key === current);
}
/** The group that holds a place's stats. The belt's place has none. */
export function placeGroup(place: Place): Group | undefined {
  return groups.find(group => (group.places as readonly Place[]).includes(place));
}
/** The comparison the Managers index opens on, and the one its link leaves ?compare= off for. */
export const defaultGroup = groups.find(group => group.key === 'legacy')!;

/** The Managers index compares everyone one group at a time. */
export function compareHref(page: Page, key: GroupKey, hash = 'compare', query: Record<string, string> = {}): string {
  return `${pageHref(page, 'managers', key === defaultGroup.key ? query : { compare: key, ...query })}#${hash}`;
}

/** A manager stat's column in the comparison that has it. */
export function statHref(page: Page, { place, key }: { place: Place; key: string }): string {
  return compareHref(page, placeGroup(place)!.key, key);
}
/** A record card's spot: the record book, or Rivalries for the belt's. */
export function recordHref(page: Page, { key, place }: { key: string; place?: Place }): string {
  return `${pageHref(page, place === 'rivalries' ? 'rivalries' : 'records')}#${key}`;
}

/** Where every anchor of the one-page league and the seven tabs lives now, so links shared before still land. */
export function movedAnchors(page: Page, records: { key: string; place?: Place }[], stats: { key: string; place: Place }[]): Record<string, string> {
  return {
    ...Object.fromEntries(records.map(record => [record.key, recordHref(page, record)])),
    ...Object.fromEntries(stats.map(stat => [stat.key, statHref(page, stat)])),
    ...Object.fromEntries([...groups.map(({ key }) => key), ...Object.keys(retiredGroups)].map(key => [key, `${pageHref(page, 'records')}#${findGroup(key)!.key}`])),
    champions: `${pageHref(page, 'rafters')}#champions`, 'belt-holder': `${pageHref(page, 'rafters')}#belt-holder`, records: pageHref(page, 'records'),
    careers: compareHref(page, 'legacy'), managers: pageHref(page, 'managers'),
    rivalries: `${pageHref(page, 'rivalries')}#rivalries`, 'head-to-head': `${pageHref(page, 'rivalries')}#head-to-head`,
    belt: `${pageHref(page, 'rivalries')}#belt`, 'trade-map': `${pageHref(page, 'rivalries')}#trade-map`,
    extremes: compareHref(page, 'games', 'extremes'), weekly: compareHref(page, 'games'), 'schedule-swap': compareHref(page, 'excuses', 'schedule-swap'),
    scouting: compareHref(page, 'players'), 'move-habits': compareHref(page, 'moves'), 'manager-players': compareHref(page, 'players'),
  };
}

export function managerHref(page: Page, name: string, query: Record<string, string> = {}): string {
  return leagueHref(page, `/managers/${encodeURIComponent(name)}`, query);
}

export function isViewer(page: Page, name: string): boolean {
  return name.toLowerCase() === viewer(page).toLowerCase();
}

/** Whether a stat's label already says its unit, so a figure beside the label needs none: "Pickups" says "pickups". A unit of several words is known by all but its first, which a count of one changes. */
export function saysUnit(label: string, unit: string): boolean {
  if (label === 'Titles' || label === 'Win %' || label === 'Seasons' || label.startsWith('PPG')) return true;
  const words = unit.toLowerCase().split(' ');
  return label.toLowerCase().includes(words.slice(words.length > 1 ? 1 : 0).join(' '));
}
export function fixed(number: number, digits: number): string {
  return number.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
