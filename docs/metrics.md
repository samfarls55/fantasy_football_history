# Record and contribution rules

Status: Implementation contract derived from the approved walkthrough and spec 21. Keep calculations here; public views use concise contextual definitions without a methodology or source-data screen.

## Identity and source boundary

A person, provider account, franchise, season roster, contest and player are different identities. Resolve a roster within its league season. Careers follow people, franchise totals follow continuity across owners, and every season result retains the person who earned it.

Woody14 to Timh17 at roster 7 in 2020 and alecswartout to sebastian12 at roster 10 in 2021 are confirmed changes between different people. Preserve both careers. Today's display name or avatar is not proof of a past team name. Timeline events use supported names and dates, with year precision when that is all the source establishes.

A roster nobody owned that season (no `owner_id`) is **No owner**, with a null person ID ([ADR 0005](adr/0005-leagues-the-import-refused.md)). Its games are real: every win, loss, tie, score and margin against it stays in its opponent's results, and a record a manager holds against it names No owner as the opponent. It is no person. It has no manager page, career, comparison row, head-to-head row or column, schedule-swap row, badge, title, qualification, move or start, and it never holds or places in a record or manager stat. Record ranking and manager-stat ranking leave out what it would hold, and ownership spells skip its rosters. A title it wins leaves the season with no champion, and beating the belt holder leaves the belt vacant.

Keep provider identifiers as strings. Validate untrusted source responses once at the importing boundary, then pass typed data inward. Preserve source values and provenance sufficient to reproduce a result. Do not revalidate internally guaranteed shapes at every call.

The authoritative team score is the official source result, including a commissioner override when present. Retain the source total and override separately. Player points remain their recorded points; do not allocate a team override to players.

## Eligible results and game scopes

Only completed results enter finalized records. A missing response, a scheduled game and a true final zero are distinct. A numeric score alone does not prove completion.

| Scope | Included results |
| --- | --- |
| regular | Completed regular-season games, the default |
| playoffs | Championship-path playoff contests |
| combined | Regular season plus championship-path playoffs |
| consolation | Explicit consolation results only |
| placement | Explicit placement results only |

Do not infer championship-path membership from a week number alone. Preserve the season's actual bracket and format. A bye has no win or player start. Count each resolved multiweek playoff contest once for W-L-T; only the championship contest can award a title. A playoff appearance counts the qualifying season once, including a qualifying bye. Weekly legs remain available for player starts and individual weekly team-score records; label the week when linking such a performance.

[Sleeper format evidence](sleeper-formats.md) records supported round-type semantics, bracket/weekly identity pairing, raw lower-bracket advancement and coverage gates. Shared `completedContests` filters explicit completion for W-L-T; weekly points and starts use completed `performances`, including the available legs of an unfinished multiweek contest.

Career points sum eligible official scored team performances. Points against sum the opponent's official score in each of those same contest weeks; a bye adds none. Win percentage uses decided contests, with half credit for tied contests. These units differ for a multiweek contest, so do not derive game count from the count of player-point rows.

Completed current-season games count in career/game/player totals. Completed-season awards wait for the season to finish. Champion and runner-up remain unknown until the title contest resolves. The visitor sees historical content, without an ongoing/update-status badge.

## Ranking and tie policy

Use exact source precision, or an exact decimal representation, for calculations and comparisons. Round only for display. Preserve extra decimals needed to distinguish results such as a 0.12-point margin. Category percentages start at one display decimal and increase precision consistently within the ranks included when distinct values there would otherwise share a label.

Use competition ranks, 1, 2, 2, 4. Equal metric values share their rank. Initial category pages include all entries whose rank is at most 10, including all cutoff ties. Show more extends the rank boundary and never splits an equal-value group. A stable identity/date order may arrange tied rows, but it must not award one a better rank. Large shared-leader summaries use a bounded preview, full result count and a way to all tied results: a card, cell or badge shows five and opens the rest. Summary compaction never removes qualifying ranking rows.

Career categories have one aggregate result per person. Season, game, bench and move categories rank individual qualifying performances. A person may appear repeatedly. A player-career contribution category ranks the player/person pair.

Rates require at least one eligible game. Show games or W-L-T next to a rate. A zero-game rate is unknown, not 0%. Charms and curses have the one authorized minimum; no other minimum-game rule is.

## Category catalog

Use these plain names in the four approved Records groups. Legacy exhibit names are historical aliases only, not additional navigation.

