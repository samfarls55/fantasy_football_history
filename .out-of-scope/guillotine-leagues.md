# Guillotine leagues

A guillotine league cuts its lowest-scoring team every week, and the cut team's players go to waivers. Sleeper marks one with `settings.type` 3; it has `playoff_week_start` 0, no bracket, and a weekly `matchup_id` of its own for every roster.

## Why it's out of scope

Rafters keeps head-to-head history: records, rivalries, the belt and careers all come from one team beating another. A guillotine league has no head-to-head games, so none of that exists for it, and its own history (who was cut, and when) is a different product.

Such a league fails to import as a guillotine league. The visitor sees that Rafters doesn't cover guillotine leagues, with no Try again link, since trying again can't help.

## Prior requests

- [#59](https://github.com/samfarls55/fantasy_football_history/issues/59): pre-import checks found all 14 sampled public guillotine leagues refused. The maintainer approved turning them away with their own message rather than importing them.
