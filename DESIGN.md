# Design

Rafters is a stadium at night. The retired jersey and the block letters on the lookup page sit between the floodlights. In a league, the lights frame the championship banners. Keep the field behind stats dark so people can follow a row across a table.

## Color and type

Use the tokens in `src/styles/site.css`.

- Night green (`--turf-b`) sits behind the page. The standings, roster and record cards use lighter greens.
- Cream (`--paint`) marks the visitor's name and titles. Use chalk (`--chalk`) for dates, units and samples.
- Gold (`--gold`) marks the lookup button, current tab, titles and section stripes.
- Mint (`--mint`) picks out figures, including record values. A record's name tells you whether to brag about it.
- Oswald sets section headings, years and big figures. Sofia Sans Semi Condensed sets names, body copy, table figures and navigation. Both fonts ship with the site, cut to the characters its copy uses (ADR 0006).
- A pair of gold jersey stripes marks a section. Chart and record names use sentence case inside it.
- Banners unfurl once. Bars grow from their baseline. Respect reduced motion.

## Navigation

The jersey opens the visitor's leagues, or the lookup page for a shared link. The league name opens Rafters. The four tabs stay in view and move below the name on phones. The record book's index sticks below the tabs. Leave room for both bars when a link opens a stat.

## Names and pictures

Every manager name is the one `Manager` link. Every picture comes from one lookup that league pages set up per request (`faceOf`, `headOf` in `src/league-page.ts`).

- **A face** is a manager's team logo on a round coin: their custom Sleeper team upload, else their Sleeper avatar. With neither, it shows their initial, centered.
- **A head** is a player's Sleeper headshot. Its white background reads as a chalk coin, so a head always sits on white, never straight on turf.
- **A team defense** shows its NFL logo as its head.
- **Never show a player's NFL team logo.** Sleeper only knows his current team, which is wrong for most of history.
- **A name that a row, card, or page is about carries its face** (`<Manager name face />`): the roster, chart and table rows, the head-to-head grid, streaks, trade partners, the record holders chart, a manager page's header and a sole champion's banner.
- **A name mentioned in passing stays plain text:** the opponent in "beat danpet", a manager under a player's name.
- **The picture always shows whoever the bold name is.** On a player record the picture is the player, badged with his manager's face. Everywhere else it's the manager.

## The record card

Every record uses the same card with three slots, top to bottom (`RecordCard.astro`):

1. **The name.** Use a plain heading. Keep the record ID on the card so existing links still open it.
2. **The holder's plate:** a dark panel. The figure opens it, big, with its unit **always on the line under it**. Under a hairline sits who holds it: picture, bold name, then one chalk line of manager, opponent, and when.
3. **The chase:** everyone else on the podium, numbered by rank. Each row repeats the plate's name line at a smaller size, with its value on the right and a bar under it. The bar's length shows how close the row came to the record. A tie for the record is another "1", with its own date.

Show everyone tied for first, second or third in the chase after the holder.

- **Trades:** the holder is a ledger instead, one row per side, most points first. Each row shows the side's face and name, its points, the headshots and names of the players it got, and a bar for its share of the best side's points. Nothing depends on how many sides or players there are, so a four-team trade reads like a two-team one.
- **Card widths:** every card has the same width. A section's short last row leaves room beside it.
- **Visitor mark:** the visitor's own record gets a cream ring around its plate. On a manager's page every plate is that manager's, so the ring marks only the visitor.

## Charts and tables

- Keep each chart's unit below its title. The unit opens the counting rule.
- Keep dropdowns out of tables. Show the figure first and list every tied name beneath it. Sorting a column shows its counting rule above the table.
- Put former managers below a dashed line. Keep names in view when a table scrolls sideways.
- The record book uses solid mint bars for fame and hatching for shame. A leading figure gets the same treatment regardless of which end of the scale leads.
- The rivalry grid prints the record in each cell. Green means more wins, amber more losses. The farther the win rate is from .500, the stronger the color. The schedule swap grid outlines the actual record.

## The Rafters tab

Hang the champions oldest first, four across on a phone. Show a ball for a season in play. The all-time standings and the belt each get a full-width section, standings first.

- The standings and belt each sit on a dark scoreboard. Faces on the board wear a nickel ring.
- **Standings.** Use a hand-turned ballpark scoreboard. Each row shows rank, face, name and plates. Long names and title lists can wrap. Win rate, which sets the order, is the one cream plate on each row. Wins and losses stay dark. Each title hangs beside the name as a gold pennant with its year. A phone shows the record under the name. Former managers fade.
- **The belt.** Draw the championship belt as one SVG. The holder's face sits in the center plate with their name on a ribbon, and every current manager's face rides the strap as a member flag. On a phone the flags drop off and the belt crops to the center plate.
- **Under the belt,** in order:
  - one line saying what the belt is;
  - how the holder took it;
  - the next defense as a fight card: the holder with a gold "C", the challenger with their standings rank;
  - everyone the holder has beaten this reign, greyed and struck through;
  - this season's holders along its weeks.

## Copy

- **No helper text.** If a screen needs a tagline or an explanation to make sense, fix the layout. The belt's one-line rule is the exception.
- **Every stat names its unit** and opens one line on how it's counted.
- **Dates read the way the league says them:** "Week 3, 2020", "Weeks 1–12, 2023", "11–3 in 2024". They never break across lines.

## Checking a change

Look at every changed page at desktop and phone width (390px), with and without `?u=<username>`. Nothing may scroll sideways. A chart may scroll inside its own frame.
