// Shared helpers for painting environment backgrounds and sampling their slots/zones.
import { write, dk, rng } from './common.mjs';

export const W = 2732, H = 2048;
export const svgOpen = (defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">`;
export const svgClose = '</g></svg>\n';
export const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const rg = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
export const pp = (c, w = 6) => `fill="${c}" stroke="${dk(c, 0.22)}" stroke-width="${w}"`;
export const ell = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 2 * Math.PI) * rx, cy + Math.sin(i / n * 2 * Math.PI) * ry]);
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const stars = (r, n, y1) => Array.from({ length: n }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * y1).toFixed(0)}" r="${(2 + r() * 4).toFixed(1)}" fill="#FFF6D0" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`).join('');
export const polyD = (pts) => 'M' + pts.map(p => p.map(v => v.toFixed(0)).join(' ')).join(' L') + 'Z';

export function inPoly(x, y, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}

/**
 * Sample slots inside each region and export regions as scatter zones.
 * Region: { id, surface, depth, n, gap?, poly, scale:[back,front], rel, anchor, anchor2?, area, tone?, slotsOnly? }
 */
export function buildData(env, regions, anchors, seed) {
  const r = rng(seed);
  const slots = [], zones = [];
  let k = 0;
  for (const reg of regions) {
    const xs = reg.poly.map(p => p[0]), ys = reg.poly.map(p => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scaleAt = (y) => { const t = y1 > y0 ? (y - y0) / (y1 - y0) : 0.5; return +(reg.scale[0] + (reg.scale[1] - reg.scale[0]) * t).toFixed(2); };
    const rel = { type: reg.rel, anchor: reg.anchor, ...(reg.anchor2 ? { anchor2: reg.anchor2 } : {}) };
    const pts = [];
    for (let tries = 0; tries < 4000 && pts.length < reg.n; tries++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      if (!inPoly(x, y, reg.poly)) continue;
      const minD = (reg.gap || 170) * scaleAt(y);
      if (pts.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.6) < minD)) continue;
      pts.push([x, y]);
    }
    for (const [x, y] of pts) {
      k++;
      slots.push({
        id: `s${k}`, x: +(x / W).toFixed(4), y: +(y / H).toFixed(4), scale: scaleAt(y), depth: reg.depth,
        surface: reg.surface, region: reg.id, area: reg.area,
        relations: [rel],
        accepts: [reg.surface],
        ...(reg.tone ? { tone: reg.tone } : {}),
      });
    }
    // "behind" / "in" regions are spots only: crowds must not pile up behind foreground pieces
    if (!reg.slotsOnly) zones.push({ id: reg.id, surface: reg.surface, depth: reg.depth, scale: reg.scale, area: reg.area,
      relations: [rel], ...(reg.tone ? { tone: reg.tone } : {}),
      poly: reg.poly.map(([x, y]) => [+(x / W).toFixed(4), +(y / H).toFixed(4)]) });
  }
  return { slots, zones, anchors: anchors.map(a => ({ ...a, x: +(a.x / W).toFixed(4), y: +(a.y / H).toFixed(4) })) };
}

/** Write an environment's background variants (+ optional foreground layer) and its JSON. */
export function writeEnv(e) {
  for (const v of e.variants) {
    write(`art/scenes/${e.id}/${v}.svg`, e.draw(v));
    if (e.front) write(`art/scenes/${e.id}/${v}-front.svg`, svgOpen('') + e.front.draw(v) + svgClose);
  }
  const d = e.data();
  const front = e.front ? { depth: e.front.depth, shapes: e.front.shapes.map(s => s.map(([x, y]) => [+(x / W).toFixed(4), +(y / H).toFixed(4)])) } : undefined;
  // ambient motion: world-space pieces (x, y, w, h in scene px → fractions) and screen-space weather
  const ambient = (e.ambient || []).map(a => ({ ...a, ...(a.x != null ? { x: +(a.x / W).toFixed(4) } : {}), ...(a.y != null ? { y: +(a.y / H).toFixed(4) } : {}),
    ...(a.w != null ? { w: +(a.w / W).toFixed(4) } : {}), ...(a.h != null ? { h: +(a.h / H).toFixed(4) } : {}) }));
  write(`data/environments/${e.id}.json`, JSON.stringify({ id: e.id, names: e.names, variants: e.variants, size: [W, H], mood: e.mood, ...(front ? { front } : {}), ...(ambient.length ? { ambient } : {}), ...d }, null, 1) + '\n');
  console.log(e.id.padEnd(12), 'slots', String(d.slots.length).padStart(3), 'zones', String(d.zones.length).padStart(3), 'anchors', d.anchors.length);
}
