// Writes ART_GUIDE.md from the game data: sizes, rules, the slot-editor workflow and a ready-made
// image-generator prompt for every background (each variant), foreground layer and object.
// Run: node tools/art-guide.mjs   (re-run after adding environments or objects)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const objects = read('data/objects.json').objects.filter(o => !o.bonus);
const colors = read('data/colors.json').colors;
const ENV_IDS = ['restaurant', 'beach', 'hokkaido', 'nightmarket', 'station', 'farm', 'forest', 'park', 'home', 'harbour'];
const envs = ENV_IDS.map(id => read(`data/environments/${id}.json`));

const STYLE = 'hand-painted watercolor and gouache, soft cumulus clouds, warm afternoon light, cozy lived-in details, gentle and full of wonder, children\'s picture-book illustration, original design';
// background prompts get their light from the variant, not from the shared style words
const sceneStyle = STYLE.replace('warm afternoon light, ', '');
const NEG = 'no text, no letters, no logos, no people, no existing characters or film references';

const SCENES = {
  restaurant: 'the inside of a cozy dim sum restaurant seen from the front: a red ceiling beam, cream walls, a glass fish tank on a wooden cabinet at the left, two arched windows looking onto a little street, a wall shelf with two empty planks at the right, a wooden tea cart in the middle, three round tables with a white, a yellow and a pink tablecloth and red stools, warm wooden floor. Leave the table tops, shelves, window sills and floor EMPTY. Leave the space under the ceiling beam clear (paper lanterns are added separately)',
  beach: 'a seaside: big sky, a green headland with a red-and-white lighthouse on the right, turquoise sea with a small wooden pier on the left, golden sand, one big grey rock at the left, a striped blue beach hut at the right, a round tide pool ringed with pebbles at the front right. Leave the sand, pier, rock top and water EMPTY',
  hokkaido: 'a snowy village in northern Japan: pale sky, distant snowy mountains, a red-roofed and a blue-roofed wooden house, a small country station with a platform on the right, two lamp posts, snowy pine trees, a frozen pond in the middle, a steaming rock-ringed hot spring at the front left, a wooden fence. Leave the snow, roofs, platform and pond EMPTY',
  nightmarket: 'a Taiwanese night market street: strings of round paper lanterns across a twilight sky, four food stalls side by side with red, yellow, green and blue striped awnings and empty wooden counters and shelves, a red and a blue folding table with plastic stools on the paved street. Leave the counters, shelves, tables and street EMPTY',
  station: 'a little train station and town street: a green-and-cream train behind a station platform with a red canopy roof and a hanging clock, a wooden bench on the platform, a row of four colourful shop buildings with big shop windows on the right, a road with a zebra crossing, a blue bus-stop shelter with a bench, warm paving stones at the front. Leave the platform, bench, road, window sills and pavement EMPTY',
  farm: 'a friendly farm: big sky, rolling hills, a red barn with a white X door and a grey silo on the left, a red tractor, a round apple tree (no apples), striped vegetable fields on the right, a long wooden fence, a meadow, a round pond at the front right. Leave the meadow, field, tree crown, pond and barn roof EMPTY',
  forest: 'a deep green forest: a huge tree trunk at the left with one long branch, a tall tree at the right with a little red-roofed tree house and a ladder, a small round tree in the middle, a winding stream with a log bridge, a mossy rock, a leafy canopy along the top. Leave the forest floor, branch, tree-house deck and stream EMPTY',
  park: 'a city park and playground: a red slide with a yellow ladder on the left, a blue swing set with two yellow seats, a round tree, a fountain in a round pond on the right, a wooden sandbox, a wooden bench, a red-and-white checked picnic blanket on the grass. Leave the lawn, sandbox, blanket, bench, swing seats and pond EMPTY',
  home: 'a cutaway of a cozy home: a mint-green kitchen on the left with wall cabinets, a window with a sill, a long counter and a tall white fridge; a peach living room on the right with two framed paintings, a blue sofa, a tall wooden bookshelf with three shelves, a wooden dining table with two chairs, a low coffee table on a round pink rug. Leave the counter, sill, shelves, sofa, tables, rug and floor EMPTY',
  harbour: 'a harbour cut away at the waterline: above, a sky, a hill of small colourful houses behind a wooden dock on the left and a red harbour light on a breakwater on the right; below the wavy waterline, a clear turquoise-to-deep-blue underwater world with light rays, a short and a tall clump of seaweed and a sandy sea floor. Leave the dock, water surface, open water and sea floor EMPTY',
};
const VARIANTS = {
  day: 'bright daytime', morning: 'fresh morning light', evening: 'warm evening light, lanterns glowing', sunset: 'golden-pink sunset light',
  night: 'calm night, deep blue sky with stars, windows and lamps glowing warmly', dusk: 'soft dusk, pink and lilac sky, windows starting to glow',
  rain: 'a gentle rainy day, grey-blue sky, wet shiny pavement with puddles', snow: 'covered in fresh snow, white ground and snowy treetops, pale winter sky',
  autumn: 'autumn, orange and red leaves, warm low sun',
};
const FRONT = {
  nightmarket: 'two stacked wooden crates', station: 'a brick flower box with round green bushes', farm: 'two big round hay bales',
  forest: 'a big tree stump with rings on top', park: 'a round leafy bush', home: 'an open yellow toy box (front panel only) and a big potted plant', harbour: 'a pink-orange coral rock with branching corals',
};

