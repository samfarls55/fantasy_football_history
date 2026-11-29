import type { AstroGlobal } from 'astro';
import { ensureLeague, leagueStorePath } from './leagues.ts';
import { readSeasons } from './history/read.ts';
import { withHistorySnapshot } from './history/store.ts';
import { readTabs, type Place } from './history/tabs.ts';

type Page = Pick<AstroGlobal, 'params' | 'url'>;

type Tabs = NonNullable<Awaited<ReturnType<typeof readTabs>>>;

/** Every page under a league opens the same way: import it if needed, then read its tabs and its whole view from one publication, or say why it can't be shown. */
export async function openLeague<T>(page: Page & Pick<AstroGlobal, 'response'>, read: (storePath: string) => Promise<T>) {
  const id = page.params.id!;
  const { status, archive } = /^\d+$/.test(id) ? await ensureLeague(id) : { status: 'missing' as const, archive: null };
  if (status === 'ready') {
    const storePath = leagueStorePath(id);
    return withHistorySnapshot(archive, async () => ({ failure: null, tabs: (await readTabs({ storePath }))!, view: await read(storePath) }), storePath);
  }
  page.response.status = status === 'missing' ? 404 : 502;
  return { failure: status, tabs: [] as Tabs, view: null };
}

/** One of the four pages: its league's name, the places that have a stat, whatever else it reads, and the frame its layout takes. */
export async function openPage<T>(page: Page & Pick<AstroGlobal, 'response'>, key: PageKey, read: (storePath: string) => Promise<T>) {
  const { failure, tabs, view } = await openLeague(page, async storePath => ({ league: (await readSeasons(storePath))![0].name, ...await read(storePath) }));
  return { frame: { failure, page: key, league: view?.league, places: tabs.flatMap(tab => tab.places) }, view };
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

/** PROTOTYPE (proto/four-tabs): the four pages every league has, in tab order. */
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

/** The record book's sections, each holding the record cards of its places. The longest belt run lives with the belt, on Rivalries. */
export const recordSections = [
  { key: 'legacy', name: 'Legacy', places: ['home', 'legacy'] },
  { key: 'games', name: 'Games', places: ['games'] },
  { key: 'luck', name: 'Luck', places: ['luck'] },
  { key: 'lineups', name: 'Lineups', places: ['lineups'] },
  { key: 'players', name: 'Players', places: ['players'] },
  { key: 'draft', name: 'Draft', places: ['draft'] },
  { key: 'moves', name: 'Moves', places: ['moves'] },
] as const satisfies { key: string; name: string; places: Place[] }[];
export const rivalryRecords = ['belt-run'];

/** The Managers index compares everyone one group of per-manager stats at a time. */
export const compareGroups = [
  { key: 'careers', name: 'Careers', place: 'legacy' },
  { key: 'games', name: 'Games', place: 'games' },
  { key: 'luck', name: 'Luck', place: 'luck' },
  { key: 'lineups', name: 'Lineups', place: 'lineups' },
  { key: 'players', name: 'Players', place: 'players' },
  { key: 'draft', name: 'Draft', place: 'draft' },
  { key: 'moves', name: 'Moves', place: 'moves' },
] as const satisfies { key: string; name: string; place: Place }[];
export type CompareKey = typeof compareGroups[number]['key'];
export function compareHref(page: Page, key: CompareKey, hash = 'compare', query: Record<string, string> = {}): string {
  return `${pageHref(page, 'managers', key === 'careers' ? query : { compare: key, ...query })}#${hash}`;
}

/** A manager stat's column in the comparison that has it. */
export function statHref(page: Page, { place, key }: { place: Place; key: string }): string {
  return compareHref(page, compareGroups.find(group => group.place === place)!.key, key);
}
/** A record card's spot: the record book, or Rivalries for the belt's. */
export function recordHref(page: Page, key: string): string {
  return `${pageHref(page, rivalryRecords.includes(key) ? 'rivalries' : 'records')}#${key}`;
}

/** Where every anchor of the one-page league and the seven tabs lives now, so links shared before still land. */
export function movedAnchors(page: Page, records: { key: string }[], stats: { key: string; place: Place }[]): Record<string, string> {
  return {
    ...Object.fromEntries(records.map(({ key }) => [key, recordHref(page, key)])),
    ...Object.fromEntries(stats.map(stat => [stat.key, statHref(page, stat)])),
    ...Object.fromEntries(recordSections.map(({ key }) => [key, `${pageHref(page, 'records')}#${key}`])),
    champions: `${pageHref(page, 'rafters')}#champions`, 'belt-holder': `${pageHref(page, 'rafters')}#belt-holder`, records: pageHref(page, 'records'),
    careers: compareHref(page, 'careers'), managers: pageHref(page, 'managers'),
    rivalries: `${pageHref(page, 'rivalries')}#rivalries`, 'head-to-head': `${pageHref(page, 'rivalries')}#head-to-head`,
    belt: `${pageHref(page, 'rivalries')}#belt`, 'trade-map': `${pageHref(page, 'rivalries')}#trade-map`,
    extremes: compareHref(page, 'games', 'extremes'), weekly: compareHref(page, 'games'), 'schedule-swap': compareHref(page, 'luck', 'schedule-swap'),
    scouting: compareHref(page, 'draft'), 'move-habits': compareHref(page, 'moves'), 'manager-players': compareHref(page, 'players'),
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
  const words = unit.toLowerCase().split(' ');
  return label.toLowerCase().includes(words.slice(words.length > 1 ? 1 : 0).join(' '));
}
export function fixed(number: number, digits: number): string {
  return number.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
