// Builds every picture of every level with the real generator and checks the STEP 3/4 rules.
// Run: node tools/validate.mjs        (exit code 1 if there are problems; must pass before each push)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatePicture, visibleFraction, hitShape, relMatches } from '../js/generator.js';
import { OBJECT_COUNTS } from './make-levels.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const problems = [];
const bad = (where, msg) => problems.push([where, msg]);

const objects = Object.fromEntries(read('data/objects.json').objects.map(o => [o.id, o]));
const colors = read('data/colors.json').colors;
const langs = ['en', 'zh', 'ja'].filter(l => exists(`lang/${l}.json`)).map(l => read(`lang/${l}.json`));
const envs = {};
for (const f of fs.readdirSync(path.join(ROOT, 'data/environments'))) { const e = read(`data/environments/${f}`); envs[e.id] = e; }

// ── data integrity ──
for (const o of Object.values(objects)) {
  if (!exists(o.art)) bad(`object ${o.id}`, `missing art ${o.art}`);
  for (const L of langs) if (!o.names[L.lang]) bad(`object ${o.id}`, `no ${L.lang} name`);
  if (L_has(langs, 'ja') && o.counter?.ja && !read('lang/ja.json').counters?.[o.counter.ja]) bad(`object ${o.id}`, `ja counter ${o.counter.ja} has no reading table`);
  for (const c of o.colors || []) if (!colors[c]) bad(`object ${o.id}`, `unknown colour ${c}`);
  for (const e of o.envs) if (!envs[e]) bad(`object ${o.id}`, `unknown env ${e}`);
}
function L_has(ls, code) { return ls.some(l => l.lang === code); }
for (const c of Object.keys(colors)) for (const L of langs) if (!colors[c].names[L.lang]) bad(`colour ${c}`, `no ${L.lang} name`);
const SAY_KEYS = ['find', 'count', 'color', 'relation', 'found', 'countFound', 'countDone', 'thatsA', 'lookCarefully', 'hint_on', 'hint_under', 'hint_in', 'hint_next_to', 'hint_here', 'hint_circle', 'hint_behind', 'hint_between', 'countRelation', 'countBetween', 'relationBetween', 'size', 'chest', 'stickers', 'coinSticker', 'pictureDone', 'wonLevel', 'locked', 'soon', 'bye', 'welcome', 'intro', 'explore', 'great', 'coin'];
for (const L of langs) {
  for (const k of SAY_KEYS) if (!L.say[k]) bad(`lang ${L.lang}`, `missing sentence "${k}"`);
  for (const r of ['under', 'on', 'in', 'behind', 'next_to', 'between']) if (!L.relations?.[r]) bad(`lang ${L.lang}`, `missing relation word "${r}"`);
  if (!L.numbers || L.numbers.length < 11) bad(`lang ${L.lang}`, 'needs number words 0–10');
  for (const k of ['big', 'small']) if (!L.sizes?.[k]) bad(`lang ${L.lang}`, `missing size word "${k}"`);
  for (const k of ['stickerBook', 'coins', 'chestSets']) if (!L.ui?.[k]) bad(`lang ${L.lang}`, `missing ui word "${k}"`);
}
for (const e of Object.values(envs)) {
  for (const v of e.variants) if (!exists(`art/scenes/${e.id}/${v}.svg`)) bad(`env ${e.id}`, `missing background ${v}`);
  if (e.front) for (const v of e.variants) if (!exists(`art/scenes/${e.id}/${v}-front.svg`)) bad(`env ${e.id}`, `missing foreground layer ${v}-front`);
  if ((e.zones || []).length < 6) bad(`env ${e.id}`, `only ${(e.zones || []).length} scatter zones (want 6–12)`);
  const anchors = new Set(e.anchors.map(a => a.id));
  for (const a of e.anchors) for (const L of langs) if (!a.names[L.lang]) bad(`env ${e.id}`, `anchor ${a.id} has no ${L.lang} name`);
  for (const s of [...e.slots, ...(e.zones || [])]) for (const r of s.relations || []) for (const a of [r.anchor, r.anchor2].filter(Boolean)) if (!anchors.has(a)) bad(`env ${e.id}`, `${s.id} points at unknown anchor ${a}`);
  if (e.slots.length < 40) bad(`env ${e.id}`, `only ${e.slots.length} slots (want 40–80)`);
}

