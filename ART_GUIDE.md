# Art guide — Hidden Treasure Hunt

The game ships with simple original SVG art. Any picture can be replaced by a painted one **without
changing code**: drop a file with the same name next to the `.svg`, run `node tools/art-manifest.mjs`,
and the game prefers it. This guide says what each file must look like and gives a ready-made
image-generator prompt for every background and object.

> All art must be original. Borrow only the general painterly mood (soft watercolour and gouache,
> big skies, warm light). Do not use or imitate any character, creature, vehicle, building or scene
> from any film, show or book.

## Style

- **World:** hand-painted watercolor and gouache, soft cumulus clouds, warm afternoon light, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design.
- **Outlines:** hand-drawn, slightly uneven, in a darker shade of the fill colour (never black).
- **Texture:** a faint paper grain is added by the game (`art/ui/grain.png`); don't bake heavy grain in.
- **Palette:** sky `#2F5FD0 #4A86E8 #9CC4F5`, grass `#7DBE6A`, sun `#FFC94A`, peach `#FFB38A`, coral `#FF7A6B`,
  paper `#FFF9EE`, ink `#3A3350`. Each place has its own mood (restaurant warm red/gold, beach turquoise
  and sand, Hokkaido snow blue-white with warm windows, night market indigo with orange lanterns).
- **Every prompt ends with:** _no text, no letters, no logos, no people, no existing characters or film references._

## Sizes and file rules

| What | File | Size | Background |
|---|---|---|---|
| Background | `art/scenes/<env>/<variant>.webp` | 2732 × 2048 px | opaque |
| Foreground layer ("behind" pieces) | `art/scenes/<env>/<variant>-front.webp` or `.png` | 2732 × 2048 px | **transparent** except the piece |
| Object | `art/objects/<id>.webp` or `.png` | 512 × 512 px, square | **transparent** |
| Object in one colour (colourable objects) | `art/objects/<id>--<colour>.webp` | 512 × 512 px | **transparent** |

- **Objects** stand on an invisible ground line **93 % down** the square, centred left-to-right, with a little
  empty margin all round. Keep one clear main colour and a simple silhouette: they are often shown small.
  A soft contact shadow under the object is fine; no other shadows or scenery.
- **Colourable objects** (marked 🎨 below) are recoloured by the game for tasks like "find the red umbrella".
  A painted `<id>.webp` is always shown as painted, so the colour tasks then need one file per colour,
  for example `umbrella--red.webp`, `umbrella--blue.webp`. Until a colour has its own file the game keeps
  using the recoloured SVG for it.
- **Backgrounds must not contain anything that looks like a findable object** (no apples, cups, balls,
  birds, fish, umbrellas…). Those only come from sprites, otherwise a child taps a painted cat and nothing
  happens. Leave every surface where things are placed (tables, shelves, sand, snow, water) visibly empty.
- Keep the big shapes (tables, shelves, roofs, pond, pier…) **where they are now**, so the existing slots
  still sit on them. If the layout changes, re-tag the slots with the slot editor (below).
- **Restaurant lanterns** are a separate swaying sprite (`art/ui/lantern.svg`): don't paint them into the
  background.
- Night, dusk, sunset, rain, snow and autumn versions are separate files of the same layout.
- WebP at quality ~80 keeps a background around 300–600 KB. The service worker caches each place's art the
  first time it's played, so the game still works offline.

## Re-tagging slots with the slot editor

1. Start a local server in the repository folder (`npx http-server -c-1 .`) and open
   `http://localhost:8080/tools/slot-editor.html` (it is a dev tool, not linked from the game).
2. Pick the environment and variant, or load a new painted background with **new background**.
3. Use **Select** to drag slots (circles), anchors (stars) and zone corners (white squares). **+ Slot** adds a
   slot with the settings under "New slots get"; **+ Anchor** adds a named landmark; **+ Zone** draws a scatter
   polygon (click points, double-click or Enter to finish); **+ Front outline** traces a foreground piece.
4. A slot's **surface** says what may stand there (ground, table, shelf, bench, sill, roof, sky, tree, water,
   underwater, ice, tank). Its **relation** and **anchor** power the spoken hints and the position tasks:
   *on, under, in, next to, behind, between* (between needs **anchor 2**). **depth**: higher is nearer.
   **scale**: smaller further back.
