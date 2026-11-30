import { perArchive } from './per-archive.ts';
import type { Archive } from './types.ts';

/** The slots a starter fills, in lineup order. */
export const startingSlots = (rosterPositions: string[]) => rosterPositions.filter(slot => !['BN', 'IR', 'TAXI'].includes(slot));

/** What a season team owned by nobody is called. */
export const noOwner = 'No owner';
/** A team, game side, performance or move a manager owned. A roster nobody owned that season has a null person ID: its games count for its opponents, but it is nobody's, so no record, stat or list of managers counts it. */
export const owned = <T extends { personId: string | null }>(row: T): row is T & { personId: string } => row.personId !== null;
/** The manager a person ID names, or No owner. */
export function personName(archive: Archive, personId: string | null): string {
  return personId === null ? noOwner : archive.people.find(person => person.id === personId)!.name;
}

const managers = perArchive(archive => new Map(archive.seasons.flatMap(season => season.teams.map(team => [`${season.id}/${team.rosterId}`, team.personId]))));
/** Who managed a roster that season: null when nobody did. */
export function rosterPerson(archive: Archive, seasonId: string, rosterId: string | null): string | null | undefined {
  return managers(archive).get(`${seasonId}/${rosterId}`);
}