// ── art manifest (painted drop-ins) and ambient motion ──
const manifest = exists('data/art-manifest.json') ? read('data/art-manifest.json') : { raster: {} };
for (const [svg, r] of Object.entries(manifest.raster || {})) if (!exists(r)) bad('art manifest', `${svg} → ${r} is missing (re-run node tools/art-manifest.mjs)`);
for (const [id, byColor] of Object.entries(manifest.colors || {})) {
  if (!objects[id]) bad('art manifest', `colour variant for unknown object ${id}`);
  for (const [c, f] of Object.entries(byColor)) { if (!(objects[id]?.colors || []).includes(c)) bad('art manifest', `${f}: ${id} has no colour ${c}`); if (!exists(f)) bad('art manifest', `${f} is missing`); }
}
const AMBIENT = ['cloud', 'steam', 'lantern', 'waves', 'bubbles', 'fireflies', 'snow', 'rain', 'leaves'];
for (const e of Object.values(envs)) for (const a of e.ambient || []) {
  if (!AMBIENT.includes(a.type)) bad(`env ${e.id}`, `unknown ambient type ${a.type}`);
  for (const v of a.variants || []) if (!e.variants.includes(v)) bad(`env ${e.id}`, `ambient ${a.type} names unknown variant ${v}`);
}

