import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { publishControlledHistory as publish } from '../support/history.ts';
import { readCategory, readPlaceRecords } from '../../src/history/records.ts';
import { places } from '../../src/history/places.ts';
import { dropsSource } from '../fixtures/drops-source.ts';
import { recordsSource } from '../fixtures/records-source.ts';

async function withHistory(run: (storePath: string, source: any) => Promise<void>) {
  const directory = await mkdtemp(join(tmpdir(), 'museum-record-book-'));
  const source = dropsSource(JSON.parse(await readFile(new URL('../fixtures/provider-history.json', import.meta.url), 'utf8')));
  try { await run(join(directory, 'history.json'), source); } finally { await rm(directory, { recursive: true, force: true }); }
}
const card = async (storePath: string, key: string) => (await readPlaceRecords(places, { storePath }))!.find(view => view.category.key === key)!;

test('published record book cards share their records’ leaders and actual historical destinations', async () => {
  await withHistory(async (storePath, source) => {
    assert.equal(await readPlaceRecords(places, { storePath }), null, 'unpublished history has no fabricated leaders');
    await publish(storePath, source);
    const best = (await card(storePath, 'best-without-title')).leaders[0];
    assert.equal(best.name, 'Woody14');
    assert.equal(best.value, 73.83177570093459);
    assert.deepEqual(best.period, { year: '2019', week: 4, playedAt: null });
    const pickup = (await card(storePath, 'productive-pickup')).leaders[0];
    assert.equal(pickup.name, 'Synthetic Player 50');
    assert.equal(pickup.manager, 'Timh17');
    assert.equal(pickup.value, 18.3);
    assert.match(pickup.href, /pickup=/);
    const drop = (await card(storePath, 'productive-drop')).leaders[0];
    assert.equal(drop.value, 400);
    assert.match(drop.href, /view=drops&event=/);
    for (const key of ['best-without-title', 'benched-player', 'unluckiest-season', 'productive-pickup', 'productive-drop', 'winning-streak']) {
      const category = (await readCategory(key, { storePath }))!;
      assert.deepEqual((await card(storePath, key)).leaders.map(row => [row.id, row.rank, row.exactKey]), category.leaders.map(row => [row.id, row.rank, row.exactKey]));
    }
  });
});

test('a benched NFL player leads with no team portrait', async () => {
  await withHistory(async (storePath, source) => {
    await publish(storePath, source);
    const bench = (await card(storePath, 'benched-player')).leaders[0];
    assert.equal(bench.name, 'Synthetic Player 901');
    assert.equal(bench.avatar, null);
  });
});

test('a zero-start pickup stays ranked without fabricating a contribution date', async () => {
  await withHistory(async storePath => {
    const source = recordsSource([[10, 20]]);
    source.responses['players/nfl'] = { '50': { full_name: 'Unused pickup' } };
    source.responses[`league/${source.seedLeagueId}/transactions/2`] = [{ transaction_id: '980000000000000001', leg: 2, type: 'waiver', status: 'complete', status_updated: 1000, adds: { '50': 1 }, drops: null }];
    await publish(storePath, source);
    const category = (await readCategory('productive-pickup', { storePath }))!;
    assert.deepEqual(category.rows.map(row => [row.name, row.value, row.sample, row.period]), [['Unused pickup', 0, '0 starts', null]]);
  });
});

test('a zero-start drop stays ranked without fabricating a contribution date', async () => {
  await withHistory(async storePath => {
    const source = recordsSource([[10, 20]]);
    source.responses['players/nfl'] = { '50': { full_name: 'Unused drop' } };
    source.responses[`league/${source.seedLeagueId}/transactions/2`] = [{ transaction_id: '980000000000000002', leg: 2, type: 'free_agent', status: 'complete', status_updated: 1000, adds: null, drops: { '50': 1 } }];
    await publish(storePath, source);
    const category = (await readCategory('productive-drop', { storePath }))!;
    assert.deepEqual(category.rows.map(row => [row.name, row.value, row.sample, row.period]), [['Unused drop', 0, '0 starts', null]]);
  });
});

test('the record book retains cutoff ties and publishes corrections through provider outages', async () => {
  await withHistory(async storePath => {
    const source = recordsSource([[50, 40], [60, 45], [55, 50]]);
    const league = source.responses[`league/${source.seedLeagueId}`] as any;
    const state = source.responses['state/nfl'] as any;
    const players = source.responses['players/nfl'] as Record<string, unknown>;
    function bench(week: number, roster: number, playerId: string, name: string, points: number) {
      const row = (source.responses[`league/${source.seedLeagueId}/matchups/${week}`] as any[])[roster - 1];
      row.players.push(playerId);
      row.players_points[playerId] = points;
      players[playerId] = { full_name: name };
      return row;
    }
    // Nine older performances beat 90. Two 90s therefore share tenth place;
    // the later 89 is twelfth, regardless of how recently it was played.
    for (let index = 0; index < 9; index++) bench(1, 1, `710${index}`, `Earlier bench ${index + 1}`, 100 - index);
    bench(2, 1, '7201', 'Cutoff player A', 90);
    bench(2, 2, '7202', 'Cutoff player B', 90);
    const newest = bench(3, 1, '7301', 'Newer outside player', 89);
    league.settings.last_scored_leg = 3;
    state.week = 4;
    await publish(storePath, source);
    const ranking = (await readCategory('benched-player', { storePath, limit: 20 }))!;
    assert.deepEqual(ranking.rows.map(row => [row.value, row.rank]), [
      [100, 1], [99, 2], [98, 3], [97, 4], [96, 5], [95, 6], [94, 7], [93, 8], [92, 9], [90, 10], [90, 10], [89, 12],
    ]);
    const outside = ranking.rows.find(row => row.name === 'Newer outside player')!;
    assert.deepEqual(outside.period, { year: '2021', week: 3, playedAt: null });

    newest.players_points['7301'] = 110;
    await publish(storePath, source, '2030-05-01T12:00:00Z');
    const corrected = (await readPlaceRecords(places, { storePath }))!;
    assert.deepEqual(corrected.find(view => view.category.key === 'benched-player')!.leaders.map(row => [row.id, row.name, row.value]), [[outside.id, 'Newer outside player', 110]]);

    delete source.responses[`league/${source.seedLeagueId}/matchups/3`];
    await assert.rejects(publish(storePath, source, '2031-05-01T12:00:00Z'), /Missing controlled response: league\/.+\/matchups\/3/);
    assert.deepEqual(await readPlaceRecords(places, { storePath }), corrected, 'the failed provider refresh preserves the corrected record book');
  });
});
