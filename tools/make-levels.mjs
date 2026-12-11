// Author tool: writes levels/level-NN.json from the STEP 4 tables, checking every picture with the
// generator and re-rolling target sets that can't be placed. Run: node tools/make-levels.mjs [maxLevel]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatePicture } from '../js/generator.js';
import { makeRng } from '../js/util.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const OBJECT_COUNTS = [5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10, 10, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const ISLANDS = [
  { tray: 'picture+word', scale: [1.0, 0.85], occ: 0.0, decoys: 'none' },
  { tray: 'picture', scale: [0.85, 0.7], occ: 0.2, decoys: 'some' },
  { tray: 'count', scale: [0.7, 0.6], occ: 0.25, decoys: 'some' },
  { tray: 'voice', scale: [0.6, 0.5], occ: 0.3, decoys: 'similar' },
  { tray: 'voice', scale: [0.5, 0.4], occ: 0.4, decoys: 'similar', camouflage: true },
  { tray: 'voice', scale: [0.4, 0.35], occ: 0.45, decoys: 'similar', camouflage: true },
];
function fillerRange(level) {
  const seg = (l0, l1, f0, f1) => { const t0 = (level - l0) / (l1 - l0 + 1), t1 = (level - l0 + 1) / (l1 - l0 + 1); return [Math.round(f0 + (f1 - f0) * t0), Math.round(f0 + (f1 - f0) * t1)]; };
  if (level <= 3) return seg(1, 3, 10, 20);
  if (level <= 9) return seg(4, 9, 25, 45);
  if (level <= 20) return seg(10, 20, 60, 100);
  return seg(21, 30, 100, 140);
}
export function difficultyFor(level) {
  const isl = ISLANDS[Math.floor((level - 1) / 5)];
  const k = (level - 1) % 5;
  const s = isl.scale[0] + (isl.scale[1] - isl.scale[0]) * (k / 4);
  return {
    scale: [+s.toFixed(3), +(s * 0.94).toFixed(3)],
    fillers: fillerRange(level),
    overlap: level <= 3 ? 0 : level <= 5 ? 0.08 : level <= 10 ? 0.15 : 0.3,
    maxOcclusion: level <= 3 ? 0 : level <= 5 ? 0.1 : isl.occ,
    decoys: isl.decoys,
    camouflage: !!isl.camouflage,
  };
}

const PHASE1_ENVS = [['restaurant', 'day'], ['beach', 'morning'], ['hokkaido', 'day'], ['restaurant', 'evening'], ['beach', 'sunset'], ['hokkaido', 'dusk'], ['beach', 'night'], ['hokkaido', 'night']];

function main() {
  const maxLevel = +(process.argv[2] || 4);
  const objects = Object.fromEntries(read('data/objects.json').objects.map(o => [o.id, o]));
  const envs = Object.fromEntries(['restaurant', 'beach', 'hokkaido'].map(e => [e, read(`data/environments/${e}.json`)]));
  const used = {};  // spread target choices across the whole game
  for (let level = 1; level <= maxLevel; level++) {
    const isl = ISLANDS[Math.floor((level - 1) / 5)];
    const lv = { level, chapter: Math.floor((level - 1) / 5) + 1, tray: isl.tray, difficulty: difficultyFor(level), pictures: [] };
    const rng = makeRng(level * 7919);
    const order = rng.shuffle(PHASE1_ENVS).slice(0, 4);
    for (let i = 0; i < 10; i++) {
      const [env, variant] = i < 4 ? order[i] : rng.pick(PHASE1_ENVS);
      let pic = null;
      for (let attempt = 0; attempt < 40 && !pic; attempt++) {
        const seed = level * 1000 + i * 37 + attempt * 101 + 1;
        const r = makeRng(seed);
        const pool = Object.values(objects).filter(o => !o.bonus && o.envs.includes(env));
        const byUse = r.shuffle(pool).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0));
        const n = OBJECT_COUNTS[level - 1];
        const tasks = byUse.slice(0, n).map(o => ({ find: o.id }));
        const spec = { env, variant, seed, tasks, ...(i === 9 ? { coin: true } : {}) };
        const out = generatePicture({ picture: spec, level: lv, index: i, objects, env: envs[env] });
        if (out.warnings.some(w => w.startsWith('no free slot'))) { if (attempt > 35) console.warn(level, i, env, out.warnings); continue; }
        pic = spec;
        tasks.forEach(t => { used[t.find] = (used[t.find] || 0) + 1; });
      }
      if (!pic) throw new Error(`level ${level} picture ${i + 1}: could not build`);
      lv.pictures.push(pic);
    }
    const file = path.join(ROOT, `levels/level-${String(level).padStart(2, '0')}.json`);
    fs.writeFileSync(file, JSON.stringify(lv, null, 1) + '\n');
    console.log('wrote', path.relative(ROOT, file));
  }
  writeIndex();
}
export function writeIndex() {
  const levels = fs.readdirSync(path.join(ROOT, 'levels')).map(f => /^level-(\d+)\.json$/.exec(f)).filter(Boolean).map(m => +m[1]).sort((a, b) => a - b);
  fs.writeFileSync(path.join(ROOT, 'levels/index.json'), JSON.stringify({ levels }) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