| Key | Group and public name | Ranking unit and order | Filters | Primary history destination |
| --- | --- | --- | --- | --- |
| championships | Careers: Most championships | Person's resolved titles, descending | Season or all seasons; no game-scope selector | Career profile, with championship seasons accessible |
| wins | Careers: Most wins | Person's contest wins, descending | Season/all; game scope | Career profile with selected scope |
| win-percentage | Careers: Highest win percentage | Person's win percentage, descending | Season/all; game scope | Career profile with selected scope |
| career-points | Careers: Most career points | Person's official points, descending | Season/all; game scope | Career profile with selected scope |
| winning-streak | Careers: Longest winning streak | Person's consecutive wins, descending | Season/all; game scope | Profile or season history retaining streak interval |
| losing-streak | Careers: Longest losing streak | Person's consecutive losses, descending | Season/all; game scope | Profile or season history retaining streak interval |
| best-without-title | Seasons: Best season without a title | Completed nonchampion team-season dominance, descending | Completed season/all; regular only | Manager-season history |
| luckiest-season | Seasons: Luckiest season | Actual wins minus expected wins, descending | Completed season/all; regular only | Manager-season history |
| unluckiest-season | Seasons: Unluckiest season | Expected wins minus actual wins, descending | Completed season/all; regular only | Manager-season history |
| dominant-season | Seasons: Most dominant season | Completed team-season dominance, descending | Completed season/all; regular only | Manager-season history |
| highest-score | Matchups: Highest score | Official weekly team performance, descending | Season/all; game scope | Matchup, selected week/team |
| lowest-score | Matchups: Lowest score | Official weekly team performance, ascending | Season/all; game scope | Matchup, selected week/team |
| belt-run | Matchups: Longest belt run | Defenses in one reign, descending | Season the reign began/all; no game-scope selector | Career profile |
| bridesmaid | Careers: Most finals lost without a title | Person's lost title contests, descending, among people with no title | Season/all; no game-scope selector | Career profile |
| closest-game | Matchups: Closest game | Absolute final contest margin, ascending | Season/all; game scope | Matchup |
| biggest-blowout | Matchups: Biggest blowout | Absolute final contest margin, descending | Season/all; game scope | Matchup |
| points-in-win | Matchups: Fewest points in a win | Winner's official score in one decided contest, ascending | Season/all; regular only | Matchup, selected week/team |
| points-in-loss | Matchups: Most points in a loss | Loser's official score in one decided contest, descending | Season/all; regular only | Matchup, selected week/team |
| worst-managed-week | Matchups: Worst-managed week | Best-lineup gap of one known lineup, descending | Season/all; regular only | Matchup, selected week/team |
| benched-player | Players: Best benched player | Recorded player/team/week bench score, descending | Season/all; game scope | Matchup with selected bench row |
| lowest-starter | Players: Lowest starter score | Recorded player/team/week starting score, ascending | Season/all; game scope | Matchup with selected starter row |
| productive-pickup | Players: Best pickup | One completed waiver/free-agent acquisition spell's subsequent starting points, descending | Season/all; game scope | Scoped player contributions with spell/year retained |
| productive-drop | Players: Worst drop | One completed drop's later starting points for other people in that season, descending | Season/all; game scope | Dropping person's season Players view, selected drop event and receiving-person history |
| cant-quit-you | Players: Most pickups of one player | One person's completed pickups of one player, at least two, descending | Season/all; no game-scope selector | Person-scoped player history |
| player-contributions | Players: Top scorer for one manager | Player/person starting points, descending | Season/all; game scope | Person-scoped player history |

Championship totals are title outcomes, not regular-season game statistics. Completed-season filters omit unfinished years from those award candidates. Underlying season pages can still show partial comparisons from completed eligible weeks.

Most wins, losses, ties, points and rates are also available as compact profile facts. Nemesis is contextual to a selected manager's Rivalries view; the approved Records index does not require an extra global nemesis category.

## Basic records

Win percentage = 100 × (wins + 0.5 × ties) / (wins + losses + ties). Preserve ties in records. Display a tie segment when nonzero.

A scoring high/low uses the official team total, not a player sum. A true completed zero qualifies for the low record; an unplayed or missing result never does.

Closest-game margin = absolute difference between final official contest scores. A tied game has margin zero. Biggest blowout uses the same measure descending. A contest appears once, with both people identified; a tie belongs to both. A weekly score names the opponent too, and stays its own team's record. The close-game line under Luck is authorized; do not invent blowout thresholds.

A winning or losing streak follows eligible completed contests in historical order. A tie ends either streak. Career streaks can continue between seasons within the selected scope. Season-specific streaks stop at the boundary. An excluded game is outside that selected scope, not a phantom win or loss. Byes do not extend a streak.

Playoff appearances count a qualifying championship-path season once, including a qualifying bye. A championship comes only from the resolved championship contest. Preserve the official runner-up and bracket path, with no duplicate title or win per leg.

## Season dominance and schedule

For eligible regular-season team-weeks, team PPG = official team points / played team-weeks. League PPG = sum of official team points / eligible team-weeks across that season. Dominance = 100 × (team PPG / league PPG - 1). Use the same eligible completed weeks and official scoring rules. Do not divide raw season totals across eras with different lengths.

An undefined league denominator gives no dominance result. A missing team-week is not a zero. A completed-season ranking requires its necessary coverage to be established.

For a team in a completed week with n eligible scoring teams, expected wins for that week = (number of other teams outscored + 0.5 × number tied) / (n - 1). Require at least two eligible teams and complete required weekly scoring coverage. Sum weekly fractions. Actual wins over the same weeks = wins + 0.5 × ties.

Unluckiest season ranks expected wins minus actual wins, with the largest positive difference first. The season table's Wins vs expected shows actual wins minus expected wins. These have opposite signs intentionally. Example: expected 8.5, actual 6 gives an unluckiest-season value of 2.5 and a season-table value of -2.5. Luckiest season ranks actual wins minus expected wins, the same sign as the season table, largest first.

The Excuses comparison's chart adds up each person's actual and expected wins over their completed seasons, using only seasons with full regular-season coverage, and draws actual minus expected. These are the same season comparisons the two season awards rank. A season still being played adds nothing. `src/history/career-luck.ts` sums them as exact rationals and converts only for display.

