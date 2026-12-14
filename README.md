# Fantasy football history

Enter a Sleeper username, pick a league and see its whole history: champions, records, careers and head-to-head streaks. See [PRODUCT.md](PRODUCT.md).

## Run

Use Node.js 24.

```sh
npm ci
npm run dev
```

Open the printed local URL and enter a Sleeper username. A league imports on its first visit, in about 3 seconds, into `data/leagues/<league id>.json`.

Production runs on Vercel at https://rafters-ff.vercel.app, deployed with `vercel deploy --prod`. Vercel has no persistent disk, so archives there live in a private Vercel Blob store that every instance shares.

`npm test` runs the engine tests against controlled Sleeper fixtures, with no network. `npm run refresh` imports the league in `SLEEPER_LEAGUE_ID` into `MUSEUM_STORE_PATH` from the command line.

## Docs

- [PRODUCT.md](PRODUCT.md): what this is and what's in scope.
- [GLOSSARY.md](GLOSSARY.md): domain vocabulary.
- [docs/metrics.md](docs/metrics.md): record eligibility, ranking and attribution rules.
- [docs/sleeper-formats.md](docs/sleeper-formats.md): what Sleeper provides and how the import reads it.
- [docs/research/2026-11-03-sleeper-coverage.md](docs/research/2026-11-03-sleeper-coverage.md): the November 2026 audit of one league's Sleeper data.
- [ADR 0002](docs/adr/0002-on-demand-league-imports.md): on-demand imports and the per-league archive.
- [ADR 0004](docs/adr/0004-shared-archives-on-vercel-blob.md): archives on Vercel Blob in production.
- [ADR 0006](docs/adr/0006-page-weight-and-cdn-cache.md): sized images, cut fonts and pages held at Vercel's CDN.

Project-authored code and documentation use the [MIT license](LICENSE). Artwork, source data and dependencies keep the rights described in [third-party notices](THIRD_PARTY_NOTICES.md).
