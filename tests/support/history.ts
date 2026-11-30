import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { refresh } from '../../src/history/refresh.ts';

interface ControlledHistorySource {
  seedLeagueId: string;
  responses: Record<string, unknown>;
}

/** Replay controlled responses through the real refresh and durable publication. */
export function publishControlledHistory(storePath: string, source: ControlledHistorySource, now = '2026-11-03T12:00:00Z') {
  return refresh({ storePath, leagueId: source.seedLeagueId, now: new Date(now), provider: {
    async get(path) {
      if (!(path in source.responses)) throw new Error(`Missing controlled response: ${path}`);
      return structuredClone(source.responses[path]);
    },
  } });
}

/** Runs with a store of its own that nothing has been published to, and a fresh copy of the base provider history to publish or change. */
export async function withHistory(run: (storePath: string, source: any) => Promise<void>) {
  const directory = await mkdtemp(join(tmpdir(), 'history-'));
  const source = JSON.parse(await readFile(new URL('../fixtures/provider-history.json', import.meta.url), 'utf8'));
  try { await run(join(directory, 'history.json'), source); } finally { await rm(directory, { recursive: true, force: true }); }
}