Best season without a title uses dominance among completed nonchampionship team-seasons. Most dominant season uses the same dominance calculation across all completed candidates. Neither ranks a current unfinished season as a full-season award.

`src/history/season-comparisons.ts` is the shared calculation source for these three categories and the standings comparisons. Keep official totals and weekly fractions as reduced `Exact` rationals through the season sum and rank comparison; convert and round only for display. Nine weeks with one of nine opponents outscored contribute nine fractions of 1/9, exactly one expected win, not a sum of decimal approximations. A tied all-play score contributes exactly one half before the weekly denominator.

Comparisons use played regular-season team-weeks; source-confirmed unpaired byes supply no team score or actual win. The league scoring denominator includes every eligible team-week across the season, giving all teams the same league PPG even when their played weeks differ. Expected wins still compares each team with the eligible scores in its own played weeks. No played weeks, fewer than two eligible weekly scoring teams, or a zero league scoring denominator leave the relevant comparison unknown. Zero league points invalidate dominance while completed all-zero games still have genuine tied results and all-play expectation. Required score/roster coverage is validated by refresh. A source-declared completed season missing scheduled regular weeks rejects publication and retains the previous archive. An unresolved title outcome leaves Best season without a title ineligible, rather than treating every team as a nonchampion; the other two awards can use their established complete regular scoring coverage.

Season award history uses the completed season's latest completed week and its supported year, including supported postseason completion, with no invented calendar date. The award's recognition period is separate from its regular-only calculation inputs. Public season awards identify the measured season and eligible-week sample, rather than presenting the recognition week as the accomplishment. Category links open the manager-season history. Standings comparisons display at one decimal; category percentages follow the ranking precision rule above. Standings expose `sort=scoring` and `sort=wins-expected`, descending with unknown values last, while retaining official standings as the default. Displayed Wins vs expected is actual minus expected, the exact negative of the Unluckiest season measure. Explain both directions where those values appear, along with scoring versus the season's league average and expected wins from weekly all-play results.

## Manager stats

A manager stat gives each person one value. `src/history/manager-stats.ts` registers them. An entry owns its key, place, plain label, unit, one-line rule, display precision, better end and calculation, and `readManagerStats` returns every known value with its sample and rank. Tables and manager pages show what it returns and calculate nothing.

Former managers are ranked with current ones, and marked. Ranks are competition ranks from the better end, and say which end that is: "3rd highest", "Tied 2nd lowest". Last place, tied or not, reads from the other end: "Tied lowest". A value ranks exactly, except one that needs square roots or exponents, which ranks as displayed. A person whose value is unknown has no rank. A stat is left out when nobody has a value, when every value is zero or when a coverage issue blocks its key. A zero beside someone else's value is a value.

A stat whose value is a name carries a number and unit, and ties list every name, with the unit then said of each. A win–loss record ranks by its rate, except the career record, which ranks by wins because Win % stands beside it.

## Week by week

These use completed regular-season games and official scores, overrides included, and follow the person who held the roster. An unpaired bye supplies no score, and a true zero is a score. The most of each ranks first, except that the fewest bottom scores do. `src/history/weekly.ts` calculates them.

- **Top and bottom scores of the week:** every team tied for the week's best or worst score gets one. The sample is the person's scored weeks.
- **Big-score games**, labelled with the league's line as "150+ points": games with a score at or above the league's line, which is its 80th-percentile score rounded to the nearest 10, half up. The percentile is the lowest score that at least 80% of the league's scores equal or fall below, over the whole archive, so the line can move with each import. The label names it. The sample is the person's scored weeks. Sam authorized this threshold in spec 37; the reference league's line is 147.74, rounded to 150.
- **Boom or bust:** population standard deviation of the person's scores, each divided by that week's league average. It needs a square root, so it ranks by its displayed one-decimal percentage. A week whose average isn't above zero is left out. One score has no spread, so fewer than two weeks leave it unknown.
- **Early win %, Late win %:** win percentage in weeks 1 to 5, and from week 9 to the end of the regular season, a tie counting half. The sample is the record. No game in those weeks leaves the rate unknown.

## Luck

These use completed regular-season games and official scores, overrides included, and follow the person who held the roster. The strongest claim to luck, good or bad, ranks first.

- **Losses with 2nd-best score.** A loss with the week's competition rank 2 from the top. **Wins with 2nd-worst score.** A win with competition rank 2 from the bottom. Teams tied for the place all count. A tied contest is neither. A week with fewer than four scored teams doesn't count. The sample is the person's counted weeks.
- **Close games:** the win–loss record in contests with an exact margin above 0 and under 5 points. Sam authorized this threshold in spec 37. Ranked by the share won; no such game leaves it unknown.
- **Opponents’ season highs:** completed seasons, counting each contest where the opponent had their highest score of that regular season. A tied high counts each time.
- **Most points in a loss, fewest points in a win:** the loser's and winner's official score in a decided contest. A tie is neither.

## Lineups

Sam authorized these counterfactual lineup claims in spec 37. `src/history/lineups.ts` owns them. They cover completed regular-season weeks and follow the person who held the roster. A best-ball season (`best_ball` 1 in its settings) is left out of every measure here and of Best benched player, because Sleeper sets those lineups and no manager chose them.

