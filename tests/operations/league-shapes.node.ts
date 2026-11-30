import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publishControlledHistory as publish, withHistory } from '../support/history.ts';
import { seasonsSource, titled, type Year } from '../fixtures/seasons-source.ts';
import { GuillotineLeague } from '../../src/history/refresh.ts';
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

test('a reseeded bracket imports its first round as championship playoffs and its title from the p 1 final', async () => {
  // Six teams, as Sleeper sends a reseeded bracket: round 2 holds each bye in t1 and a reseeded winner in t2 with no t2_from.
  const reseeded: Year = {
    owners: [1, 2, 3, 4, 5, 6],
    weeks: [
      [[1, 6, 100, 90], [2, 5, 100, 90], [3, 4, 100, 90]], [[1, 5, 100, 90], [2, 4, 100, 90], [3, 6, 100, 90]],
      [[3, 6, 100, 90], [4, 5, 100, 90]],
      [[1, 4, 100, 90], [2, 3, 100, 90], [6, 5, 80, 90]],
      [[1, 2, 120, 110], [4, 3, 90, 100]],
    ],
    playoffs: { start: 3, bracket: [
      { r: 1, m: 1, t1: 3, t2: 6, w: 3, l: 6 }, { r: 1, m: 2, t1: 4, t2: 5, w: 4, l: 5 },
      { r: 2, m: 3, t1: 1, t2: 4, w: 1, l: 4 }, { r: 2, m: 4, t1: 2, t2: 3, w: 2, l: 3 },
      { r: 2, m: 5, p: 5, t1: 6, t2: 5, w: 5, l: 6 },
      { r: 3, m: 6, p: 1, t1: 1, t2: 2, t1_from: { w: 3 }, t2_from: { w: 4 }, w: 1, l: 2 },
      { r: 3, m: 7, p: 3, t1: 4, t2: 3, t1_from: { l: 3 }, t2_from: { l: 4 }, w: 3, l: 4 },
    ] },
  };
  const source = seasonsSource(reseeded);
  (source.responses[`league/${league(2021)}`] as any).settings.playoff_seed_type = 1;
  await withHistory(async storePath => {
    await publish(storePath, source);
    const [season] = (await readSeasons(storePath))!;
    assert.deepEqual([season.champion?.name, season.runnerUp?.name], ['M1', 'M2']);
    assert.deepEqual(season.playoffPersonIds.toSorted((a, b) => a.localeCompare(b)), [1, 2, 3, 4, 5, 6].map(person));
    const bracket = (await readSeasonBracket('2021', { storePath }))!;
    assert.deepEqual(bracket.rounds.map(({ round, games }) => [round, games.map(game => game.match)]), [[1, [1, 2]], [2, [3, 4]], [3, [6]]]);
    assert.deepEqual(bracket.byes.map(team => team.personName), ['M1', 'M2'], 'a reseeded round-1 winner is no bye');
    assert.deepEqual(bracket.availableScopes, ['playoffs', 'placement']);
    assert.equal((await readManager(person(3), { storePath, scope: 'playoffs' }))?.facts.record, '1–1');
    assert.equal((await readManager(person(5), { storePath, scope: 'playoffs' }))?.facts.record, '0–1');
    assert.deepEqual(season.teams.map(team => team.finish), [1, 2, 3, 4, 5, 6]);
  });
});

test('a renewed league not drafted yet imports its name, managers and every earlier season, and leads with the last played one', async () => {
  // As Sleeper sends a renewed league before its draft: no last_scored_leg, no weeks, a provisional bracket and an open roster.
  const source = seasonsSource(titled([[[1, 2, 100, 90], [3, 4, 100, 90]], [[1, 2, 100, 90]]], 1, 2), { owners: [1, 2, 3, null], weeks: [] });
  const renewed = source.responses[`league/${league(2022)}`] as any;
  renewed.status = 'pre_draft';
  renewed.name = 'Renewed league';
  delete renewed.settings.last_scored_leg;
  renewed.settings.playoff_week_start = 15;
  source.responses[`league/${league(2022)}/winners_bracket`] = [{ r: 1, m: 1, t1: 1, t2: 2, w: null, l: null, p: 1 }];
  delete source.responses[`league/${league(2022)}/matchups/1`];
  // Sleeper ends some chains with a previous league of "0" rather than null.
  (source.responses[`league/${league(2021)}`] as any).previous_league_id = '0';
  // Renewed in the season, or in the offseason while Sleeper's NFL state is still on the season before.
  for (const state of [{ season: '2022', week: 1 }, { season: '2021', week: 18 }]) await withHistory(async storePath => {
    source.responses['state/nfl'] = state;
    await publish(storePath, source);
    const seasons = (await readSeasons(storePath))!;
    assert.deepEqual(seasons.map(season => [season.year, season.name, season.previousLeagueId, season.completedWeeks, season.champion?.name ?? null]),
      [['2022', 'Renewed league', league(2021), [], null], ['2021', 'Controlled records history', null, [1, 2], 'M1']]);
    assert.deepEqual((await readManagers({ storePath }))!.map(manager => [manager.name, manager.current]), [['M1', true], ['M2', true], ['M3', true], ['M4', false]]);
    const belt = (await readBelt({ storePath }))!;
    assert.deepEqual(belt.seasons.map(season => season.year), ['2021'], 'the belt runs over the seasons with games');
    assert.deepEqual(belt.reigns.map(reign => [reign.person?.name, reign.from.year]), [['M1', '2021']]);
    assert.equal((await readSeason('2022', { storePath }))?.rows.length, 4);
    assert.equal((await readScheduleSwap({ storePath }))?.year, '2021');
    await everyRead(storePath);
  });
});