5. **Preview a picture** fills the scene with the real generator at any level's difficulty.
6. **Download JSON**, save it as `data/environments/<env>.json`, and run `node tools/validate.mjs`.

Aim for 40–80 slots and 6–12 zones per place, with a few "behind", "under" and "between" spots.

## Which art is still SVG?

```sh
node tools/art-manifest.mjs
```

lists every background and object as `svg` or `raster ✓` and writes `data/art-manifest.json`, which the
game reads. Bump the cache version in `sw.js` when you publish new art.

## Prompts: backgrounds

Each prompt is for one file. Paste it as is; the scene descriptions keep the layout the slots expect.

### Dim Sum Restaurant — `art/scenes/restaurant/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: the inside of a cozy dim sum restaurant seen from the front: a red ceiling beam, cream walls, a glass fish tank on a wooden cabinet at the left, two arched windows looking onto a little street, a wall shelf with two empty planks at the right, a wooden tea cart in the middle, three round tables with a white, a yellow and a pink tablecloth and red stools, warm wooden floor. Leave the table tops, shelves, window sills and floor EMPTY. Leave the space under the ceiling beam clear (paper lanterns are added separately). Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`evening.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: the inside of a cozy dim sum restaurant seen from the front: a red ceiling beam, cream walls, a glass fish tank on a wooden cabinet at the left, two arched windows looking onto a little street, a wall shelf with two empty planks at the right, a wooden tea cart in the middle, three round tables with a white, a yellow and a pink tablecloth and red stools, warm wooden floor. Leave the table tops, shelves, window sills and floor EMPTY. Leave the space under the ceiling beam clear (paper lanterns are added separately). Lighting: warm evening light, lanterns glowing. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: white table, yellow table, pink table, fish tank, window, shelf, tea cart, lantern.

### Beach — `art/scenes/beach/`

**`morning.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a seaside: big sky, a green headland with a red-and-white lighthouse on the right, turquoise sea with a small wooden pier on the left, golden sand, one big grey rock at the left, a striped blue beach hut at the right, a round tide pool ringed with pebbles at the front right. Leave the sand, pier, rock top and water EMPTY. Lighting: fresh morning light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`sunset.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a seaside: big sky, a green headland with a red-and-white lighthouse on the right, turquoise sea with a small wooden pier on the left, golden sand, one big grey rock at the left, a striped blue beach hut at the right, a round tide pool ringed with pebbles at the front right. Leave the sand, pier, rock top and water EMPTY. Lighting: golden-pink sunset light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`night.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a seaside: big sky, a green headland with a red-and-white lighthouse on the right, turquoise sea with a small wooden pier on the left, golden sand, one big grey rock at the left, a striped blue beach hut at the right, a round tide pool ringed with pebbles at the front right. Leave the sand, pier, rock top and water EMPTY. Lighting: calm night, deep blue sky with stars, windows and lamps glowing warmly. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: big rock, pier, lighthouse, beach hut, tide pool, sea, sky.

### Snowy Village — `art/scenes/hokkaido/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a snowy village in northern Japan: pale sky, distant snowy mountains, a red-roofed and a blue-roofed wooden house, a small country station with a platform on the right, two lamp posts, snowy pine trees, a frozen pond in the middle, a steaming rock-ringed hot spring at the front left, a wooden fence. Leave the snow, roofs, platform and pond EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`dusk.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a snowy village in northern Japan: pale sky, distant snowy mountains, a red-roofed and a blue-roofed wooden house, a small country station with a platform on the right, two lamp posts, snowy pine trees, a frozen pond in the middle, a steaming rock-ringed hot spring at the front left, a wooden fence. Leave the snow, roofs, platform and pond EMPTY. Lighting: soft dusk, pink and lilac sky, windows starting to glow. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`night.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a snowy village in northern Japan: pale sky, distant snowy mountains, a red-roofed and a blue-roofed wooden house, a small country station with a platform on the right, two lamp posts, snowy pine trees, a frozen pond in the middle, a steaming rock-ringed hot spring at the front left, a wooden fence. Leave the snow, roofs, platform and pond EMPTY. Lighting: calm night, deep blue sky with stars, windows and lamps glowing warmly. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: red house, blue house, station, frozen pond, hot spring, lamp post, big tree, sky.