The best lineup is the highest total of recorded player points from that week's roster that legally fills the season's starting slots, as many of them as the roster can fill. Bench, IR and taxi slots are not starting slots, but Sleeper's weekly roster doesn't say who held one, so every rostered player is available. A player fits a slot through their current player-list position, or by having started in that slot type anywhere in this league's history, in any game scope. Every rule line says positions are current ones. It is a best assignment, because flex slots overlap: players enter best first, and those already in move to make room. Player points don't depend on the slot, so this finds the highest total.

What the manager started is the floor, so filling a slot they left empty never lowers it. The gap is the best lineup less the starters' points. Both are player points, so a commissioner override never changes the gap.

A week is left out, never zero, when the season has an unrecognized starting slot, a starter has no slot, any rostered player's score is unknown, or no roster was recorded. Recognized slots are QB, RB, WR, TE, K, DEF, FLEX (RB, WR, TE), WRRB_FLEX (RB, WR), REC_FLEX (WR, TE), SUPER_FLEX (QB, RB, WR, TE), DL, LB, DB and IDP_FLEX. A fullback counts as an RB, and specific defensive positions count as their DL, LB or DB group.

- **Lineup efficiency:** 100 × starters' points / best-lineup points, summed over the person's counted weeks. A best total that isn't above zero leaves it unknown.
- **Winnable losses:** lost contests whose official score plus the gap is above the opponent's official score. The sample is the count of the person's losses in counted weeks.
- **Perfect lineups:** counted weeks with no gap. **Worst-managed week:** the largest gap above zero.
- **Starters who scored 0:** starts with a recorded score of exactly 0. **Lowest starter score:** the lowest recorded score of one start. An empty slot or unknown score is neither, and neither needs a known best lineup.

The share and the perfect lineups rank from the most, and the two mistakes, winnable losses and starters who scored 0, from the fewest.

The archive's best lineups are solved once per archive object and kept beside it.

## Schedule swap

A manager's record with the schedule of another manager compares the first one's official score, each regular-season week, with the score of the second one's opponent that week. When that opponent is the first manager, use the second one's score instead. The diagonal is the actual record. Equal scores are a tie. A week in which either manager had an unpaired bye holds no game, and a pair with no such week has no record, not 0–0.

One completed season shows at a time, the newest unless the `season` URL parameter names another completed season. Rows and columns share the regular-season standings order and hold the people who earned that season's results. A record is better when its win percentage, a tie counting half, is above the actual one. `src/history/schedule-swap.ts` owns the calculation and the seasons that have one; `src/components/RecordGrid.astro` draws it.

## Careers

The Careers comparison on Managers (`src/history/careers.ts`) has one row per person, former managers included and marked. Current managers lead, by titles and then win percentage. Games are completed regular-season ones, the current season's included.

- **Titles, finals lost:** champions and runners-up of resolved title contests. **Playoffs:** seasons they qualified. An unresolved title counts for nobody, so a league with no resolved title has neither column.
- **PPG, PPG against:** career points and points against, divided by games played. No games leaves them unknown. Fewer points against ranks first.
- **Power rating:** Elo, in rating points. Everyone starts at 1500 and each contest moves the two people's ratings by 24 × (result − expected result), where a win is 1, a tie 0.5, and expected = 1 / (1 + 10^((opponent's rating − own rating) / 400)). Seasons and weeks run in order, every contest of a week uses the ratings from before that week, and ratings carry from season to season with the person. A new person on an old roster starts at 1500. It shows whole numbers and ranks by the number shown.
- **Biggest swing:** the largest absolute difference between a person's final finishes in two consecutive completed seasons, whichever roster they held. A season away, an unfinished season or an unknown finish makes no pair, and no pair leaves it unknown. The seasons it happened in are its sample, as "1st to 10th in 2020"; of equal changes the latest shows, with how many more there were.

Most finals lost without a title ranks people who lost at least one final and hold no resolved title in any season. Most dominant season is left out of the record book when every team-season that leads it also leads Best season without a title, the Legacy record after Most finals lost without a title. A manager's page leaves it out the same way, when each of their team-seasons that leads it also leads Best season without a title.

## Rivalries and nemesis

Each selected pair uses completed contests in the selected season/game scope. Show W-L-T, meetings, average official margin from the first person's perspective, and the current streak. Changing the pair order reverses score-margin signs and W/L perspective.

Before a pair is selected, suggest up to three pairs ordered by completed meetings in the selected season/game scope, descending. Break equal counts by manager names and stable IDs. Each pair appears once and links to the same comparison calculation used by custom selection. No eligible meetings produces an empty state, not an invented rivalry.

Average margin = sum of first person's final scores minus opponent's final scores, divided by meetings. A tie contributes zero margin and ends a winning/losing streak. Zero meetings has no average or streak.

A person's nemesis is the opponent with the largest losses-minus-wins value from that person's perspective. Require a positive value. Ties share the result. Include the underlying record/meetings and link to the selected rivalry. If no opponent has a winning record against the person, assign no nemesis.

## Head to head

Every current manager's all-time record against every other, regular season and championship playoffs together, from the rivalry calculation above. A pair who never met has no record, not 0–0, and the grid waits until one pair has met. A record is better when its wins exceed its losses. Rows and columns share name order, and each record leads to that pair's meetings on the row's manager page. `readHeadToHead` in `src/history/rivalries.ts` owns it.

Current rivalry streaks (`readRivalryStreaks`) use the same games: the current run of each pair of current managers when it is three straight wins or more. The five longest show, and every one tied with the fifth.

