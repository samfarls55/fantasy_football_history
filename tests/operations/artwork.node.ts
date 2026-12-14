import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sized } from '../../src/history/artwork.ts';

test('on Vercel only Sleeper and site images go through the optimizer, and any other host keeps its own URL', () => {
  process.env.VERCEL = '1';
  try {
    assert.equal(sized('https://sleepercdn.com/avatars/abc', 96), '/_vercel/image?url=https%3A%2F%2Fsleepercdn.com%2Favatars%2Fabc&w=96&q=75');
    assert.equal(sized('/assets/plates/bench-portrait.png', 128), '/_vercel/image?url=%2Fassets%2Fplates%2Fbench-portrait.png&w=128&q=75');
    assert.equal(sized('https://i.imgur.com/face.png', 96), 'https://i.imgur.com/face.png');
  } finally {
    delete process.env.VERCEL;
  }
  assert.equal(sized('https://sleepercdn.com/avatars/abc', 96), 'https://sleepercdn.com/avatars/abc');
});
