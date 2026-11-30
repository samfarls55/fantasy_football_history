import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publishControlledHistory as publish, withHistory } from '../support/history.ts';
import { seasonsSource, titled, type Year } from '../fixtures/seasons-source.ts';
import { readSeasons, readSeason, readSeasonBracket, readSeasonMatchups, readMatchup } from '../../src/history/read.ts';
import { readManager, readManagers, readManagerSeason } from '../../src/history/managers.ts';
import { readBelt } from '../../src/history/belt.ts';
import { readBadges } from '../../src/history/badges.ts';
import { readCareerLuck } from '../../src/history/career-luck.ts';
import { readCategory, readPlaceRecords, readRecordCollection, readRecordCounts } from '../../src/history/records.ts';
import { readManagerStats } from '../../src/history/manager-stats.ts';
import { readHeadToHead, readManagerRivalries, readRivalriesPage, readRivalryStreaks } from '../../src/history/rivalries.ts';
import { readFranchises } from '../../src/history/franchises.ts';
import { readScheduleSwap } from '../../src/history/schedule-swap.ts';
import { readTradeMap } from '../../src/history/trades.ts';
import { places } from '../../src/history/places.ts';

const person = (number: number) => `person-96000000000000000${number}`;
const league = (year: number) => `90000000000000${year}`;

/** Everything the league's pages read about its managers, beside every season's standings, brackets and games. */
async function everyRead(storePath: string) {
  const managers = (await readManagers({ storePath }))!;
  const seasons = (await readSeasons(storePath))!;
  return {
    managers: {
      managers, badges: await readBadges({ storePath }), luck: await readCareerLuck({ storePath }), stats: await readManagerStats({ storePath }),
      records: await readPlaceRecords(places, { storePath }), counts: await readRecordCounts(places, { storePath }), collection: await readRecordCollection({ storePath }),
      headToHead: await readHeadToHead({ storePath }), streaks: await readRivalryStreaks({ storePath }), rivalries: await readRivalriesPage({ storePath }),
      trades: await readTradeMap({ storePath }), swap: await readScheduleSwap({ storePath }),
      pages: await Promise.all(managers.map(async manager => [await readManager(manager.id, { storePath }), await readManagerRivalries(manager.id, { storePath }),
        ...await Promise.all(seasons.map(season => readManagerSeason(manager.id, season.year, { storePath })))])),
    },
    belt: await readBelt({ storePath }),
    franchises: await readFranchises({ storePath }),
    seasons: await Promise.all(seasons.map(async season => {
      const matchups = (await readSeasonMatchups(season.year, { storePath }))!;
      return { standings: await readSeason(season.year, { storePath }), bracket: await readSeasonBracket(season.year, { storePath }),
        games: await Promise.all(matchups.games.map(game => readMatchup(season.year, game.id, { storePath }))) };
    })),
  };
}

test('a roster nobody owned plays as No owner: its games count for its opponents, and it is nobody on any manager list, record or grid', async () => {
  const source = seasonsSource(
    titled([[[1, 2, 100, 90], [3, 4, 100, 90]], [[1, 2, 100, 90]]], 1, 2),
    // Roster 4 has no owner. It beats the belt holder with the league's best score, loses to M2 and ties M3.
    { owners: [1, 2, 3, null], weeks: [[[4, 1, 200, 100], [2, 3, 100, 90]], [[2, 4, 110, 100], [1, 3, 100, 90]], [[4, 3, 80, 80], [1, 2, 100, 90]]] },
    { owners: [1, 2, 3, 5], live: true, weeks: [[[1, 4, 100, 90], [2, 3, 100, 90]]] },
  );
  await withHistory(async storePath => {
    await publish(storePath, source);
    const season = (await readSeason('2022', { storePath }))!;
    const nobody = season.rows.find(row => row.personId === null)!;
    assert.deepEqual([nobody.name, nobody.personName, nobody.record, nobody.points], ['No owner', 'No owner', '1–1–1', 380]);
    assert.deepEqual(season.rows.filter(row => row.personId).map(row => [row.personName, row.record]), [['M1', '2–1'], ['M2', '2–1'], ['M3', '0–2–1']]);
    assert.equal((await readManager(person(1), { storePath, season: '2022' }))?.facts.record, '2–1');
    assert.equal((await readManager(person(3), { storePath, season: '2022' }))?.facts.record, '0–2–1');
    assert.equal((await readManagerSeason(person(1), '2022', { storePath }))?.games.find(game => game.result === 'L')?.opponent.name, 'No owner');
    assert.deepEqual((await readManagers({ storePath }))!.map(manager => manager.name), ['M1', 'M2', 'M3', 'M5', 'M4']);
    const highest = (await readCategory('highest-score', { storePath }))!;
    assert.deepEqual([highest.leaders[0].value, highest.rows.some(row => row.value === 200)], [110, false], 'it never holds or places in a record');
    // Beating the holder leaves the belt vacant, and beating No owner takes nothing.
    assert.deepEqual((await readBelt({ storePath }))!.reigns.map(reign => [reign.person?.name ?? null, reign.from.year, reign.from.week, reign.defenses]),
      [['M1', '2021', 2, 0], [null, '2022', 1, 0]]);
    const reads = await everyRead(storePath);
    // Records, games and grids name it only as the team someone played.
    const asOpponent = ['opponent', 'opponentName', 'detail', 'matchupLabel', 'sides'];
    assert.ok(!JSON.stringify(reads.managers, (key, value) => asOpponent.includes(key) ? undefined : value).includes('No owner'), 'no manager list, record, stat or grid names it');
    assert.ok(JSON.stringify(reads.managers.records).includes('No owner'), 'records held against it name it as the opponent');
    assert.ok(JSON.stringify(reads.seasons).includes('No owner'), 'its season and games name it');
  });
});
