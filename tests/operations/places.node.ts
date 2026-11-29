import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { publishControlledHistory as publish, withHistory } from '../support/history.ts';
import { pickupsSource } from '../fixtures/pickups-source.ts';
import { recordsSource } from '../fixtures/records-source.ts';
import { Exact } from '../../src/history/decimal.ts';
import { managerStats } from '../../src/history/manager-stats.ts';
import { readPlaceRecords, recordCategories } from '../../src/history/records.ts';
import { readPlaces } from '../../src/history/places.ts';

const base = async () => JSON.parse(await readFile(new URL('../fixtures/provider-history.json', import.meta.url), 'utf8'));
const shown = async (storePath: string) => await readPlaces({ storePath });

test('published places are only the ones this league has a stat for', async () => {
  await withHistory(async storePath => {
    assert.equal(await readPlaces({ storePath }), null, 'unpublished history has no places');
    // Two weeks of a first season: no finished season, lineup, draft or move yet.
    await publish(storePath, recordsSource([[100, 90, 50, 50], [90, 100, 60, 40]]));
    assert.deepEqual(await shown(storePath), ['home', 'legacy', 'games', 'luck']);
  });
  await withHistory(async storePath => {
    await publish(storePath, pickupsSource(await base()));
    assert.deepEqual(await shown(storePath), ['home', 'legacy', 'games', 'luck', 'lineups', 'players', 'draft', 'moves', 'rivalries']);
  });
});

test('published places leave out luck with no stat, and gain a place from a record or stat registered later', async () => {
  await withHistory(async storePath => {
    // Two managers who tied their only game: a bench score to argue over, but no result to call lucky.
    const source = recordsSource([[90, 90]]);
    Object.assign((source.responses[`league/${source.seedLeagueId}/matchups/1`] as any[])[0], { players: ['7'], players_points: { 7: 12 } });
    await publish(storePath, source);
    assert.deepEqual(await shown(storePath), ['home', 'legacy', 'games', 'lineups']);
    recordCategories.push({ key: 'later-record', name: 'Later record', group: 'Players', place: 'draft', unit: 'points', displayPrecision: 0, rule: 'Added after the places.', scope: 'none',
      candidates: () => [{ id: 'later', personId: 'person-960000000000000002', name: 'Later player', avatar: null, metric: Exact.from(7), sample: null, period: null, href: '' }] });
    try {
      assert.deepEqual((await shown(storePath))!.at(-1), 'draft');
    } finally { recordCategories.pop(); }
    managerStats.push({ key: 'later-stat', place: 'moves', label: 'Later stat', unit: 'moves', displayPrecision: 0, rule: 'Added after the places.', better: 'higher',
      values: () => new Map([['person-960000000000000002', { value: Exact.from(2) }]]) });
    try {
      assert.deepEqual((await shown(storePath))!.at(-1), 'moves', 'a stat alone is enough');
    } finally { managerStats.pop(); }
  });
});

test('published places open luck for a schedule swap alone', async () => {
  await withHistory(async storePath => {
    // A whole week of byes leaves no season complete enough to call lucky and a tie no result, but the tied game still swaps.
    const source = recordsSource([[90, 90], [0, 0]]);
    (source.responses[`league/${source.seedLeagueId}`] as any).status = 'complete';
    for (const row of source.responses[`league/${source.seedLeagueId}/matchups/2`] as any[]) row.matchup_id = null;
    await publish(storePath, source);
    const stats = managerStats.splice(0);
    try {
      assert.deepEqual(await shown(storePath), ['home', 'legacy', 'games', 'luck']);
    } finally { managerStats.push(...stats); }
  });
});

test('published place records come in registry order without the ones nobody holds', async () => {
  await withHistory(async storePath => {
    await publish(storePath, recordsSource([[100, 90, 50, 50], [90, 100, 60, 40]]));
    const held = async (...places: Parameters<typeof readPlaceRecords>[0]) => (await readPlaceRecords(places, { storePath }))!.map(view => [view.category.key, view.leaders[0].value]);
    assert.deepEqual(await held('games'), [['highest-score', 100], ['lowest-score', 40], ['biggest-blowout', 20], ['closest-game', 0], ['winning-streak', 1], ['losing-streak', 1]]);
    assert.deepEqual(await held('luck'), [['points-in-win', 60], ['points-in-loss', 90]]);
    assert.deepEqual(await held('lineups', 'moves'), []);
    // A pickup and a drop who never started lead at zero, which is no record. A lowest score of zero is one.
    const source = recordsSource([[100, 90, 50, 0], [90, 100, 60, 40]]);
    (source.responses['players/nfl'] as any)['7'] = { full_name: 'Player 7', position: 'RB' };
    (source.responses[`league/${source.seedLeagueId}/transactions/1`] as any[]).push({ transaction_id: '970000000000000001', leg: 1, type: 'free_agent', status: 'complete', status_updated: 1600000000000, adds: { 7: 1 }, drops: null });
    await publish(storePath, source);
    assert.deepEqual(await held('moves'), []);
    assert.deepEqual((await held('games'))[1], ['lowest-score', 0]);
  });
});
