// Author tool: writes levels/level-NN.json from the STEP 4 tables, checking every picture with the
// generator and re-rolling target sets that can't be placed.
// Run: node tools/make-levels.mjs [from] [to] [--force]   (levels 1–4 are kept unless --force)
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
const ALL_ENVS = ['restaurant', 'beach', 'hokkaido', 'nightmarket', 'station', 'farm', 'forest', 'park', 'home', 'harbour'];
const DARK = /night|snow|evening|dusk/;
const REL_WEIGHT = { behind: 3, between: 3, under: 3, in: 2, on: 2, next_to: 1 };

/** Split `total` objects into tasks for this island. Returns [{kind, count}] (kind: name|count|color|size|relation). */
function taskPlan(level, total, r) {
  const island = Math.floor((level - 1) / 5);
  const plan = [];
  const push = (kind, count = 1) => plan.push({ kind, count });
  if (island <= 1) { for (let i = 0; i < total; i++) push('name'); return plan; }
  let left = total;
  const counts = (k, max) => { for (let i = 0; i < k && left > 1; i++) { const c = Math.min(left - (i < k - 1 ? 2 : 0), 2 + r.int(max - 1)); if (c < 2) break; push('count', c); left -= c; } };
  if (island === 2) { counts(2 + r.int(3), 5); }
  else if (island === 3) { counts(1, 3); for (let i = 0; i < 3 && left > 0; i++, left--) push('color'); for (let i = 0; i < 2 && left > 0; i++, left--) push('size'); }
  else if (island === 4) { counts(2, 4); for (let i = 0; i < 5 && left > 0; i++) { const c = left > 3 && r() < 0.35 ? 2 : 1; push('relation', c); left -= c; } }
  else { counts(3, 6); for (let i = 0; i < 2 && left > 0; i++, left--) push('color'); if (left > 0) { push('size'); left--; } for (let i = 0; i < 4 && left > 0; i++) { const c = left > 3 && r() < 0.35 ? 2 : 1; push('relation', c); left -= c; } }
  while (left-- > 0) push('name');
  return plan;
}

function envRelations(env) {
  const m = new Map();
  for (const s of env.slots) for (const rel of s.relations || []) {
    const k = JSON.stringify(rel);
    if (!m.has(k)) m.set(k, { rel, slots: [] });
    m.get(k).slots.push(s);
  }
  return [...m.values()].filter(x => !['sky'].includes(x.rel.anchor));
}

function buildTasks(plan, pool, env, r, used) {
  const ordered = r.shuffle(pool).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0));
  const taken = new Set();
  const take = (ok) => { const o = ordered.find(x => !taken.has(x.id) && ok(x)); if (o) taken.add(o.id); return o; };
  const rels = r.shuffle(envRelations(env));
  const usedRel = new Set();
  const tasks = [];
  for (const step of plan) {
    if (step.kind === 'relation') {
      const weighted = rels.filter(x => !usedRel.has(JSON.stringify(x.rel))).sort((a, b) => (REL_WEIGHT[b.rel.type] || 0) - (REL_WEIGHT[a.rel.type] || 0) + (r() - 0.5) * 2.5);
      let done = false;
      for (const cand of weighted) {
        if (step.count > 1 && ['behind', 'between', 'in'].includes(cand.rel.type)) continue;
        const o = take(x => cand.slots.filter(s => x.categories.includes(s.surface)).length >= step.count + 1 || (step.count === 1 && cand.slots.some(s => x.categories.includes(s.surface))));
        if (!o) continue;
        usedRel.add(JSON.stringify(cand.rel));
        tasks.push({ find: o.id, ...(step.count > 1 ? { count: step.count } : {}), relation: cand.rel });
        done = true; break;
      }
      if (!done) { const o = take(() => true); if (o) tasks.push({ find: o.id }); }
    } else if (step.kind === 'color') {
      const o = take(x => x.colorable) || take(() => true);
      if (o) tasks.push(o.colorable ? { find: o.id, color: r.pick(o.colors) } : { find: o.id });
    } else if (step.kind === 'size') {
      const o = take(() => true);
      if (o) tasks.push({ find: o.id, size: r() < 0.6 ? 'big' : 'small' });
    } else if (step.kind === 'count') {
      const o = take(() => true);
      if (o) tasks.push({ find: o.id, count: step.count });
    } else {
      const o = take(() => true);
      if (o) tasks.push({ find: o.id });
    }
  }
  return tasks;
}

