# Rafters

Fantasy football league history for any Sleeper league: enter a username, pick a league, and see its champions, records, rivalries and managers.

## Agent skills

### Issue tracker

Use GitHub Issues for samfarls55/fantasy_football_history.
Before issue operations, read docs/agents/issue-tracker.md.

### Triage labels

Use the five default triage labels.
Before triage or labeling, read docs/agents/triage-labels.md.

### Domain docs

Use a single-context layout.
Before domain exploration or changes, read docs/agents/domain.md.

## Start here

Read PRODUCT.md first, and DESIGN.md before changing anything a visitor sees, then ADR 0002 for how imports work and ADR 0004 for where archives live. `src/history/` is the engine; `src/pages/` is the site.

## Commands

- `npm run dev` serves the site locally; league pages import on first visit.
- `npm run refresh` imports `SLEEPER_LEAGUE_ID` into `MUSEUM_STORE_PATH` from the command line.
- `npm test` runs the engine tests against controlled provider fixtures, with no network.
- `npm run fonts` rewrites the cut fonts in `src/fonts/`; see ADR 0006 for when.

## Development scratch

Put disposable agent scripts, notes, screenshots, and output in `.scratch/`.