## Manager pages

Each current and former person has one page, holding only results they earned. Finishes list their completed seasons with the season's team count; a finish the bracket doesn't establish stays unknown. Their record against everyone, and the list of meetings, use the combined scope and mark championship-playoff contests.

A person holds a record category when they share its first rank in the default selection, all seasons and regular scope. A tied closest game belongs to both managers. A descending category led by zero is held by nobody, so the record book leaves the card out, and a blocked category has no holder. `readRecordsHeld` in `src/history/records.ts` reads every registered category, fame before shame, less one whose `unless` category already leads with the same result, so a category's name, unit, precision, one-line rule and shame flag live in the registry. Each card puts the person's own row first.

The record book opens on how many of its records each person holds, fame and shame apart, by the same rule. `readRecordCounts` counts only the places it is given, so the career categories without a place and the belt's record, which lives on Rivalries, stay out of the book's count. Every current manager has a row, zero included; a former manager has one once they hold a record.

`src/history/manager-names.ts` resolves a name from a link in any letter case, or offers the nearest one: a name it starts (three letters or more), or one within one edit per four letters, at least one.

## Badges

Each current manager has at most one badge. The roster shows the badge beside their name. Their page shows the stat that earned it. `src/history/badges.ts` lists the badges in order, each one manager stat and the end of it that earns the badge: Juggernaut (`top-scores`), Tinkerer (`pickups`), Bridesmaid (`finals-lost`), Night Owl (`late-night`), Wild Card (`boom-or-bust`, highest), Metronome (`boom-or-bust`, lowest), Own Worst Enemy (`losses-better-lineup`), Heartbroken (close-game losses), Cellar Dweller (`bottom-scores`), Rollercoaster (`one-year-change`), Ride or Die (`most-started`), Denied (`failed-claims`), Dealmaker (`trades`), Robbed (`robbed`), Bandit (`got-away`) and Closer (`late-wins`). All but Metronome go to the highest.

A pair is a badge and a current manager whose value is above zero. Its rank is that manager's competition rank among current managers from the badge's end, so a zero still holds its place in the ranking and former managers hold none. Pairs go out lowest rank first, then in list order, then by person ID, each one only if its badge and manager are both free. A stat that is left out, or a manager without a value, makes no pair. Managers left over have no badge.

Close-game losses (Close losses) are the losses in the `close-games` records, from the same contests, with the person's close games as the sample. That column ranks by the share won, so `closeLosses` in `src/history/luck.ts` ranks the count for the badge alone. It shares the column's key, coverage blocks and link, and is neither a column nor a rank of its own. The Robbed badge shows "Losses with 2nd-best score". Wild Card and Metronome, the two ends of Boom or bust, both show "Weekly swing".

## The belt

The belt starts with the first resolved champion in the archive, at that title contest, and moves in contests from the following season. It follows completed regular-season and championship-playoff contests in order of the week each resolves, so a multiweek contest counts once, when it resolves. The holder loses it to whoever beats them, and a tie keeps it. A defense is a decided or tied contest the holder did not lose.

A season in the archive whose teams don't include the holder passes the belt as it opens, with no contest played: to the latest champion who has a team in it, or to nobody. A vacant belt goes to the next resolved champion, and a champion's return doesn't claim it. A vacancy is not a reign and holds no record. A league with no resolved title has no belt.

`src/history/belt.ts` supplies the reigns to Rafters, Rivalries, manager pages and `belt-run`, which ranks individual reigns with at least one defense, the current one included. The card says when the belt was taken, and the season filter selects the reigns that began then. A passed belt's start is the season alone.

## Player contributions and bench records

A contribution is a player appearing in the actual starting lineup with a usable recorded player score for that week. Sum only those scores, within the selected person or franchise scope and game scope. Starts count actual starts. Team overrides do not change player totals without player-level source support.

A person scope stops when that person's ownership stops. A franchise scope includes successive owners while retaining attribution. Season totals and linked contributing games must sum consistently.

A bench performance is a player present on the weekly roster and absent from its actual starters, with a usable recorded score. The bench record does not assert that a replacement was legal, avoidable, or would have won the game. Only the measures under Lineups make a counterfactual substitution claim.

`src/history/bench.ts` ranks individual completed weekly player/team performances with the shared `Exact` comparison and category registry. Repeated people and players remain separate results; ties retain all cutoff places. Links select the actual contest, weekly leg, roster and bench player. Scoped player history still includes actual starts only. No supported historical player portrait is supplied, so these player identities use the shared initials frame rather than a manager avatar.

Missing bench points remain `null` with an internal `player-points` coverage issue blocking `benched-player`. Category reads honor that block for all seasons or the affected selected season, suppressing both rankings and leading holders; a genuine empty selection remains distinct. The block conservatively applies to every game scope within that season. An initial archive can retain unknown lineup rows while the affected record claim stays unavailable. Once a complete bench publication exists, a later missing score rejects the candidate before publication with endpoint/roster/player diagnostics and retains the previous complete history. Numeric zero remains eligible, and empty slots and byes create no bench record.

Current position metadata is not proof of historical lineup eligibility; Lineups uses it and says so. A current team avatar is not an NFL player's photo. All four Players category leaders and rows use player initials when no supported player portrait exists, including pickup and contribution rankings.

## Charms, journeymen and armies