function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const nums = args.filter(a => /^\d+$/.test(a)).map(Number);
  const [from, to] = nums.length === 2 ? nums : nums.length === 1 ? [1, nums[0]] : [1, 30];
  const objects = Object.fromEntries(read('data/objects.json').objects.map(o => [o.id, o]));
  const envs = Object.fromEntries(ALL_ENVS.map(e => [e, read(`data/environments/${e}.json`)]));
  const used = {};  // spread target choices across the whole game
  for (let level = from; level <= to; level++) {
    const file = path.join(ROOT, `levels/level-${String(level).padStart(2, '0')}.json`);
    if (fs.existsSync(file) && level <= 4 && !force) { for (const p of read(path.relative(ROOT, file)).pictures) for (const t of p.tasks) used[t.find] = (used[t.find] || 0) + 1; continue; }
    const isl = ISLANDS[Math.floor((level - 1) / 5)];
    const lv = { level, chapter: Math.floor((level - 1) / 5) + 1, tray: isl.tray, difficulty: difficultyFor(level), pictures: [] };
    const rng = makeRng(level * 7919);
    let combos;
    if (level <= 4) combos = PHASE1_ENVS;
    else {
      combos = ALL_ENVS.flatMap(e => envs[e].variants.map(v => [e, v]));
      if (level >= 26) combos = combos.filter(([, v]) => DARK.test(v)).concat(combos.filter(([, v]) => DARK.test(v)), combos); // night & snow first
    }
    const order = [];
    for (const c of rng.shuffle(combos)) { if (order.length < 4 && !order.some(o => o[0] === c[0])) order.push(c); }
    for (let i = 0; i < 10; i++) {
      const [env, variant] = i < 4 ? order[i] : rng.pick(combos);
      let pic = null;
      for (let attempt = 0; attempt < 60 && !pic; attempt++) {
        const seed = level * 1000 + i * 37 + attempt * 101 + 1;
        const r = makeRng(seed);
        const pool = Object.values(objects).filter(o => !o.bonus && o.envs.includes(env) && envs[env].slots.some(s => o.categories.includes(s.surface)));
        const n = OBJECT_COUNTS[level - 1];
        const tasks = level <= 4
          ? r.shuffle(pool).sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0)).slice(0, n).map(o => ({ find: o.id }))
          : buildTasks(taskPlan(level, n, r), pool, envs[env], r, used);
        if (tasks.reduce((a, t) => a + (t.count || 1), 0) !== n) continue;
        const spec = { env, variant, seed, tasks, ...(i === 9 ? { coin: true } : {}) };
        const out = generatePicture({ picture: spec, level: lv, index: i, objects, env: envs[env] });
        const short = out.warnings.map(w => /^placed (\d+)\/(\d+)/.exec(w)).find(m => m && +m[1] < +m[2] * 0.92);
        if (short || out.warnings.some(w => w.startsWith('no free slot'))) { if (attempt > 57) console.warn(level, i, env, out.warnings, JSON.stringify(tasks)); continue; }
        pic = spec;
        tasks.forEach(t => { used[t.find] = (used[t.find] || 0) + 1; });
      }
      if (!pic) throw new Error(`level ${level} picture ${i + 1}: could not build`);
      lv.pictures.push(pic);
    }
    fs.writeFileSync(file, JSON.stringify(lv, null, 1) + '\n');
    const kinds = {};
    for (const p of lv.pictures) for (const t of p.tasks) { const k = t.relation ? 'rel:' + t.relation.type : t.color ? 'color' : t.size ? 'size' : (t.count || 1) > 1 ? 'count' : 'name'; kinds[k] = (kinds[k] || 0) + 1; }
    console.log('wrote', path.relative(ROOT, file), JSON.stringify(kinds));
  }
  writeIndex();
}
export function writeIndex() {
  const levels = fs.readdirSync(path.join(ROOT, 'levels')).map(f => /^level-(\d+)\.json$/.exec(f)).filter(Boolean).map(m => +m[1]).sort((a, b) => a - b);
  fs.writeFileSync(path.join(ROOT, 'levels/index.json'), JSON.stringify({ levels }) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
