import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publishControlledHistory as publish, withHistory } from '../support/history.ts';
import { draftOf, draftsSource } from '../fixtures/drafts-source.ts';
import { compareHref, defaultGroup, groups, retiredGroups } from '../../src/league-page.ts';
import { places } from '../../src/history/places.ts';
import { readPlaceRecords, readRecordCounts } from '../../src/history/records.ts';

const placesOf = (key: string) => groups.find(group => group.key === key)!.places;
// A drafted season with scored starters, so it has luck, lineup, player and draft records.
const drafted = () => draftsSource([{ year: '2020', champion: 1, drafts: [draftOf({ id: '20', traded: { 33: 4 } })], lineups: [
  { 1: { 31: 10.5 }, 2: { 42: 25, 12: 30 }, 3: { 13: 5 }, 4: { 33: 40, 24: 90 } },
  { 1: { 31: 20.25, 13: 50 }, 3: { 42: 60 }, 4: { 14: 3 } },
  { 1: { 31: 100 } },
] }]);

test('the record book and the comparison share five groups that hold every place but the belt’s', () => {
  assert.deepEqual(groups.map(group => [group.key, group.places]), [
    ['legacy', ['legacy']], ['games', ['games']], ['excuses', ['luck', 'lineups']], ['players', ['players', 'draft']], ['moves', ['moves']],
  ]);
  for (const place of places.filter(place => place !== 'rivalries')) assert.equal(groups.filter(group => (group.places as readonly string[]).includes(place)).length, 1, place);
});

test('the comparison opens on Legacy by name, so only its link leaves ?compare= off whatever the groups’ order', () => {
  const page = { params: { id: '1' }, url: new URL('http://localhost/leagues/1/managers') };
  assert.equal(defaultGroup.key, 'legacy');
  assert.equal(compareHref(page, 'legacy'), '/leagues/1/managers#compare');
  for (const { key } of groups.filter(group => group !== defaultGroup)) assert.equal(compareHref(page, key), `/leagues/1/managers?compare=${key}#compare`);
});

test('every retired group key opens the group that took it', () => {
  assert.deepEqual(retiredGroups, { luck: 'excuses', lineups: 'excuses', draft: 'players' });
  for (const [key, group] of Object.entries(retiredGroups)) {
    assert.ok(groups.some(entry => entry.key === group), key);
    assert.ok(groups.find(entry => entry.key === group)!.places.some(place => place === key), `${key} is one of ${group}’s places`);
  }
});

test('a merged group’s record book section holds each of its places’ cards in registry order', async () => {
  await withHistory(async storePath => {
    await publish(storePath, drafted());
    const keys = async (key: string) => (await readPlaceRecords(placesOf(key), { storePath }))!.map(view => view.category.key);
    assert.deepEqual(await keys('excuses'), ['luckiest-season', 'unluckiest-season', 'points-in-win', 'points-in-loss', 'lowest-starter']);
    assert.deepEqual(await keys('players'), ['player-contributions', 'one-man-army', 'journeyman', 'best-steal', 'worst-bust', 'titles-by-slot']);
  });
});

test('a merged group’s record count is the sum of its places’ counts', async () => {
  await withHistory(async storePath => {
    await publish(storePath, drafted());
    const counts = async (places: Parameters<typeof readRecordCounts>[0]) => (await readRecordCounts(places, { storePath }))!;
    assert.deepEqual((await counts(placesOf('players'))).map(row => [row.name, row.fame, row.shame]),
      [['Record manager 01', 0, 1], ['Record manager 02', 0, 0], ['Record manager 03', 0, 0], ['Record manager 04', 3, 0]]);
    for (const key of ['excuses', 'players']) {
      const [first, second] = await Promise.all(placesOf(key).map(place => counts([place])));
      assert.deepEqual(await counts(placesOf(key)), first.map((row, index) => ({ ...row, fame: row.fame + second[index].fame, shame: row.shame + second[index].shame })), key);
    }
  });
});