These use completed regular-season weeks and recorded starts. An actual zero is a start; an empty slot isn't. `src/history/player-records.ts` calculates them all.

- **Best and worst record as a starter** (`lucky-charms`, `curses`): the win percentage of the decided contests in which the player started, for any manager. A tied contest is neither a result nor a start here. Sam authorized a minimum in spec 37: 5 such starts times the number of seasons in the archive, 40 in the reference league. Among the players who reach it, a charm has fewer than three players with a better rate and more with a worse one; a curse is the reverse. So the three best and three worst show, or fewer when fewer qualify. Ties stand together, a player level with the middle is neither, and nobody is both.
- **Biggest scoring share** (`one-man-army`): one start's points as a share of the official team score, overrides included. A team score of zero or below has no shares.
- **Most managers for one player** (`journeyman`): distinct people who had the player, starting or benched, in a completed week. Team defenses are excluded, and so is a player only one person has had.
- **Most-started player, Top scorer against** (`most-started`, `scored-most-against`): for each person, the player they started most, and the player whose starts against them add up to the most points. Every tied answer shows. The sample is the person's own weeks.

A player holds a charm, curse or journeyman record rather than a person, so it has no holder on a manager page and no place in Recent top-ten results.

## Acquisition and drop attribution

Use only source-confirmed completed events. A completed arrival starts an ownership spell; a drop, outgoing trade, commissioner ownership change or end of season ends that spell. Only waiver/free-agent arrivals become pickup candidates. A reacquisition is a separate spell. Draft and trade inputs help resolve ownership, but they are not automatically productive-pickup candidates.

**Approved policy revision, November 3, 2026:** Sam instructed both move measures to count only starts in later weeks, excluding the move week. This supersedes the original exact same-week attribution requirement; it does not establish missing kickoff or lineup-lock timestamps.

Productive pickup = actual starting points for the acquiring person in the same season and selected game scope, with `acquisitionWeek < startWeek < departureWeek`. Without a departure, credit later completed weeks through season end. Both acquisition and departure move weeks are excluded. A reacquisition is a new candidate, even for the same player/person/year. Draft/trade/commissioner arrivals resolve ownership but are not waiver/free-agent pickup candidates; outgoing trade and commissioner changes end an existing spell.

Productive drop = actual starting points for other league people in weeks strictly after the drop week, in the same season and selected game scope. Exclude points for the dropping person, including their later reacquisition. Completed nontrade source drops are candidates; trades remain ownership departures without becoming drop candidates. Another drop/reacquisition retains its own event identity.

A drop detail retains the dropping person/year at the top and lists actual receiving-person contributions with game links. It can link to each receiving person's scoped player history. Do not put those later points into the dropping person's career contribution total.

Rank observed contributions, with no invented significance cutoff. Keep zero-start acquisitions and drops as zero-value history with no invented contribution period. Neutral public headings describe starting points rather than claiming every move was productive. Contextual Players lists show the top ten ranked places plus ties and link to the ranked category. Pickup detail retains the acquisition spell/year in its URL, visible context, totals and games. Its whole-manager-history link explicitly leaves that spell scope. Do not add an exhaustive transaction feed, a draft-value formula, or any trade comparison beyond the lopsided-trade rule below.

Order completed ownership events by source week and recorded `status_updated` chronology within that week. Validate missing or tied same-player/week recorded timestamps at import rather than inventing a tie-break. This order resolves recorded ownership changes only. Weekly snapshots establish initial observed ownership; they never create a synthetic pickup. Draft picks identify the receiving roster using `roster_id`, independently of `picked_by` or original draft-pick ownership. Completed events of unfamiliar types preserve their ownership assets. Failed, pending and unknown-status events never change a spell.

The original exact-timing audit remains historical evidence in [the coverage audit](research/2026-11-03-sleeper-coverage.md). Timestamp-shaped transaction fields do not prove event-before-NFL-start order. The revised full-week policy does not need that unsupported precision and credits no excluded move week.

Keeper flags remain nullable where unknown. Preserve source picks and transaction assets internally so ownership can be reproduced. Unsuccessful or unknown-status events never become completed moves.

## Draft results

Best late-round pick, Worst first-round pick and Titles by draft slot read one draft per completed season: its largest finished snake or linear draft, by picks, whose rounds cover every lineup and bench spot in that draft's own `slots_*` settings. The season's later roster positions don't decide this, because a league can add spots after drafting. An auction has no comparable rounds. A rookie draft (`player_type` 1, or fewer rounds than spots) covers part of a roster. A season without such a draft supplies no result, and a league without one shows no card.

A steal is a pick from the second half of the rounds (round × 2 > rounds, so the middle of an odd number of rounds counts), ranked by most points. A bust is a pick from round 1, ranked by fewest. Both sum the player's actual regular-season starting points that season for the drafter, the person whose roster made the pick (`roster_id`), whoever's slot it came from. Starts for another manager after a trade or drop don't count, and no starts is a real zero. A pick flagged as a keeper is excluded. An unknown flag excludes nothing. These rank recorded starting points and never a draft value formula.

Titles by draft slot counts the resolved champions who drafted from each slot, with competition ranks and every slot shown, including those with none. The champion's slot is the draft order's slot for their account. A champion the order doesn't name took the roster over, and has the slot most of that roster's picks came from. A traded pick never moves a manager's slot. A slot holds this record rather than a person, so it has no holder on a manager page and no place in Recent top-ten results.

