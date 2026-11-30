// PROTOTYPE (prototype/records-art branch only): images for the Records page variants. Throw away once a variant wins.
import { fixed } from '../../league-page.ts';
import type { Archive } from '../../history/types.ts';
import type { CardView } from '../../history/records.ts';
import { recordUnit } from '../../history/wording.ts';

export interface Art { faces: Record<string, string>; heads: Record<string, string> }

/** Each manager's team logo (their Sleeper avatar or custom upload) and each player's Sleeper headshot, by name. A team defense gets its NFL logo. */
export function readArt(archive: Archive): Art {
  const faces = Object.fromEntries(archive.people.flatMap(person => person.avatar ? [[person.name.toLowerCase(), person.avatar]] : []));
  const heads = Object.fromEntries(archive.players.map(player => [player.name, /^\d+$/.test(player.id)
    ? `https://sleepercdn.com/content/nfl/players/${player.id}.jpg`
    : `https://sleepercdn.com/images/team_logos/nfl/${player.id.toLowerCase()}.png`]));
  return { faces, heads };
}

export const face = (art: Art, name?: string) => name ? art.faces[name.toLowerCase()] ?? null : null;
type Row = CardView['rows'][number];
/** Whether a row is about a player: a manager's move with one (Best benched player), or a player's own record with no manager at all (Curses, Journeyman). */
export const isPlayer = (art: Art, view: CardView, row: Row) => Boolean(view.category.verb) || (!row.manager && row.name in art.heads);
/** The player a record is about, when it's about one. */
export const head = (art: Art, view: CardView, row: Row) => isPlayer(art, view, row) ? art.heads[(row.names ?? [row.name])[0]] ?? null : null;
export const playerName = (art: Art, view: CardView, row: Row) => isPlayer(art, view, row) ? (row.names ?? [row.name])[0] : null;
export const initials = (name: string) => name.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase();

export function figure(view: CardView, row: Row) {
  const { category } = view;
  return row.shown ?? `${category.signed && row.value > 0 ? '+' : ''}${fixed(row.value, category.displayPrecision)}${category.percent ? '%' : ''}`;
}
export function unit(view: CardView, row: Row) {
  const { category } = view;
  return category.displayPrecision === 0 && !row.shown ? recordUnit(category.unit, row.value) : category.unit;
}
