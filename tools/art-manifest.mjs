// Lists which art is still SVG and which has a raster drop-in (.webp/.png next to the .svg),
// and writes data/art-manifest.json so the game prefers the raster file. Run: node tools/art-manifest.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const svgs = walk('art').filter(f => f.endsWith('.svg') && !f.startsWith(path.join('art', 'ui'))).sort();
const raster = {};
const rows = [];
for (const svg of svgs) {
  const base = svg.slice(0, -4);
  const hit = ['.webp', '.png'].map(x => base + x).find(f => fs.existsSync(path.join(ROOT, f)));
  const key = svg.split(path.sep).join('/');
  if (hit) raster[key] = hit.split(path.sep).join('/');
  rows.push([key, hit ? 'raster ✓ ' + path.basename(hit) : 'svg']);
}
fs.writeFileSync(path.join(ROOT, 'data/art-manifest.json'), JSON.stringify({ raster }, null, 1) + '\n');
const w = Math.max(...rows.map(r => r[0].length));
for (const [f, s] of rows) console.log(f.padEnd(w + 2), s);
console.log(`\n${Object.keys(raster).length} of ${rows.length} assets have raster replacements. Wrote data/art-manifest.json`);