The import checks the draft and pick fields these read. A draft without usable settings, or with a pick missing its round, number or slot, is not measured, and its league still imports. `src/history/drafts.ts` selects the draft and calculates all three. Pick results are dated by their season's completion.

## Scouting reports

Most-drafted player, Most-drafted team, Most-drafted college and Average player age count every pick of every finished draft: snake, linear, auction or rookie, the current season's included, and a season's second draft as well. A keeper is a pick like any other. A pick belongs to the person whose roster made it that season (`roster_id`), so a replaced manager keeps their own. An unfinished draft counts for nobody.

- **Team** is the NFL team recorded with the pick at the draft, and a pick recorded without one is left out. Team defenses count.
- **College** and **age** come from the player list and leave out team defenses and unknown values. The import reads "No College", "None" and "null" in any letter case as an unknown college; other spellings stay as listed.
- **Age** is the days from the birth date to the date the draft started in America/New_York, over 365.25. A draft without a start time supplies no age. The average covers the picks with a known age, and the youngest average ranks first.
- A named answer needs at least two picks, since answers picked once each are no tendency and would list a young league's whole roster. Ties list every answer. None of the four carries a sample.

`src/history/drafts.ts` calculates all four. In a league whose drafts supply no draft result, they alone give it a Players comparison.

## The ex and lopsided trades

Spec 37 authorizes both measures. Both use recorded starting points in weeks strictly after the move week, within its season and the selected game scope, and exact same-week attribution stays forbidden.

Most points against an old team (`the-ex`, `src/history/ex.ts`) ranks each completed drop or trade departure by the player's later starts against the person who made it, with `departureWeek < startWeek < nextArrivalWeek`, where the arrival is that person's next one for the player. Starts for every other person count when the opponent is that person. Each departure is a separate candidate held by the person who let the player go, and one with no such start is not a candidate. An implicit closure outside a trade is not a departure here.

Most lopsided trade (`lopsided-trade`, `src/history/lopsided-trades.ts`) ranks the gap between what the two sides received. Each received player counts starting points for the receiver with `tradeWeek < startWeek < departureWeek`, the productive-pickup window. Only a completed trade between exactly two people qualifies. One with any draft pick or waiver budget is left out, because no rule may value either. A side that received no player scores zero, and an equal trade is never a candidate. The row names both people, the players each received and each side's total.

## Trades

A trade is a completed source event of type `trade`, in any recorded week of any season, whatever it exchanged: players, draft picks or waiver budget. Failed, pending and unknown-status events are not trades. The people in it are whoever managed the source's `roster_ids` that season; a completed trade whose `roster_ids` are missing or name an unknown roster rejects the candidate before publication. `completedTrades` in `src/history/trades.ts` is the one read of them.

Each trade counts once for each person in it. The trade map counts the trades each pair of people has shared, so a three-team trade counts once for each of its three pairs. The map holds everyone who has traded, former managers included, and its list holds the same pairs and counts.

## Move habits

These count recorded events in any week of any season, for whoever held the roster that season. `src/history/move-habits.ts` owns them. Every person has a value, zero included. Each carries the chances behind it.

- **Pickups:** completed waiver and free-agent events that add a player, one per event. Failed, pending, commissioner and trade events are never pickups. The sample is the person's seasons.
- **Failed claims:** failed waiver events, whatever the cause. The sample is the count of their waiver claims, completed and failed; a pending one is neither.
- **Midnight–5am, Sunday 11am–1pm:** completed free-agent events that add a player, by recorded completion time in America/New_York (Eastern time), daylight saving included. Each window holds its first instant and not its last. A waiver claim completes when Sleeper runs it, so it's neither. Both say nothing about kickoffs or lineup locks, and exact same-week attribution stays forbidden. A completed event without a completion time rejects the candidate at import. The sample is the count of the person's free-agent pickups.
- **Trades:** the Trades rule above, once for each person in the trade. The sample is the person's seasons.
- **Most pickups of one player** (`cant-quit-you`): repeated completed pickups of one player by one person. A player picked up once is not a candidate. The row gives how many seasons it happened in.

## Result dates

A result's period dates it by historical event, never by import time; a category's newest and oldest sorts follow it. For a game or bench score use the played game's date; for a streak use its final counted game; for a completed-season award use the season's completion; for a title use the resolved final. For a career or contribution aggregate use its latest contributing historical event. Derivation alone does not create a new event timestamp.

Use dates at supported precision and stable ordering for equal dates. Do not invent exact kickoff times from a year/week label.

## Coverage and publication

The complete bounded source audit and its historical exact-timing limitation are recorded in [the coverage audit](research/2026-11-03-sleeper-coverage.md); validate required fields on every refresh.

Initial implementation must establish linked-season, completed-game, lineup, player-point and completed-event coverage for the claims it publishes. Keep missing, empty, zero and incomplete distinct. Preserve the last complete successful snapshot on later failures. Do not mix a new partial import into previously correct public totals.

A required unavailable input blocks publication of the affected derived claim, and a blocked required v1 claim blocks declaring the full release complete. Report the finding to Sam with the exact affected scope and feasible options. No public freshness panel or calculation warning is authorized.

Tests through the import-to-public application boundary must cover ties, source precision, identity replacements, ongoing seasons, official overrides, incomplete inputs, repeat imports, corrections, player bench/start separation, repeated acquisition spells and the two signs of schedule comparison.