// ── every picture ──
const levelFiles = fs.readdirSync(path.join(ROOT, 'levels')).filter(f => /^level-\d+\.json$/.test(f)).sort();
const index = read('levels/index.json').levels;
let pictures = 0, maxPlaced = 0, genMs = 0;
const MAX_ZOOM_SCALE = 4 * Math.min(1024 / 2732, 600 / 2048); // smallest iPad-ish viewport at 4×
for (const f of levelFiles) {
  const lv = read(`levels/${f}`);
  const L = lv.level;
  if (!index.includes(L)) bad(`level ${L}`, 'not listed in levels/index.json');
  if (lv.pictures.length !== 10) bad(`level ${L}`, `has ${lv.pictures.length} pictures, needs 10`);
  const combos = new Set(lv.pictures.map(p => p.env + '/' + p.variant));
  if (combos.size < 4) bad(`level ${L}`, `only ${combos.size} environment/variant combos (need ≥ 4)`);
  lv.pictures.forEach((pic, i) => {
    pictures++;
    const where = `level ${L} pic ${i + 1}`;
    const env = envs[pic.env];
    if (!env) return bad(where, `unknown env ${pic.env}`);
    if (!env.variants.includes(pic.variant)) bad(where, `unknown variant ${pic.variant}`);
    const total = pic.tasks.reduce((a, t) => a + (t.count || 1), 0);
    if (total !== OBJECT_COUNTS[L - 1]) bad(where, `${total} objects to find, table says ${OBJECT_COUNTS[L - 1]}`);
    const keys = new Set();
    for (const t of pic.tasks) {
      if (!objects[t.find]) bad(where, `unknown object ${t.find}`);
      if (t.color && !(objects[t.find]?.colors || []).includes(t.color)) bad(where, `${t.find} has no colour ${t.color}`);
      if ((t.count || 1) > 6) bad(where, `count ${t.count} > 6`);
      for (const a of t.relation ? [t.relation.anchor, t.relation.anchor2].filter(Boolean) : []) if (!env.anchors.some(x => x.id === a)) bad(where, `relation anchor ${a} not in ${env.id}`);
      if (t.size && !['big', 'small'].includes(t.size)) bad(where, `unknown size ${t.size}`);
      if (keys.has(t.find)) bad(where, `two tasks for the same object (${t.find})`);
      keys.add(t.find);
    }
    const t0 = performance.now();
    const out = generatePicture({ picture: pic, level: lv, index: i, objects, env });
    genMs = Math.max(genMs, performance.now() - t0);
    maxPlaced = Math.max(maxPlaced, out.placements.length);
    for (const w of out.warnings) {
      const m = /^placed (\d+)\/(\d+) fillers/.exec(w);
      if (!m) bad(where, w);
      else if (+m[1] < +m[2] * 0.9) bad(where, `busyness: only ${m[1]} of ${m[2]} fillers fit`);
    }
    const P = out.placements;
    // uniqueness rules
    out.tasks.forEach((t, ti) => {
      const mine = P.filter(p => p.role === 'target' && p.task === ti);
      if (mine.length !== t.count) bad(where, `task ${t.find}: ${mine.length} placed, wants ${t.count}`);
      const same = P.filter(p => p.id === t.find && (!t.color || p.color === t.color));
      const placeRels = (p) => (p.slot ? env.slots.find(s => s.id === p.slot)?.relations : env.zones.find(z => z.id === p.zone)?.relations) || [];
      const matching = t.relation ? same.filter(p => placeRels(p).some(r => relMatches(r, t.relation))) : same;
      if (!t.size && matching.length !== t.count) bad(where, `uniqueness: ${matching.length} × ${t.color || ''} ${t.find}${t.relation ? ' ' + t.relation.type + ' ' + t.relation.anchor : ''} in scene, task wants exactly ${t.count}`);
      if (t.size) {
        const others = same.filter(p => !mine.includes(p));
        const tw = mine[0]?.w || 0;
        const clash = t.size === 'big' ? others.some(p => p.w > tw / 1.3) : others.some(p => p.w < tw * 1.3);
        if (clash) bad(where, `size: the ${t.size} ${t.find} is not clearly the ${t.size === 'big' ? 'biggest' : 'smallest'}`);
      }
    });
    // occlusion + reachability
    const maxOcc = lv.difficulty?.maxOcclusion ?? 0;
    for (const p of P.filter(q => q.role === 'target')) {
      const vis = visibleFraction(p, P, objects, out.front);
      const task = out.tasks[p.task];
      if (task.relation?.type === 'behind' && visibleFraction(p, [], objects, out.front) >= 0.999) bad(where, `${p.id} is "behind" ${task.relation.anchor} but nothing hides it`);
      if (vis < 1 - maxOcc - 1e-9) bad(where, `${p.id} only ${(vis * 100).toFixed(0)}% visible (max occlusion ${maxOcc})`);
      const e = hitShape(p, objects[p.id]);
      const [W, H] = out.size;
      if (e.cx < 0 || e.cx > W || e.cy < 0 || e.cy > H) bad(where, `${p.id} centre is outside the scene`);
      if (Math.min(e.rx, e.ry) * 2 * MAX_ZOOM_SCALE < 20) bad(where, `${p.id} is too small to see even at 4× zoom`);
    }
  });
}

if (!problems.length) {
  console.log(`✔ validate: ${levelFiles.length} levels, ${pictures} pictures, ${Object.keys(objects).length} objects, ${Object.keys(envs).length} environments, ${langs.length} language(s) — no problems. Busiest picture: ${maxPlaced} objects; slowest build ${genMs.toFixed(0)} ms.`);
} else {
  const w = Math.max(...problems.map(p => p[0].length));
  console.log(`✖ validate: ${problems.length} problem(s)\n`);
  console.log('WHERE'.padEnd(w + 2) + 'PROBLEM');
  for (const [where, msg] of problems) console.log(where.padEnd(w + 2) + msg);
  process.exit(1);
}
