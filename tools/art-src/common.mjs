// Shared helpers for the dev-time art scripts (Node only, never loaded by the game).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function write(rel, text) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
}

/** Darken a #rrggbb colour by factor f (0..1). Used for hand-drawn outlines. */
export function dk(hex, f = 0.34) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - f)));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

export function lt(hex, f = 0.3) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

/** Paint attributes: fill + darker uneven outline. */
export const P = (c) => `fill="${c}" stroke="${dk(c)}"`;

// Deterministic tiny RNG for wobbly hand-drawn lines.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft cumulus cloud made of overlapping circles. */
export function cloud(x, y, s, r, opts = {}) {
  const fill = opts.fill || '#FFFFFF';
  const shade = opts.shade || '#D9E6F7';
  const puffs = [];
  const n = 6 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const px = x + (i / (n - 1) - 0.5) * s * 2.2;
    const py = y - Math.sin((i / (n - 1)) * Math.PI) * s * (0.5 + r() * 0.35);
    const pr = s * (0.42 + r() * 0.32) * (0.6 + Math.sin((i / (n - 1)) * Math.PI) * 0.6);
    puffs.push([px, py, pr]);
  }
  const shadeC = puffs.map(([px, py, pr]) => `<circle cx="${px.toFixed(0)}" cy="${(py + pr * 0.18).toFixed(0)}" r="${pr.toFixed(0)}"/>`).join('');
  const topC = puffs.map(([px, py, pr]) => `<circle cx="${(px - pr * 0.08).toFixed(0)}" cy="${(py - pr * 0.08).toFixed(0)}" r="${(pr * 0.9).toFixed(0)}"/>`).join('');
  return `<g opacity="${opts.opacity ?? 0.96}"><g fill="${shade}">${shadeC}<rect x="${x - s * 1.3}" y="${y - s * 0.1}" width="${s * 2.6}" height="${s * 0.35}" rx="${s * 0.17}"/></g><g fill="${fill}">${topC}</g></g>`;
}