## Shared implementation boundary

`src/history/metrics.ts` supplies career facts to manager/franchise profiles, season standings and career rankings. `src/history/decimal.ts` retains reduced BigInt rationals for sums, differences, products, quotients and comparisons. Category comparisons use `Exact.compare`; reduced `Exact.key` values establish canonical equality. Public numeric facts retain their existing shape; convert only after ranking or for display. Never feed a rounded display value back into a calculation.

`src/history/records.ts` registers the four-group category catalog and category candidate calculators. Later category slices supply a calculator on their existing definition and return exact metrics with stable result IDs, relevant historical links, optional secondary identities and a supported historical period. The same persisted visitor reads, ranks, cutoff expansion, sorting and category page apply to all registered calculators. A category's `place` names the record-book section its card shows in, or `rivalries` for the belt's record, which shows on Rivalries. `src/history/places.ts` reads which places a league has a stat for, and the Managers comparison offers a group for each.

URL parameters are `season`, eligible `scope`, `sort`, `limit` (a rank boundary, initially 10), and optional `result` (stable selected result identity). Sorting rearranges the included canonical places; it does not change them. Show more increases the rank boundary and retains all equal-value rows. Championship links omit game scope.

Historical periods explicitly retain `year`, `week`, and nullable provider `playedAt`. A null exact timestamp does not erase a supported year/week. Category aggregates use the latest contributing period; title results use the resolved title contest. Public labels use `Week N · Year`. These period objects and canonical result IDs are available to recent top-ten selection without inventing dates from refresh time.

Regression handoff: game-margin categories must preserve equality between `100.12 − 100` and `10.25 − 10.13` at exactly `3/25`. Expected-win categories must retain nine fractions of `1/9` as exactly `1/1`. Implement those assertions through their own published visitor reads when those categories are registered. Career publication tests already cover decimal sums, unequal official decimal values, equivalent `1/3` and `2/6` rates, corrections and all cutoff ties.

`src/history/contributions.ts` supplies the actual-start boundary to scoped contribution lists, player detail and the player/person record category. It uses the shared exact sum before ranking and converts only the visitor-facing values for display. Profile and season Players selections filter contributor totals; a scoped player detail's Games season is local to its game list, while the points/starts strip and season rows retain the whole selected identity and game scope. Every franchise season/game row retains the person who earned it. Team overrides, bench rows, byes, empty starter placeholders and uncompleted weekly legs never add starting points. Completed legs of a pending multiweek contest add their actual starts, with an unresolved team-result field until that contest completes.
`src/history/game-records.ts` supplies the four matchup and two streak calculators. Weekly score candidates use completed official performances, including completed legs of an unfinished multiweek contest; their links retain `week` and roster `team`. Final-margin candidates use completed contests once, retaining both people. Career streak candidates retain one longest nonzero interval per person in the selected scope; equal personal bests retain the latest interval. Season selection filters before calculating runs. A streak's historical period is its final counted contest's completion week. Streak links use `streak=winning|losing`, `from` and `through` contest IDs on the manager profile, with applicable `season` and `scope`. The published history reader validates the interval against consecutive eligible completed contests and shows those games in place of the season archive; excluded scopes and byes create no artificial results. The URL retains that valid historical interval even if a later game extends the personal best.

Rivalry visitor reads in `src/history/rivalries.ts` use `completedContests` and the same `Exact` decimal arithmetic for official contest differences and their mean. An unfinished multiweek contest creates no meeting even when completed legs contribute elsewhere. Scored W-L-T uses the official scored outcome, independently of lower-bracket advancement. A final tie ends either winning streak; it displays as Last meeting tied. Nemeses are person-level positive losses-minus-wins maxima, including every shared maximum. Franchise rows group actual owning person and year and link to that pair/year rather than comparing fictional aggregate owners.

Rivalry URL state uses `a`, `b` (distinct person IDs), optional `season` (all seasons by default), `scope` (regular by default), and `limit=all` after Show all. The initial game list is the ten newest finalized contests. Profile Rivalries uses `tab=rivalries` with `season` and `scope`; each franchise opponent link always retains its actual owner and year. Missing publication returns unavailable history, separately from a known pair with zero meetings.

`src/history/ownership-import.ts` validates draft/pick and transaction inputs at refresh, retaining raw assets internally. `src/history/ownership.ts` exposes typed completed events, distinct ownership spells and departures for pickup/drop calculations. `src/history/pickups.ts` reuses `recordedStarts` and exact sums for the category, contextual lists and selected spell detail. Event IDs include season, transaction, player and roster. Spells never extend across seasons or replacement people. No transaction or draft payload is exposed by a public route.

`src/history/drops.ts` uses explicit `dropCandidate` departures from the same ownership interpretation, including completed commissioner source drops. An implicit closure caused only by another arrival is not a drop. Each event independently includes later same-season starts for people other than its dropper; a reacquisition neither credits the dropper's starts nor truncates later starts elsewhere. The selected manager-season Players URL uses `tab=players&view=drops&event=<event-id>` with `scope`. It keeps the dropping person's season context above receiving-person totals and actual game links. Changing scope retains the event; changing season clears it. Invalid event/person/year combinations return not found. Contextual lists retain the top ten places plus ties, while a valid selected event remains readable below that cutoff. Normal contributor totals continue to count only the selected identity's actual starts.