### Night Market — `art/scenes/nightmarket/`

**`evening.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a Taiwanese night market street: strings of round paper lanterns across a twilight sky, four food stalls side by side with red, yellow, green and blue striped awnings and empty wooden counters and shelves, a red and a blue folding table with plastic stools on the paved street. Leave the counters, shelves, tables and street EMPTY. Lighting: warm evening light, lanterns glowing. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`night.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a Taiwanese night market street: strings of round paper lanterns across a twilight sky, four food stalls side by side with red, yellow, green and blue striped awnings and empty wooden counters and shelves, a red and a blue folding table with plastic stools on the paved street. Leave the counters, shelves, tables and street EMPTY. Lighting: calm night, deep blue sky with stars, windows and lamps glowing warmly. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only two stacked wooden crates, at exactly the place it has in `evening-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: red stall, yellow stall, green stall, blue stall, stalls, lanterns, red table, blue table, crates.

### Station & Town — `art/scenes/station/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a little train station and town street: a green-and-cream train behind a station platform with a red canopy roof and a hanging clock, a wooden bench on the platform, a row of four colourful shop buildings with big shop windows on the right, a road with a zebra crossing, a blue bus-stop shelter with a bench, warm paving stones at the front. Leave the platform, bench, road, window sills and pavement EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`rain.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a little train station and town street: a green-and-cream train behind a station platform with a red canopy roof and a hanging clock, a wooden bench on the platform, a row of four colourful shop buildings with big shop windows on the right, a road with a zebra crossing, a blue bus-stop shelter with a bench, warm paving stones at the front. Leave the platform, bench, road, window sills and pavement EMPTY. Lighting: a gentle rainy day, grey-blue sky, wet shiny pavement with puddles. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`evening.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a little train station and town street: a green-and-cream train behind a station platform with a red canopy roof and a hanging clock, a wooden bench on the platform, a row of four colourful shop buildings with big shop windows on the right, a road with a zebra crossing, a blue bus-stop shelter with a bench, warm paving stones at the front. Leave the platform, bench, road, window sills and pavement EMPTY. Lighting: warm evening light, lanterns glowing. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only a brick flower box with round green bushes, at exactly the place it has in `day-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: station, train, platform, bench, shops, road, crosswalk, bus stop, flower box, sky.

### Farm — `art/scenes/farm/`

**`morning.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a friendly farm: big sky, rolling hills, a red barn with a white X door and a grey silo on the left, a red tractor, a round apple tree (no apples), striped vegetable fields on the right, a long wooden fence, a meadow, a round pond at the front right. Leave the meadow, field, tree crown, pond and barn roof EMPTY. Lighting: fresh morning light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`sunset.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a friendly farm: big sky, rolling hills, a red barn with a white X door and a grey silo on the left, a red tractor, a round apple tree (no apples), striped vegetable fields on the right, a long wooden fence, a meadow, a round pond at the front right. Leave the meadow, field, tree crown, pond and barn roof EMPTY. Lighting: golden-pink sunset light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`snow.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a friendly farm: big sky, rolling hills, a red barn with a white X door and a grey silo on the left, a red tractor, a round apple tree (no apples), striped vegetable fields on the right, a long wooden fence, a meadow, a round pond at the front right. Leave the meadow, field, tree crown, pond and barn roof EMPTY. Lighting: covered in fresh snow, white ground and snowy treetops, pale winter sky. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only two big round hay bales, at exactly the place it has in `morning-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: barn, tractor, apple tree, field, fence, pond, hay bales, sky.

### Forest — `art/scenes/forest/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a deep green forest: a huge tree trunk at the left with one long branch, a tall tree at the right with a little red-roofed tree house and a ladder, a small round tree in the middle, a winding stream with a log bridge, a mossy rock, a leafy canopy along the top. Leave the forest floor, branch, tree-house deck and stream EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`autumn.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a deep green forest: a huge tree trunk at the left with one long branch, a tall tree at the right with a little red-roofed tree house and a ladder, a small round tree in the middle, a winding stream with a log bridge, a mossy rock, a leafy canopy along the top. Leave the forest floor, branch, tree-house deck and stream EMPTY. Lighting: autumn, orange and red leaves, warm low sun. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`night.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a deep green forest: a huge tree trunk at the left with one long branch, a tall tree at the right with a little red-roofed tree house and a ladder, a small round tree in the middle, a winding stream with a log bridge, a mossy rock, a leafy canopy along the top. Leave the forest floor, branch, tree-house deck and stream EMPTY. Lighting: calm night, deep blue sky with stars, windows and lamps glowing warmly. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only a big tree stump with rings on top, at exactly the place it has in `day-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: big tree, little tree, tree house, stream, log bridge, tree stump, mossy rock, sky.

### Park — `art/scenes/park/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a city park and playground: a red slide with a yellow ladder on the left, a blue swing set with two yellow seats, a round tree, a fountain in a round pond on the right, a wooden sandbox, a wooden bench, a red-and-white checked picnic blanket on the grass. Leave the lawn, sandbox, blanket, bench, swing seats and pond EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`sunset.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a city park and playground: a red slide with a yellow ladder on the left, a blue swing set with two yellow seats, a round tree, a fountain in a round pond on the right, a wooden sandbox, a wooden bench, a red-and-white checked picnic blanket on the grass. Leave the lawn, sandbox, blanket, bench, swing seats and pond EMPTY. Lighting: golden-pink sunset light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`snow.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a city park and playground: a red slide with a yellow ladder on the left, a blue swing set with two yellow seats, a round tree, a fountain in a round pond on the right, a wooden sandbox, a wooden bench, a red-and-white checked picnic blanket on the grass. Leave the lawn, sandbox, blanket, bench, swing seats and pond EMPTY. Lighting: covered in fresh snow, white ground and snowy treetops, pale winter sky. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only a round leafy bush, at exactly the place it has in `day-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: slide, swings, big tree, fountain, bench, sandbox, picnic blanket, bush, sky.

### Home — `art/scenes/home/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a cutaway of a cozy home: a mint-green kitchen on the left with wall cabinets, a window with a sill, a long counter and a tall white fridge; a peach living room on the right with two framed paintings, a blue sofa, a tall wooden bookshelf with three shelves, a wooden dining table with two chairs, a low coffee table on a round pink rug. Leave the counter, sill, shelves, sofa, tables, rug and floor EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`night.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a cutaway of a cozy home: a mint-green kitchen on the left with wall cabinets, a window with a sill, a long counter and a tall white fridge; a peach living room on the right with two framed paintings, a blue sofa, a tall wooden bookshelf with three shelves, a wooden dining table with two chairs, a low coffee table on a round pink rug. Leave the counter, sill, shelves, sofa, tables, rug and floor EMPTY. Lighting: calm night, deep blue sky with stars, windows and lamps glowing warmly. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only an open yellow toy box (front panel only) and a big potted plant, at exactly the place it has in `day-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: kitchen, kitchen counter, window, fridge, bookshelf, sofa, dining table, little table, rug, toy box, big plant.

