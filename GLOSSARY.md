# Domain vocabulary

- **Person:** the manager whose career earned a result, distinct from a provider account or franchise.
- **Franchise:** a continuous league roster slot across ownership changes.
- **Season team:** a person's roster identity within one source league season.
- **Contest:** one regular game or playoff/placement/consolation pairing. A multiweek contest counts once for finalized W-L-T.
- **Performance / weekly leg:** a paired team's official weekly score and lineup. Completed legs remain eligible for weekly points and actual starts even when their contest is unfinished.
- **Bracket family:** main (`winners`) or lower (`losers`) provider endpoint. Match numbers are unique within that family, independently of weekly matchup IDs.
- **Advancement:** the source bracket's raw `w`/`l` progression; a lower-bracket advancement can belong to the lower scorer and differs from a scored win.
- **Championship path:** the main title contest and its winner-edge ancestors. Other main contests are placement; lower contests are consolation.
- **Game scope:** regular, championship playoffs, combined regular + championship playoffs, consolation, or placement.
- **Place:** where a stat lives. A record's or manager stat's place decides its group. The belt's record has the place `rivalries`, which no group holds, and stays with the belt.
- **Group:** a named list of one or more places, shared by the record book and the comparison: Legacy, Games, Excuses (`luck` and `lineups`), Players (`players` and `draft`), and Moves.
- **Record book:** the Records tab. Every single-event record card, a section per group, under a chart of how many each manager leads.
- **Comparison:** the Managers tab's one sortable table of every manager, one group of manager stats at a time (`?compare=`).
- **Wins vs expected:** actual wins minus expected wins from weekly all-play results. A season ranks it for Luckiest and Unluckiest season; the Excuses comparison adds it up over a career.
