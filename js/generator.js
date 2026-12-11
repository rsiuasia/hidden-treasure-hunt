// Builds one picture from its spec: targets first (honouring relations), then decoys, then fillers.
// Pure and deterministic: the same spec + seed always gives the same picture.
// Shared by the game (js/hunt.js) and the validator (tools/validate.mjs).
import { makeRng, clamp, lerp, pointInPoly } from './util.js';

const PLACEMENT_TAGS = ['ground', 'table', 'shelf', 'water', 'sky', 'roof', 'ice', 'sill', 'tank', 'underwater', 'tree', 'bench'];
export const SIZE_FACTOR = { big: 1.45, small: 0.65 };
const MIN_TARGET_W = 45; // scene px: even thin things stay tappable and visible at 4× zoom

/** Resolve a difficulty value that may be a number or a [first, last] ramp over pictures 1–10. */
export function ramp(v, index, count = 10) {
  if (Array.isArray(v)) return lerp(v[0], v[1], count > 1 ? index / (count - 1) : 0);
  return v;
}

/** The object's visible hit shape (ellipse) in scene pixels. */
export function hitShape(p, obj) {
  const h = obj.hit || { cx: 0.5, cy: 0.62, rx: 0.42, ry: 0.36 };
  const top = p.y - 0.93 * p.h;
  return {
    cx: p.x + (h.cx - 0.5) * p.w * (p.flip ? -1 : 1),
    cy: top + h.cy * p.h,
    rx: h.rx * p.w,
    ry: h.ry * p.h,
  };
}