### Harbour — `art/scenes/harbour/`

**`day.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a harbour cut away at the waterline: above, a sky, a hill of small colourful houses behind a wooden dock on the left and a red harbour light on a breakwater on the right; below the wavy waterline, a clear turquoise-to-deep-blue underwater world with light rays, a short and a tall clump of seaweed and a sandy sea floor. Leave the dock, water surface, open water and sea floor EMPTY. Lighting: bright daytime. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**`sunset.webp`** — Wide landscape illustration, 4:3, 2732 × 2048: a harbour cut away at the waterline: above, a sky, a hill of small colourful houses behind a wooden dock on the left and a red harbour light on a breakwater on the right; below the wavy waterline, a clear turquoise-to-deep-blue underwater world with light rays, a short and a tall clump of seaweed and a sandy sea floor. Leave the dock, water surface, open water and sea floor EMPTY. Lighting: golden-pink sunset light. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

**Foreground layer `<variant>-front.png`** (one per variant, same lighting as its background): only a pink-orange coral rock with branching corals, at exactly the place it has in `day-front.svg`, everything else fully transparent, 2732 × 2048. hand-painted watercolor and gouache, soft cumulus clouds, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design. no text, no letters, no logos, no people, no existing characters or film references.

Landmarks the voice refers to: dock, water, sea, sea floor, short seaweed, tall seaweed, coral, harbour light, sky.

## Prompts: objects

Each object: **512 × 512, transparent background**, standing on a ground line 93 % down, centred. Shared tail for
every object prompt: _a single cute {object} for a children's seek-and-find picture book, simple rounded
silhouette, clear main colour, hand-painted watercolor and gouache, soft cumulus clouds, warm afternoon light, cozy lived-in details, gentle and full of wonder, children's picture-book illustration, original design, isolated on a transparent background, no ground, no scenery, no text, no letters, no logos, no people, no existing characters or film references._
Animals may have tiny happy faces.

| File | Object | Prompt start | Colours |
|---|---|---|---|
| `acorn` | acorn · 橡實 · どんぐり | A single cute acorn, seen from the front |  |
| `apple` | apple · 蘋果 · りんご | A single cute apple in red, seen from the front | 🎨 `--red` `--green` |
| `backpack` | backpack · 背包 · リュック | A single cute backpack in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `ball` | ball · 球 · ボール | A single cute ball in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `balloon` | balloon · 氣球 · ふうせん | A single cute balloon in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--pink` `--green` `--purple` |
| `banana` | banana · 香蕉 · バナナ | A single cute banana, seen from the front |  |
| `bao` | bun · 包子 · にくまん | A single cute bun, seen from the front |  |
| `basket` | basket · 籃子 · かご | A single cute basket, seen from the front |  |
| `beanie` | knit hat · 毛線帽 · ニットぼう | A single cute knit hat in red, seen from the front | 🎨 `--red` `--blue` `--green` `--purple` |
| `bear` | bear · 熊 · くま | A single cute bear, seen from the front |  |
| `bee` | bee · 蜜蜂 · ミツバチ | A single cute bee, seen from the front |  |
| `beetle` | beetle · 獨角仙 · カブトムシ | A single cute beetle, seen from the front |  |
| `bicycle` | bicycle · 腳踏車 · じてんしゃ | A single cute bicycle in red, seen from the front | 🎨 `--red` `--blue` `--green` `--yellow` |
| `bird` | bird · 小鳥 · ことり | A single cute bird in blue, seen from the front | 🎨 `--blue` `--red` `--yellow` |
| `blocks` | toy block · 積木 · つみき | A single cute toy block in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `boat` | sailboat · 帆船 · ヨット | A single cute sailboat in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `book` | book · 書 · ほん | A single cute book in blue, seen from the front | 🎨 `--blue` `--red` `--green` `--purple` |
| `boot` | boot · 雪靴 · ながぐつ | A single cute boot in red, seen from the front | 🎨 `--red` `--yellow` `--blue` `--green` |
| `bowl` | bowl · 碗 · おちゃわん | A single cute bowl in white, seen from the front | 🎨 `--white` `--blue` `--red` |
| `bubbletea` | bubble tea · 珍珠奶茶 · タピオカミルクティー | A single cute bubble tea, seen from the front |  |
| `bucket` | bucket · 水桶 · バケツ | A single cute bucket in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `bus` | bus · 公車 · バス | A single cute bus in yellow, seen from the front | 🎨 `--yellow` `--red` `--green` `--blue` |
| `butterfly` | butterfly · 蝴蝶 · ちょうちょ | A single cute butterfly in pink, seen from the front | 🎨 `--pink` `--blue` `--yellow` `--orange` |
| `car` | toy car · 玩具車 · ミニカー | A single cute toy car in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `carrot` | carrot · 紅蘿蔔 · にんじん | A single cute carrot, seen from the front |  |
| `cat` | cat · 貓咪 · ねこ | A single cute cat in orange, seen from the front | 🎨 `--orange` `--grey` `--white` `--black` |
| `chick` | chick · 小雞 · ひよこ | A single cute chick, seen from the front |  |
| `chicken` | hen · 母雞 · にわとり | A single cute hen, seen from the front |  |
| `chili` | chili jar · 辣椒醬 · ラーゆ | A single cute chili jar, seen from the front |  |
| `chopsticks` | chopsticks · 筷子 · おはし | A single cute chopsticks, seen from the front |  |
| `clock` | alarm clock · 鬧鐘 · めざましどけい | A single cute alarm clock in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `cone` | traffic cone · 三角錐 · コーン | A single cute traffic cone, seen from the front |  |
| `corn` | corn · 玉米 · とうもろこし | A single cute corn, seen from the front |  |
| `cottoncandy` | cotton candy · 棉花糖 · わたあめ | A single cute cotton candy in pink, seen from the front | 🎨 `--pink` `--blue` `--purple` |
| `cow` | cow · 乳牛 · うし | A single cute cow, seen from the front |  |
| `crab` | crab · 螃蟹 · カニ | A single cute crab, seen from the front |  |
| `crane` | crane · 丹頂鶴 · タンチョウ | A single cute crane, seen from the front |  |
| `crayon` | crayon · 蠟筆 · クレヨン | A single cute crayon in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` `--purple` |
| `cup` | cup · 杯子 · コップ | A single cute cup in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` `--white` |
| `deer` | deer · 鹿 · しか | A single cute deer, seen from the front |  |
| `dog` | dog · 小狗 · いぬ | A single cute dog, seen from the front |  |
| `dolphin` | dolphin · 海豚 · イルカ | A single cute dolphin, seen from the front |  |
| `duck` | duck · 鴨子 · アヒル | A single cute duck in yellow, seen from the front | 🎨 `--yellow` `--white` |
| `dumpling` | dumpling · 餃子 · ぎょうざ | A single cute dumpling, seen from the front |  |
| `egg` | egg · 雞蛋 · たまご | A single cute egg, seen from the front |  |
| `eggtart` | egg tart · 蛋塔 · エッグタルト | A single cute egg tart, seen from the front |  |
| `fish` | fish · 魚 · さかな | A single cute fish in orange, seen from the front | 🎨 `--orange` `--blue` `--red` `--yellow` |
| `flipflop` | flip-flop · 拖鞋 · ビーチサンダル | A single cute flip-flop in pink, seen from the front | 🎨 `--pink` `--blue` `--yellow` `--green` |
| `flower` | flower · 花 · おはな | A single cute flower in pink, seen from the front | 🎨 `--pink` `--red` `--yellow` `--purple` |
| `fox` | fox · 狐狸 · キツネ | A single cute fox, seen from the front |  |
| `frisbee` | flying disc · 飛盤 · フリスビー | A single cute flying disc in red, seen from the front | 🎨 `--red` `--yellow` `--blue` `--green` |
| `frog` | frog · 青蛙 · かえる | A single cute frog, seen from the front |  |
| `glasses` | glasses · 眼鏡 · めがね | A single cute glasses in red, seen from the front | 🎨 `--red` `--blue` `--black` `--brown` |
| `hargow` | shrimp dumpling · 蝦餃 · えびぎょうざ | A single cute shrimp dumpling, seen from the front |  |
| `hat` | hat · 帽子 · ぼうし | A single cute hat in yellow, seen from the front | 🎨 `--yellow` `--pink` `--blue` `--red` |
| `horse` | horse · 馬 · うま | A single cute horse, seen from the front |  |
| `icecream` | ice cream · 冰淇淋 · アイスクリーム | A single cute ice cream in pink, seen from the front | 🎨 `--pink` `--white` `--brown` `--green` |
| `jellyfish` | jellyfish · 水母 · クラゲ | A single cute jellyfish, seen from the front |  |
| `jumprope` | jump rope · 跳繩 · なわとび | A single cute jump rope in pink, seen from the front | 🎨 `--pink` `--blue` `--green` `--yellow` |
| `key` | key · 鑰匙 · かぎ | A single cute key, seen from the front |  |
| `kite` | kite · 風箏 · たこ | A single cute kite in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` |
| `ladybug` | ladybug · 瓢蟲 · てんとうむし | A single cute ladybug, seen from the front |  |
| `lamp` | lamp · 檯燈 · ランプ | A single cute lamp in yellow, seen from the front | 🎨 `--yellow` `--pink` `--blue` `--green` |
| `leaf` | leaf · 葉子 · はっぱ | A single cute leaf in red, seen from the front | 🎨 `--red` `--orange` `--yellow` `--green` |
| `lifebuoy` | swim ring · 游泳圈 · うきわ | A single cute swim ring, seen from the front |  |
| `mailbox` | mailbox · 郵筒 · ポスト | A single cute mailbox, seen from the front |  |
| `melon` | melon · 哈密瓜 · メロン | A single cute melon, seen from the front |  |
| `milk` | milk bottle · 牛奶瓶 · ぎゅうにゅう | A single cute milk bottle, seen from the front |  |
| `mitten` | mitten · 手套 · てぶくろ | A single cute mitten in red, seen from the front | 🎨 `--red` `--blue` `--green` `--yellow` |
| `mooncake` | mooncake · 月餅 · げっぺい | A single cute mooncake, seen from the front |  |
| `mushroom` | mushroom · 香菇 · きのこ | A single cute mushroom in red, seen from the front | 🎨 `--red` `--brown` `--yellow` |
| `newspaper` | newspaper · 報紙 · しんぶん | A single cute newspaper, seen from the front |  |
| `octopus` | octopus · 章魚 · タコ | A single cute octopus, seen from the front |  |
| `orange` | orange · 柳丁 · みかん | A single cute orange, seen from the front |  |
| `owl` | owl · 貓頭鷹 · フクロウ | A single cute owl, seen from the front |  |
| `pig` | pig · 小豬 · ぶた | A single cute pig, seen from the front |  |
| `pigeon` | pigeon · 鴿子 · ハト | A single cute pigeon, seen from the front |  |
| `pillow` | pillow · 枕頭 · まくら | A single cute pillow in pink, seen from the front | 🎨 `--pink` `--blue` `--yellow` `--green` |
| `pineapple` | pineapple · 鳳梨 · パイナップル | A single cute pineapple, seen from the front |  |
| `pinecone` | pinecone · 松果 · まつぼっくり | A single cute pinecone, seen from the front |  |
| `pinwheel` | pinwheel · 風車 · かざぐるま | A single cute pinwheel in red, seen from the front | 🎨 `--red` `--blue` `--green` `--purple` |
| `popcorn` | popcorn · 爆米花 · ポップコーン | A single cute popcorn, seen from the front |  |
| `pufferfish` | pufferfish · 河豚 · フグ | A single cute pufferfish, seen from the front |  |
| `pumpkin` | pumpkin · 南瓜 · かぼちゃ | A single cute pumpkin, seen from the front |  |
| `rabbit` | rabbit · 兔子 · うさぎ | A single cute rabbit, seen from the front |  |
| `ramen` | ramen · 拉麵 · ラーメン | A single cute ramen, seen from the front |  |
| `robot` | toy robot · 機器人 · ロボット | A single cute toy robot in blue, seen from the front | 🎨 `--blue` `--red` `--grey` |
| `sandcastle` | sandcastle · 沙堡 · すなのおしろ | A single cute sandcastle, seen from the front |  |
| `sandwich` | sandwich · 三明治 · サンドイッチ | A single cute sandwich, seen from the front |  |
| `sausage` | sausage · 香腸 · ソーセージ | A single cute sausage, seen from the front |  |
| `scooter` | scooter · 機車 · バイク | A single cute scooter in red, seen from the front | 🎨 `--red` `--blue` `--green` `--yellow` |
| `seagull` | seagull · 海鷗 · カモメ | A single cute seagull, seen from the front |  |
| `seahorse` | seahorse · 海馬 · タツノオトシゴ | A single cute seahorse, seen from the front |  |
| `seal` | seal · 海豹 · アザラシ | A single cute seal, seen from the front |  |
| `shavedice` | shaved ice · 剉冰 · かきごおり | A single cute shaved ice in pink, seen from the front | 🎨 `--pink` `--green` `--yellow` |
| `sheep` | sheep · 綿羊 · ひつじ | A single cute sheep, seen from the front |  |
| `shell` | shell · 貝殼 · かいがら | A single cute shell, seen from the front |  |
| `siumai` | siu mai · 燒賣 · シューマイ | A single cute siu mai, seen from the front |  |
| `skateboard` | skateboard · 滑板 · スケボー | A single cute skateboard in red, seen from the front | 🎨 `--red` `--blue` `--green` `--purple` |
| `skewer` | skewer · 烤肉串 · くしやき | A single cute skewer, seen from the front |  |
| `sled` | sled · 雪橇 · そり | A single cute sled, seen from the front |  |
| `snail` | snail · 蝸牛 · かたつむり | A single cute snail, seen from the front |  |
| `snowman` | snowman · 雪人 · ゆきだるま | A single cute snowman, seen from the front |  |
| `sock` | sock · 襪子 · くつした | A single cute sock in red, seen from the front | 🎨 `--red` `--blue` `--green` `--yellow` |
| `spade` | spade · 小鏟子 · スコップ | A single cute spade, seen from the front |  |
| `spoon` | spoon · 湯匙 · れんげ | A single cute spoon, seen from the front |  |
| `springroll` | spring roll · 春捲 · はるまき | A single cute spring roll, seen from the front |  |
| `squirrel` | squirrel · 松鼠 · リス | A single cute squirrel, seen from the front |  |
| `starfish` | starfish · 海星 · ヒトデ | A single cute starfish, seen from the front |  |
| `steamer` | steamer basket · 蒸籠 · せいろ | A single cute steamer basket, seen from the front |  |
| `strawberry` | strawberry · 草莓 · いちご | A single cute strawberry, seen from the front |  |
| `submarine` | submarine · 潛水艇 · せんすいかん | A single cute submarine, seen from the front |  |
| `suitcase` | suitcase · 行李箱 · スーツケース | A single cute suitcase in blue, seen from the front | 🎨 `--blue` `--red` `--purple` `--green` |
| `sunglasses` | sunglasses · 太陽眼鏡 · サングラス | A single cute sunglasses in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--pink` |
| `teacup` | teacup · 茶杯 · ゆのみ | A single cute teacup, seen from the front |  |
| `teapot` | teapot · 茶壺 · きゅうす | A single cute teapot in white, seen from the front | 🎨 `--white` `--blue` `--brown` `--green` |
| `teddy` | teddy bear · 泰迪熊 · くまのぬいぐるみ | A single cute teddy bear, seen from the front |  |
| `tomato` | tomato · 番茄 · トマト | A single cute tomato, seen from the front |  |
| `toothbrush` | toothbrush · 牙刷 · はブラシ | A single cute toothbrush in blue, seen from the front | 🎨 `--blue` `--pink` `--green` `--yellow` |
| `toytrain` | toy train · 玩具火車 · きしゃのおもちゃ | A single cute toy train in red, seen from the front | 🎨 `--red` `--blue` `--green` `--yellow` |
| `turtle` | turtle · 烏龜 · カメ | A single cute turtle, seen from the front |  |
| `umbrella` | umbrella · 雨傘 · かさ | A single cute umbrella in red, seen from the front | 🎨 `--red` `--blue` `--yellow` `--green` `--pink` `--purple` |
| `wateringcan` | watering can · 澆水壺 · じょうろ | A single cute watering can in green, seen from the front | 🎨 `--green` `--blue` `--red` `--yellow` |
| `watermelon` | watermelon · 西瓜 · すいか | A single cute watermelon, seen from the front |  |
| `whale` | whale · 鯨魚 · クジラ | A single cute whale, seen from the front |  |

## UI art

`art/ui/`: `xiaoli.svg` / `xiaoli-sleep.svg` (小栗, the round hedgehog with a red scarf, explorer hat and
magnifying glass), `chest.svg` / `chest-open.svg`, `lantern.svg`, `grain.png`. The home-screen icon is
`icons/apple-touch-icon.png` (180 × 180) and `icons/icon-512.png`: a little treasure chest on a painted hill.
UI art is not listed by the art manifest; replace those files directly (same names and sizes).
