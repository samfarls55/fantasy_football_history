import { rosterPerson } from './rosters.ts';
import { readArchive } from './store.ts';
import type { Archive } from './types.ts';

/** Every completed trade with the ID of each person in it, whatever they exchanged. The import has checked the source's rosters. No owner is no person in it. */
export function completedTrades(archive: Archive) {
  return archive.transactions.filter(row => row.type === 'trade' && row.status === 'complete').map(transaction =>
    ({ transaction, personIds: [...new Set(transaction.source.roster_ids.flatMap(id => rosterPerson(archive, transaction.seasonId, String(id)) ?? []))] }));
}

/** Every current manager and anyone who has traded, the most trades first and those who never traded last, and how often each pair has shared a trade. */
export async function readTradeMap(options: { storePath?: string } = {}) {
  const archive = await readArchive(options.storePath);
  if (!archive) return null;
  const trades = completedTrades(archive).map(trade => new Set(trade.personIds));
  const count = (...ids: string[]) => trades.filter(people => ids.every(id => people.has(id))).length;
  const managers = archive.people.filter(person => person.current || count(person.id)).toSorted((a, b) => count(b.id) - count(a.id) || a.name.localeCompare(b.name));
  const pairs = managers.flatMap((a, index) => managers.slice(index + 1).map(b => ({ a, b, count: count(a.id, b.id) })))
    .filter(pair => pair.count).sort((a, b) => b.count - a.count);
  return { managers, pairs };
}