const inEllipse = (x, y, e) => ((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2 <= 1;

/** The environment's foreground layer (things can hide behind it) in scene pixels, or null. */
export function frontLayer(env) {
  if (!env.front) return null;
  const [W, H] = env.size;
  return { z: env.front.depth * 10000 + 9999.5, shapes: env.front.shapes.map(s => s.map(([x, y]) => [x * W, y * H])) };
}

/** Fraction (0..1) of p's hit ellipse not covered by placements (or the foreground layer) drawn in front of it. */
export function visibleFraction(p, all, objects, front = null) {
  const e = hitShape(p, objects[p.id]);
  const ahead = all.filter(q => q !== p && q.z > p.z).map(q => hitShape(q, objects[q.id]));
  const shapes = front && front.z > p.z ? front.shapes : [];
  let total = 0, seen = 0;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const x = e.cx + (i / 3.5) * e.rx, y = e.cy + (j / 3.5) * e.ry;
    if (!inEllipse(x, y, e)) continue;
    total++;
    if (!ahead.some(f => inEllipse(x, y, f)) && !shapes.some(sh => pointInPoly(x, y, sh))) seen++;
  }
  return total ? seen / total : 1;
}

/** Does a slot/zone relation satisfy a task relation? */
export const relMatches = (r, want) => r.type === want.type && r.anchor === want.anchor && (r.anchor2 || null) === (want.anchor2 || null);

/** Circle-approx overlap amount between two placements: 0 = apart, 1 = same centre. */
function overlap(a, b, objects) {
  const ea = hitShape(a, objects[a.id]), eb = hitShape(b, objects[b.id]);
  const ra = (ea.rx + ea.ry) / 2, rb = (eb.rx + eb.ry) / 2;
  const d = Math.hypot(ea.cx - eb.cx, ea.cy - eb.cy);
  return clamp(1 - d / (ra + rb), 0, 1);
}

const placeTags = (o) => o.categories.filter(c => PLACEMENT_TAGS.includes(c));
const meaningTags = (o) => o.categories.filter(c => !PLACEMENT_TAGS.includes(c));
const accepts = (slotOrZone, o) => placeTags(o).some(t => (slotOrZone.accepts || [slotOrZone.surface]).includes(t));

/** Do two tasks describe the same findable identity? */
export function taskKey(t) { return `${t.find}|${t.color || ''}|${t.size || ''}|${t.relation ? t.relation.type + ':' + t.relation.anchor + ':' + (t.relation.anchor2 || '') : ''}`; }

/**
 * @param {object} a
 * @param {object} a.picture   { env, variant, seed, tasks:[{find,count?,color?,size?,relation?}], coin? }
 * @param {object} a.level     level json (difficulty, tray)
 * @param {number} a.index     picture index 0..9
 * @param {object} a.objects   id → object
 * @param {object} a.env       environment json
 * @param {object} [a.opts]    { little: bool, sizeMul, fillerMul }
 * @returns {{ placements: object[], tasks: object[], size: [number, number], front: object|null, warnings: string[] }}
 */
export function generatePicture({ picture, level, index, objects, env, opts = {} }) {
  const [W, H] = env.size;
  const rng = makeRng(picture.seed);
  const d = level.difficulty || {};
  const warnings = [];
  let tasks = picture.tasks.map(t => ({ ...t, count: t.count || 1 }));
  let scale = ramp(d.scale ?? 1, index);
  let fillers = Math.round(ramp(d.fillers ?? 10, index));
  let maxOcc = d.maxOcclusion ?? 0;
  let overlapMax = ramp(d.overlap ?? 0, index);
  if (opts.little) {
    const n = 2 + (picture.seed % 2);
    tasks = tasks.slice(0, n).map(t => ({ find: t.find, count: 1 }));
    scale = 1.2; fillers = 6; maxOcc = 0; overlapMax = 0;
  }
  scale *= opts.sizeMul || 1;
  fillers = Math.round(fillers * (opts.fillerMul || 1));

  const placements = [];
  const slots = env.slots.map(s => ({ ...s, px: s.x * W, py: s.y * H, used: false }));
  const zones = (env.zones || []).map(z => ({ ...z, pts: z.poly.map(([x, y]) => [x * W, y * H]) }));
  const front = frontLayer(env);
  let uid = 0;

  const make = (o, x, y, slotScale, depth, extra) => {
    const w = o.baseSize * W * slotScale * scale * rng.range(0.92, 1.08);
    const p = { uid: `p${uid++}`, id: o.id, x, y, w, h: w, flip: rng() < 0.5, depth, z: depth * 10000 + y, color: null, ...extra };
    return p;
  };
  const sizeOK = (p) => p.x - p.w * 0.45 > 0 && p.x + p.w * 0.45 < W && p.y - p.h > 0;

  // ── 1. targets ──
  const targetIds = new Set();
  tasks.forEach((task, ti) => {
    const o = objects[task.find];
    if (!o) { warnings.push(`unknown object ${task.find}`); return; }
    targetIds.add(o.id);
    const placedHere = [];
    const badSlots = new Set();
    for (let k = 0; k < task.count; k++) {
      let cands = slots.filter(s => !s.used && accepts(s, o) && !badSlots.has(s.id));
      if (task.relation) cands = cands.filter(s => (s.relations || []).some(r => relMatches(r, task.relation)));
      // keep targets apart from each other
      const sizeK = SIZE_FACTOR[task.size] || 1;
      cands = cands.filter(s => placements.every(q => Math.hypot(q.x - s.px, q.y - s.py) > (q.w + o.baseSize * W * scale * sizeK) * 0.55));
      // the foreground layer may hide a target only as much as this level allows ("behind" must hide a bit)
      if (front) cands = cands.filter(s => {
        const probe = { id: o.id, x: s.px, y: s.py, w: o.baseSize * W * s.scale * scale * sizeK, h: o.baseSize * W * s.scale * scale * sizeK, z: s.depth * 10000 + s.py };
        const vis = visibleFraction(probe, [], objects, front);
        return vis >= 1 - maxOcc + 0.04 && (task.relation?.type !== 'behind' || vis < 0.95);
      });
      if (!cands.length) { warnings.push(`no free slot for target ${o.id} (task ${ti + 1}, #${k + 1})`); break; }
      let s;
      if (placedHere.length) {
        // spread counted groups around the scene
        const scored = cands.map(c => ({ c, d: Math.min(...placedHere.map(p => Math.hypot(p.x - c.px, p.y - c.py))) + rng() * 120 }));
        scored.sort((a, b) => b.d - a.d);
        s = scored[Math.min(scored.length - 1, rng.int(3))].c;
      } else s = rng.pick(cands);
      s.used = true;
      let color = task.color || (o.colorable ? rng.pick(o.colors) : null);
      if (!task.color && d.camouflage && o.colorable && s.tone && o.colors.includes(s.tone)) color = s.tone; // blends in
      const p = make(o, s.px, s.py, s.scale, s.depth, { role: 'target', task: ti, inst: k, slot: s.id, color });
      if (task.size) { p.w *= sizeK; p.h *= sizeK; p.size = task.size; }
      if (p.w < MIN_TARGET_W) { p.w = MIN_TARGET_W; p.h = MIN_TARGET_W; }
      if (front) { // the real size can differ from the probe: re-check, try the next spot if needed
        const vis = visibleFraction(p, [], objects, front);
        if (vis < 1 - maxOcc || (task.relation?.type === 'behind' && vis >= 0.999)) { s.used = false; k--; badSlots.add(s.id); if (badSlots.size > 40) break; continue; }
      }
      placements.push(p); placedHere.push(p);
    }
  });

  // Identities that must stay unique: every task's object is kept out of the fillers; colour tasks
  // reserve only that colour. Same-object decoys (other colour, other size, other place) are added
  // on purpose below, under the rules that keep the answer unique.
  const reservedIds = new Set(tasks.filter(t => !t.color).map(t => t.find));
  const reservedColors = new Set(tasks.filter(t => t.color).map(t => `${t.find}|${t.color}`));
  const allowed = (o, color) => !reservedIds.has(o.id) && !(color && reservedColors.has(`${o.id}|${color}`));

  const envPool = Object.values(objects).filter(o => !o.bonus && o.envs.includes(env.id));
  const targets = () => placements.filter(p => p.role === 'target');

  /** Could the two hit ellipses touch? (bounding-box test, safe for wide shapes) */
  const near2 = (a, b) => {
    const ea = hitShape(a, objects[a.id]), eb = hitShape(b, objects[b.id]);
    return Math.abs(ea.cx - eb.cx) < ea.rx + eb.rx && Math.abs(ea.cy - eb.cy) < ea.ry + eb.ry;
  };
  /** Try to place object o (with colour) somewhere free; returns placement or null. */
  const tryPlace = (o, color, role, near, where = null) => {
    const occupied = placements;
    for (let attempt = 0; attempt < 14; attempt++) {
      let x, y, sc, depth, slotId = null, zoneId = null, slotRef = null;
      const freeSlots = slots.filter(s => !s.used && accepts(s, o) && (!where || where(s)));
      if (near) {
        const z = zones.find(zz => zz.id === near.zone);
        if (!z) return null;
        x = near.x + rng.range(-1, 1) * near.w * 0.9; y = near.y + rng.range(-0.25, 0.25) * near.w;
        if (!pointInPoly(x, y, z.pts)) continue;
        sc = near.sc; depth = z.depth; zoneId = z.id;
      } else if (freeSlots.length && (attempt < 6 && rng() < 0.65)) {
        slotRef = rng.pick(freeSlots);
        x = slotRef.px; y = slotRef.py; sc = slotRef.scale; depth = slotRef.depth; slotId = slotRef.id;
      } else {
        const zs = zones.filter(z => accepts(z, o) && (!where || where(z)));
        if (!zs.length) return null;
        const z = rng.pick(zs);
        const xs = z.pts.map(p => p[0]), ys = z.pts.map(p => p[1]);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        x = rng.range(x0, x1); y = rng.range(y0, y1);
        if (!pointInPoly(x, y, z.pts)) continue;
        sc = lerp(z.scale[0], z.scale[1], y1 > y0 ? (y - y0) / (y1 - y0) : 0.5); depth = z.depth; zoneId = z.id;
      }
      const p = make(o, x, y, sc, depth, { role, color, slot: slotId, zone: zoneId });
      if (near?.w0) { p.w = near.w0; p.h = near.w0; }
      if (!sizeOK(p)) continue;
      // overlap rules: other non-targets may overlap a little (per level); targets stay clear enough
      let ok = true;
      for (const q of occupied) {
        const ov = overlap(p, q, objects);
        if (q.role === 'target' || q.role === 'coin' ? ov > Math.max(overlapMax, maxOcc * 0.8) : ov > Math.max(overlapMax, near ? 0.35 : 0)) { ok = false; break; }
      }
      if (!ok) continue;
      if (p.z > 0) {
        const trial = placements.concat(p);
        for (const t of targets()) {
          if (t.z < p.z && near2(p, t) && visibleFraction(t, trial, objects, front) < 1 - maxOcc) { ok = false; break; }
        }
      }
      if (!ok) continue;
      if (slotRef) slotRef.used = true;
      placements.push(p);
      return p;
    }
    return null;
  };

  /** Place a same-object decoy with a fixed width (size tasks), away from every relation-free slot rule. */
  function tryPlaceSized(o, color, w0) {
    const freeish = slots.filter(s => !s.used && accepts(s, o));
    for (let a = 0; a < 8 && freeish.length; a++) {
      const s = rng.pick(freeish);
      const p = tryPlace(o, color, 'decoy', { zone: s.region, x: s.px, y: s.py, w: 0.0001, sc: s.scale, w0 }, null);
      if (p) return p;
    }
    return null;
  }

  // ── 2. decoys ──
  const decoyMode = opts.little ? 'none' : (d.decoys || 'none');
  if (decoyMode !== 'none') {
    const n = decoyMode === "similar" ? Math.min(tasks.length * 2, 18) : Math.ceil(tasks.length / 2);
    const tObjs = tasks.map(t => objects[t.find]).filter(Boolean);
    for (let i = 0; i < n; i++) {
      const t = tasks[i % tasks.length], o = objects[t.find];
      if (!o) continue;
      let cand = null, color = null;
      if (decoyMode === 'similar' && t.color && o.colorable) {
        const others = o.colors.filter(c => c !== t.color);
        if (others.length) { cand = o; color = rng.pick(others); }
      }
      // same object, clearly another size: "the big ball" next to small balls
      if (decoyMode === 'similar' && t.size && i < tasks.length) {
        const tp = placements.find(q => q.role === 'target' && q.task === tasks.indexOf(t));
        if (tp) { const w0 = tp.w / SIZE_FACTOR[t.size] * (t.size === 'big' ? 0.7 : 1.5); tryPlaceSized(o, o.colorable ? rng.pick(o.colors) : null, w0); }
        continue;
      }
      // same object somewhere else: "the cat under the table" while another cat sits on the sofa
      if (decoyMode === 'similar' && t.relation && i < tasks.length) {
        tryPlace(o, o.colorable ? rng.pick(o.colors) : null, 'decoy', null, z => !(z.relations || []).some(r => relMatches(r, t.relation)));
        continue;
      }
      if (!cand) {
        const tags = meaningTags(o);
        const pool = envPool.filter(q => q.id !== o.id && !tObjs.includes(q) && meaningTags(q).some(c => tags.includes(c)));
        if (!pool.length) continue;
        cand = rng.pick(pool);
        color = cand.colorable ? rng.pick(cand.colors) : null;
      }
      if (!allowed(cand, color)) continue;
      tryPlace(cand, color, 'decoy');
    }
  }

  // ── 3. bonus coin (treasure picture) ──
  if (picture.coin && !opts.little && objects.coin) tryPlace(objects.coin, null, 'coin');

  // ── 4. fillers (some in little clusters) ──
  const fillPool = envPool.filter(o => !reservedIds.has(o.id));
  let last = null, guard = 0;
  let placedFillers = 0;
  while (placedFillers < fillers && guard++ < fillers * 6) {
    let o, color, p = null;
    if (last && last.zone && rng() < 0.3) {
      o = objects[last.id]; color = last.color;
      if (allowed(o, color)) p = tryPlace(o, color, 'filler', { zone: last.zone, x: last.x, y: last.y, w: last.w, sc: last.w / (o.baseSize * W * scale) });
    }
    if (!p) {
      o = rng.pick(fillPool);
      if (!o) break;
      color = o.colorable ? rng.pick(o.colors) : null;
      if (!allowed(o, color)) continue;
      p = tryPlace(o, color, 'filler');
    }
    if (p) { placedFillers++; last = p; }
  }
  if (placedFillers < fillers) warnings.push(`placed ${placedFillers}/${fillers} fillers`);

  placements.sort((a, b) => a.z - b.z);
  return { placements, tasks, size: [W, H], front, warnings };
}