test('a season with no playoffs counts every week as regular season and has no champion', async () => {
  const noPlayoffs: Year = { weeks: [[[1, 2, 100, 90], [3, 4, 80, 70]], [[1, 3, 90, 100], [2, 4, 100, 90]], [[1, 4, 100, 90], [2, 3, 90, 100]]] };
  const source = seasonsSource(titled([[[1, 2, 100, 90], [3, 4, 100, 90]], [[1, 2, 100, 90]]], 1, 2), noPlayoffs);
  (source.responses[`league/${league(2022)}`] as any).settings.playoff_week_start = 0;
  // Sleeper has no bracket for such a season, so none is asked for.
  delete source.responses[`league/${league(2022)}/winners_bracket`];
  delete source.responses[`league/${league(2022)}/losers_bracket`];
  await withHistory(async storePath => {
    await publish(storePath, source);
    const season = (await readSeason('2022', { storePath }))!;
    assert.deepEqual([season.completedWeeks, season.regularWeeks, season.champion, season.runnerUp, season.playoffPersonIds, season.bracket], [[1, 2, 3], [1, 2, 3], null, null, [], []]);
    assert.deepEqual(season.rows.map(row => [row.personName, row.record]), [['M3', '3–0'], ['M1', '2–1'], ['M2', '1–2'], ['M4', '0–3']]);
    assert.deepEqual((await readSeasonBracket('2022', { storePath }))!.rounds, []);
    assert.equal((await readManager(person(1), { storePath }))?.facts.championships, 1);
    assert.ok((await readCategory('dominant-season', { storePath, season: '2022' }))!.rows.length, 'its season awards count every week');
    assert.equal((await readCategory('best-without-title', { storePath, season: '2022' }))!.rows.length, 0, 'a season with no champion has no best without one');
    await everyRead(storePath);
  });
});

test('a guillotine league fails as one, whichever linked season is guillotine', async () => {
  const guillotine = (year: number, source = seasonsSource({ weeks: [[[1, 2, 100, 90]]] }, { live: true, weeks: [[[1, 2, 100, 90]]] })) => {
    Object.assign((source.responses[`league/${league(year)}`] as any).settings, { type: 3, playoff_week_start: 0, last_chopped_leg: 1 });
    return source;
  };
  for (const year of [2022, 2021]) await withHistory(async storePath => {
    await assert.rejects(publish(storePath, guillotine(year)), error => error instanceof GuillotineLeague);
    assert.equal(await readSeasons(storePath), null);
  });
});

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

test('games between two No owner rosters rank nothing, and a tie with No owner listed first stays its manager’s record', async () => {
  const source = seasonsSource(
    titled([[[1, 2, 100, 90], [3, 4, 100, 90]], [[1, 2, 100, 90]]], 1, 2),
    // Rosters 2 and 4 have no owner. They play each other once; then roster 2, stored first, ties M3.
    { owners: [1, null, 3, null], weeks: [[[2, 4, 100, 90], [1, 3, 100, 80]], [[2, 3, 100, 100], [4, 1, 70, 60]]] },
    { owners: [1, 2, 3, 5], live: true, weeks: [[[1, 4, 100, 90], [2, 3, 100, 90]]] },
  );
  await withHistory(async storePath => {
    await publish(storePath, source);
    await readPlaceRecords(places, { storePath });
    for (const key of ['points-in-win', 'points-in-loss', 'biggest-blowout']) assert.ok(await readCategory(key, { storePath }), key);
    const closest = (await readCategory('closest-game', { storePath }))!;
    assert.deepEqual([closest.leaders[0].manager, closest.leaders[0].value, closest.leaders[0].opponent], ['M3', 0, 'No owner']);
  });
});
