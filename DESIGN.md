# Design

Rafters is a football field seen from above. Every page is turf with chalk lines, and painted stencil type. Read this before changing anything a visitor sees. `src/styles/site.css` holds every rule below; its comments say why each one exists.

## The field

- **Turf:** two mowed greens in 160px stripes, with grass grain over everything. The end zone is a darker green, pinstriped at 135°.
- **Paint and chalk:** white paint (`--paint`) for figures and the visitor's own name; chalk (`--chalk`) for everything secondary. Chalk text holds 4.5:1 on either stripe.
- **Yellow** (`--yellow`) is for the lookup button and nothing else. It never marks good or bad: fame and shame records look the same, and a record's name says which it is.
- **Type:** `Big Shoulders Stencil Display` for anything painted (headings, figures, numbers on charts); `Sofia Sans Semi Condensed` for everything read. No third font.
- **Spacing:** one scale, `--s-1` to `--s-7`. Every gap is one of them.
- **Motion:** one staggered rise as a page loads, bars chalked in from the left. No looping animation.

## Headings

There are two levels, and they never look alike.

1. **A section is an end zone.** Its name is painted big on a full-width pinstriped band, over an 8px white goal line. Legacy, Games, Head to head, Records held: every top-level section of a page.
2. **Anything titled inside a section wears a label:** 15px, upper case, letter-spaced chalk. Record cards, charts, and sub-lists all use it, including Titles by draft slot and Active streaks.

Don't add a third size. If something needs more weight than a label, it's a section.

## Names and pictures

Every manager name is the one `Manager` link. Every picture comes from one lookup that league pages set up per request (`faceOf`, `headOf` in `src/league-page.ts`).

- **A face** is a manager's team logo on a round coin: their custom Sleeper team upload, else their Sleeper avatar. With neither, it shows their initial, centered.
- **A head** is a player's Sleeper headshot. Its white background reads as a chalk coin, so a head always sits on white, never straight on turf.
- **A team defense** shows its NFL logo as its head.
- **Never show a player's NFL team logo.** Sleeper only knows his current team, which is wrong for most of history.
- **A name that a row, card, or page is about carries its face** (`<Manager name face />`): the roster, chart and table rows, the head-to-head grid, streaks, trade partners, the record holders chart, a manager page's header.
- **A name mentioned in passing stays plain text:** the opponent in "beat danpet", a manager under a player's name.
- **The picture always shows whoever the bold name is.** On a player record the picture is the player, badged with his manager's face. Everywhere else it's the manager.

## The record card

Every record uses the same card with three slots, top to bottom (`RecordCard.astro`):

1. **The name,** as a label, with a share link.
2. **The holder's plate:** a dark panel. The figure opens it, big, with its unit **always on the line under it**. Under a hairline sits who holds it: picture, bold name, then one chalk line of manager, opponent, and when.
3. **The chase:** everyone else on the podium, numbered by rank. Each row repeats the plate's name line at a smaller size, with its value on the right and a bar under it. The bar's length shows how close the row came to the record. A tie for the record is another "1", with its own date.

More rows wait behind a disclosure ("2 more tied", "Every season").

- **Trades:** the holder is a ledger instead, one row per side, most points first. Each row shows the side's face and name, its points, the headshots and names of the players it got, and a bar for its share of the best side's points. Nothing depends on how many sides or players there are, so a four-team trade reads like a two-team one.
- **Card widths:** every card has the same width. A section's short last row leaves turf beside it rather than stretching a card across the page.
- **Visitor mark:** the visitor's own record gets a white ring around its plate. On a manager's page every plate is that manager's, so the ring marks only the visitor.

## Charts and tables

- Charts draw in chalk on turf. A chart's unit sits under its label and opens how it's counted.
- Former managers trail under a dashed line.
- The visitor's row is solid paint.
- Leading a column where leading is bad looks like leading any other. The one chart that splits fame from shame, who owns the record book, draws fame in solid paint and shame hatched in chalk.

## The Rafters tab

The champions hang as banners above the fold. The all-time standings and the belt each get a full-width section, standings first.

- **Boards:** both sections are boards. A board is a near-black steel panel in a white frame, with a white sign bolted across its top edge in place of an end-zone band. Faces on a board wear a nickel ring.
- **Standings:** a hand-turned ballpark scoreboard. Every row is the same height: rank, face, name, then the plates. Win rate, which sets the order, is the one white plate on each row; wins and losses stay dark. Each title hangs beside the name as a small copy of the rafters banners, showing its year. Former managers fade.
- **The belt:** a championship belt drawn as one SVG. The holder's face sits in the center plate with their name on a ribbon, and every current manager's face rides the strap as a member flag. On a phone the flags drop off and the belt crops to the center plate.
- **Under the belt,** in order:
  - one line saying what the belt is;
  - how the holder took it;
  - the next defense as a fight card: the holder with a gold "C", the challenger with their standings rank;
  - everyone the holder has beaten this reign, greyed and struck through;
  - this season's holders along its weeks.
- **Gold** appears only on the champion's "C". It is metallic and never stands in for the button's yellow.

## Copy

- **No helper text.** If a screen needs a tagline or an explanation to make sense, fix the layout. The belt's one-line rule is the exception.
- **Every stat names its unit** and opens one line on how it's counted.
- **Dates read the way the league says them:** "Week 3, 2020", "Weeks 1–12, 2023", "11–3 in 2024". They never break across lines.

## Checking a change

Look at every changed page at desktop and phone width (390px), with and without `?u=<username>`. Nothing may scroll sideways. A chart may scroll inside its own frame.
