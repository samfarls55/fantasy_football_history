// Writes src/fonts/ and src/styles/fonts.css: each family's latin file cut to the characters Rafters' own words use.
// Fontsource's latin files carry about 250 glyphs; the cut keeps a third fewer bytes. The faces in fonts.css come after
// Fontsource's, so a browser fetches the cut for these characters and the full latin file only for a name that needs more.
// Run `npm run fonts` after changing the font packages or when the site's copy gains a character outside this list.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

// Printable ASCII, then: no-break space, middle dot, en and em dash, curly quotes, ellipsis, word joiner, minus sign.
const extra = [0xa0, 0xb7, 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2060, 0x2212];
const text = String.fromCodePoint(...Array.from({ length: 0x7f - 0x20 }, (_, index) => 0x20 + index), ...extra);
const range = ['U+0020-007E', ...extra.map(point => `U+${point.toString(16).toUpperCase().padStart(4, '0')}`)].join(',');

const families = [
  { family: 'Oswald Variable', weight: '200 700', from: '@fontsource-variable/oswald/files/oswald-latin-wght-normal.woff2', to: 'oswald-text.woff2' },
  { family: 'Sofia Sans Semi Condensed Variable', weight: '1 1000', from: '@fontsource-variable/sofia-sans-semi-condensed/files/sofia-sans-semi-condensed-latin-wght-normal.woff2', to: 'sofia-text.woff2' },
];

mkdirSync('src/fonts', { recursive: true });
const faces = [];
for (const { family, weight, from, to } of families) {
  const source = readFileSync(new URL(import.meta.resolve(from)));
  const cut = await subsetFont(source, text, { targetFormat: 'woff2' });
  writeFileSync(`src/fonts/${to}`, cut);
  console.log(`${to}: ${source.length} -> ${cut.length} bytes`);
  faces.push(`@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: ${weight};\n  src: url(../fonts/${to}) format('woff2-variations');\n  unicode-range: ${range};\n}\n`);
}
writeFileSync('src/styles/fonts.css', `/* Written by scripts/subset-fonts.ts. */\n${faces.join('')}`);