let md = `# Art guide — Hidden Treasure Hunt

The game ships with simple original SVG art. Any picture can be replaced by a painted one **without
changing code**: drop a file with the same name next to the \`.svg\`, run \`node tools/art-manifest.mjs\`,
and the game prefers it. This guide says what each file must look like and gives a ready-made
image-generator prompt for every background and object.

> All art must be original. Borrow only the general painterly mood (soft watercolour and gouache,
> big skies, warm light). Do not use or imitate any character, creature, vehicle, building or scene
> from any film, show or book.

## Style

- **World:** ${STYLE}.
- **Outlines:** hand-drawn, slightly uneven, in a darker shade of the fill colour (never black).
- **Texture:** a faint paper grain is added by the game (\`art/ui/grain.png\`); don't bake heavy grain in.
- **Palette:** sky \`#2F5FD0 #4A86E8 #9CC4F5\`, grass \`#7DBE6A\`, sun \`#FFC94A\`, peach \`#FFB38A\`, coral \`#FF7A6B\`,
  paper \`#FFF9EE\`, ink \`#3A3350\`. Each place has its own mood (restaurant warm red/gold, beach turquoise
  and sand, Hokkaido snow blue-white with warm windows, night market indigo with orange lanterns).
- **Every prompt ends with:** _${NEG}._

## Sizes and file rules

| What | File | Size | Background |
|---|---|---|---|
| Background | \`art/scenes/<env>/<variant>.webp\` | 2732 × 2048 px | opaque |
| Foreground layer ("behind" pieces) | \`art/scenes/<env>/<variant>-front.webp\` or \`.png\` | 2732 × 2048 px | **transparent** except the piece |
| Object | \`art/objects/<id>.webp\` or \`.png\` | 512 × 512 px, square | **transparent** |
| Object in one colour (colourable objects) | \`art/objects/<id>--<colour>.webp\` | 512 × 512 px | **transparent** |

- **Objects** stand on an invisible ground line **93 % down** the square, centred left-to-right, with a little
  empty margin all round. Keep one clear main colour and a simple silhouette: they are often shown small.
  A soft contact shadow under the object is fine; no other shadows or scenery.
- **Colourable objects** (marked 🎨 below) are recoloured by the game for tasks like "find the red umbrella".
  A painted \`<id>.webp\` is always shown as painted, so the colour tasks then need one file per colour,
  for example \`umbrella--red.webp\`, \`umbrella--blue.webp\`. Until a colour has its own file the game keeps
  using the recoloured SVG for it.
- **Backgrounds must not contain anything that looks like a findable object** (no apples, cups, balls,
  birds, fish, umbrellas…). Those only come from sprites, otherwise a child taps a painted cat and nothing
  happens. Leave every surface where things are placed (tables, shelves, sand, snow, water) visibly empty.
- Keep the big shapes (tables, shelves, roofs, pond, pier…) **where they are now**, so the existing slots
  still sit on them. If the layout changes, re-tag the slots with the slot editor (below).
- **Restaurant lanterns** are a separate swaying sprite (\`art/ui/lantern.svg\`): don't paint them into the
  background.
- Night, dusk, sunset, rain, snow and autumn versions are separate files of the same layout.
- WebP at quality ~80 keeps a background around 300–600 KB. The service worker caches each place's art the
  first time it's played, so the game still works offline.

## Re-tagging slots with the slot editor

1. Start a local server in the repository folder (\`npx http-server -c-1 .\`) and open
   \`http://localhost:8080/tools/slot-editor.html\` (it is a dev tool, not linked from the game).
2. Pick the environment and variant, or load a new painted background with **new background**.
3. Use **Select** to drag slots (circles), anchors (stars) and zone corners (white squares). **+ Slot** adds a
   slot with the settings under "New slots get"; **+ Anchor** adds a named landmark; **+ Zone** draws a scatter
   polygon (click points, double-click or Enter to finish); **+ Front outline** traces a foreground piece.
4. A slot's **surface** says what may stand there (ground, table, shelf, bench, sill, roof, sky, tree, water,
   underwater, ice, tank). Its **relation** and **anchor** power the spoken hints and the position tasks:
   *on, under, in, next to, behind, between* (between needs **anchor 2**). **depth**: higher is nearer.
   **scale**: smaller further back.
5. **Preview a picture** fills the scene with the real generator at any level's difficulty.
6. **Download JSON**, save it as \`data/environments/<env>.json\`, and run \`node tools/validate.mjs\`.

Aim for 40–80 slots and 6–12 zones per place, with a few "behind", "under" and "between" spots.

## Which art is still SVG?

\`\`\`sh
node tools/art-manifest.mjs
\`\`\`

lists every background and object as \`svg\` or \`raster ✓\` and writes \`data/art-manifest.json\`, which the
game reads. Bump the cache version in \`sw.js\` when you publish new art.

## Prompts: backgrounds

Each prompt is for one file. Paste it as is; the scene descriptions keep the layout the slots expect.

`;
for (const e of envs) {
  md += `### ${e.names.en} — \`art/scenes/${e.id}/\`\n\n`;
  for (const v of e.variants) {
    md += `**\`${v}.webp\`** — Wide landscape illustration, 4:3, 2732 × 2048: ${SCENES[e.id]}. Lighting: ${VARIANTS[v] || v}. ${sceneStyle}. ${NEG}.\n\n`;
  }
  if (FRONT[e.id]) md += `**Foreground layer \`<variant>-front.png\`** (one per variant, same lighting as its background): only ${FRONT[e.id]}, at exactly the place it has in \`${e.variants[0]}-front.svg\`, everything else fully transparent, 2732 × 2048. ${sceneStyle}. ${NEG}.\n\n`;
  md += `Landmarks the voice refers to: ${e.anchors.map(a => a.names.en.replace(/^the /, '')).join(', ')}.\n\n`;
}
md += `## Prompts: objects

Each object: **512 × 512, transparent background**, standing on a ground line 93 % down, centred. Shared tail for
every object prompt: _a single cute ${'{object}'} for a children's seek-and-find picture book, simple rounded
silhouette, clear main colour, ${STYLE}, isolated on a transparent background, no ground, no scenery, ${NEG}._
Animals may have tiny happy faces.

| File | Object | Prompt start | Colours |
|---|---|---|---|
`;
for (const o of [...objects].sort((a, b) => a.id.localeCompare(b.id))) {
  const name = o.names.en;
  const col = o.colorable ? `🎨 ${o.colors.map(c => `\`--${c}\``).join(' ')}` : '';
  const main = o.colorable ? ` in ${colors[o.colors[0]].names.en}` : '';
  md += `| \`${o.id}\` | ${name} · ${o.names.zh} · ${o.names.ja} | A single cute ${name}${main}, seen from the front | ${col} |\n`;
}
md += `
## UI art

\`art/ui/\`: \`xiaoli.svg\` / \`xiaoli-sleep.svg\` (小栗, the round hedgehog with a red scarf, explorer hat and
magnifying glass), \`chest.svg\` / \`chest-open.svg\`, \`lantern.svg\`, \`grain.png\`. The home-screen icon is
\`icons/apple-touch-icon.png\` (180 × 180) and \`icons/icon-512.png\`: a little treasure chest on a painted hill.
UI art is not listed by the art manifest; replace those files directly (same names and sizes).
`;
fs.writeFileSync(path.join(ROOT, 'ART_GUIDE.md'), md);
console.log(`wrote ART_GUIDE.md: ${envs.reduce((a, e) => a + e.variants.length, 0)} background prompts, ${Object.keys(FRONT).length} foreground prompts, ${objects.length} objects`);
