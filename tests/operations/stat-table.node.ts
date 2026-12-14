import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getViteConfig } from 'astro/config';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createServer } from 'vite';

test('the Players table prints all six tied names and their shared count without a dropdown', async t => {
  // Compile the component in memory, without opening a port or sharing the dev server's cache.
  const config = await getViteConfig({
    cacheDir: 'node_modules/.vite-tests', server: { middlewareMode: true, hmr: false, watch: null },
  }, { configFile: false })({ command: 'build', mode: 'test' });
  const server = await createServer(config);
  t.after(() => server.close());
  const { default: StatTable } = await server.ssrLoadModule('/src/components/StatTable.astro');
  const container = await AstroContainer.create();
  const names = ['Bijan Robinson', 'George Pickens', 'Jalen Hurts', 'Jaylen Waddle', 'Josh Jacobs', 'Travis Kelce'];
  const cells = new Map([['1', { names, figure: '3', sort: 3, each: true }]]);
  const html = await container.renderToString(StatTable, { props: {
    labelledby: 'players', managers: [{ id: '1', name: 'Pat', current: true }], by: ['most-drafted'],
    columns: [{ key: 'most-drafted', label: 'Most-drafted player', unit: 'times', rule: 'Includes keepers.', better: 'higher', cells }],
  } });
  const table = html.match(/<table\b[^]*?<\/table>/)![0];
  assert.doesNotMatch(table, /<details|<select/);
  const cell = table.match(/<td\b[^]*?<\/td>/)![0].replace(/<[^>]*>/g, '');
  assert.ok(cell.includes(names.join(', ')), cell);
  assert.match(cell, /3 each/);
});
