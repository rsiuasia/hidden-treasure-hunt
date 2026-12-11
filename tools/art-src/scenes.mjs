// Paints the environment backgrounds (art/scenes/<env>/<variant>.svg) and writes their slot,
// zone and anchor data (data/environments/<env>.json) from the same geometry.
// Run: node tools/art-src/scenes.mjs        (dev tool, never loaded by the game)
import { write, dk, lt, rng, cloud } from './common.mjs';

const W = 2732, H = 2048;
const svgOpen = (defs) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">`;
const svgClose = '</g></svg>\n';
const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rg = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const pp = (c, w = 6) => `fill="${c}" stroke="${dk(c, 0.22)}" stroke-width="${w}"`;
const ell = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 2 * Math.PI) * rx, cy + Math.sin(i / n * 2 * Math.PI) * ry]);
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const stars = (r, n, y1) => Array.from({ length: n }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * y1).toFixed(0)}" r="${(2 + r() * 4).toFixed(1)}" fill="#FFF6D0" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`).join('');

// ───────────────────────── slot sampling ─────────────────────────
function inPoly(x, y, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function buildData(env, regions, anchors, seed) {
  const r = rng(seed);
  const slots = [], zones = [];
  let k = 0;
  for (const reg of regions) {
    const xs = reg.poly.map(p => p[0]), ys = reg.poly.map(p => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scaleAt = (y) => { const t = y1 > y0 ? (y - y0) / (y1 - y0) : 0.5; return +(reg.scale[0] + (reg.scale[1] - reg.scale[0]) * t).toFixed(2); };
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
        relations: [{ type: reg.rel, anchor: reg.anchor }],
        accepts: [reg.surface],
      });
    }
    zones.push({ id: reg.id, surface: reg.surface, depth: reg.depth, scale: reg.scale, area: reg.area,
      relations: [{ type: reg.rel, anchor: reg.anchor }],
      poly: reg.poly.map(([x, y]) => [+(x / W).toFixed(4), +(y / H).toFixed(4)]) });
  }
  return { slots, zones, anchors: anchors.map(a => ({ ...a, x: +(a.x / W).toFixed(4), y: +(a.y / H).toFixed(4) })) };
}

// ───────────────────────── 1. Dim sum restaurant ─────────────────────────
const TABLES = [
  { id: 'table3', cx: 2400, cy: 1215, rx: 300, ry: 85, foot: 1500, cloth: '#FFC7D6' },
  { id: 'table1', cx: 620, cy: 1330, rx: 420, ry: 110, foot: 1690, cloth: '#FFF6E6' },
  { id: 'table2', cx: 1760, cy: 1500, rx: 470, ry: 120, foot: 1830, cloth: '#FFE48A' },
];
function restaurant(v) {
  const ev = v === 'evening';
  const r = rng(11);
  const sky = ev ? [[0, '#6A5AA8'], [0.6, '#E58C8A'], [1, '#FFC08A']] : [[0, '#7FB2EE'], [1, '#DDEBFA']];
  let s = svgOpen(lg('wall', [[0, '#F7E6CC'], [1, '#EFCDA6']]) + lg('floor', [[0, '#C9915F'], [1, '#9A6440']]) + lg('wsky', sky)
    + lg('glass', [[0, '#9EE0E8', 0.9], [1, '#5FB4C9', 0.95]]) + rg('glow', [[0, '#FFD27A', 0.75], [1, '#FFD27A', 0]]));
  s += `<rect width="${W}" height="1270" fill="url(#wall)"/>`;
  // wall paper pattern: faint clouds
  for (let i = 0; i < 18; i++) s += `<path d="M${120 + (i % 6) * 460 + (i > 5 ? 230 : 0)} ${200 + Math.floor(i / 6) * 260} q30 -40 60 0 q30 -40 60 0" fill="none" stroke="#E8C79C" stroke-width="7" opacity=".55"/>`;
  s += `<rect y="1040" width="${W}" height="230" ${pp('#B8473C', 0)}/><rect y="1036" width="${W}" height="14" fill="#E8B84A"/>`;
  s += `<rect width="${W}" height="110" fill="#9E3A32"/><rect y="104" width="${W}" height="12" fill="#E8B84A"/>`;
  // windows to the street
  for (const x0 of [880, 1440]) {
    const x1 = x0 + 400;
    s += `<path d="M${x0} 820 L${x0} 420 Q${x0 + 200} 240 ${x1} 420 L${x1} 820Z" fill="url(#wsky)"/>`;
    s += `<g opacity=".9">${cloud(x0 + 170, 420, 70, r, { fill: ev ? '#FFD9C0' : '#fff', shade: ev ? '#D9A0A8' : '#D9E6F7' })}</g>`;
    s += `<path d="M${x0} 820 L${x0} 640 L${x0 + 90} 640 L${x0 + 90} 600 L${x0 + 200} 600 L${x0 + 200} 680 L${x0 + 300} 680 L${x0 + 300} 560 L${x1} 560 L${x1} 820Z" fill="${ev ? '#7A6A98' : '#B8C8E0'}" opacity=".9"/>`;
    s += `<g fill="${ev ? '#FFD27A' : '#E3ECF7'}">${[0, 1, 2].map(i => `<rect x="${x0 + 20 + i * 120}" y="${700 + (i % 2) * 40}" width="40" height="44" rx="6"/>`).join('')}</g>`;
    s += `<circle cx="${x0 + 330}" cy="720" r="70" fill="#7DBE6A" stroke="#5A9A4A" stroke-width="5"/><rect x="${x0 + 322}" y="760" width="16" height="60" fill="#8A5A3C"/>`;
    s += `<path d="M${x0} 820 L${x0} 420 Q${x0 + 200} 240 ${x1} 420 L${x1} 820Z M${x0 + 200} 300 L${x0 + 200} 820 M${x0} 580 L${x1} 580" fill="none" stroke="#7A3A2C" stroke-width="22"/>`;
    s += `<rect x="${x0 - 40}" y="815" width="${480}" height="38" rx="10" ${pp('#C98F5E', 5)}/>`;
  }
  // fish tank on a cabinet
  s += `<rect x="90" y="990" width="560" height="270" rx="16" ${pp('#8A4A34')}/><rect x="130" y="1030" width="220" height="190" rx="10" fill="#9A5A42"/><rect x="390" y="1030" width="220" height="190" rx="10" fill="#9A5A42"/>`;
  s += `<circle cx="330" cy="1125" r="10" fill="#E8B84A"/><circle cx="410" cy="1125" r="10" fill="#E8B84A"/>`;
  s += `<rect x="120" y="540" width="500" height="455" rx="14" fill="url(#glass)" stroke="#4A8A9A" stroke-width="10"/>`;
  s += `<path d="M126 940 Q250 910 370 940 Q490 960 614 930 L614 988 L126 988Z" fill="#EAD49A"/>`;
  for (const [x, h, c] of [[170, 220, '#5FA05A'], [210, 160, '#7DBE6A'], [560, 260, '#5FA05A'], [520, 170, '#8ACA74']]) s += `<path d="M${x} 960 Q${x - 30} ${960 - h / 2} ${x} ${960 - h} Q${x + 25} ${960 - h / 2} ${x + 8} 960Z" fill="${c}" stroke="${dk(c)}" stroke-width="4"/>`;
  s += `<g fill="#fff" opacity=".6">${[[300, 700, 10], [310, 650, 7], [295, 610, 5], [460, 800, 9], [470, 740, 6]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}"/>`).join('')}</g>`;
  s += `<rect x="110" y="520" width="520" height="34" rx="10" ${pp('#5A5A6A', 5)}/><path d="M140 600 L240 560" stroke="#fff" stroke-width="10" opacity=".35"/>`;
  // shelf
  s += `<rect x="2070" y="300" width="600" height="700" rx="18" fill="#E6C49A" stroke="#C8A070" stroke-width="6"/>`;
  for (const y of [560, 880]) s += `<rect x="2060" y="${y}" width="620" height="32" rx="8" ${pp('#A86A44', 5)}/><path d="M2110 ${y + 32} L2140 ${y + 70} M2620 ${y + 32} L2590 ${y + 70}" stroke="#8A5A3C" stroke-width="12"/>`;
  // lanterns
  for (const [x, y] of [[420, 240], [1360, 200], [2300, 230]]) {
    if (ev) s += `<circle cx="${x}" cy="${y}" r="260" fill="url(#glow)"/>`;
    s += `<path d="M${x} 110 L${x} ${y - 90}" stroke="#7A3A2C" stroke-width="6"/>`;
    s += `<ellipse cx="${x}" cy="${y}" rx="78" ry="95" ${pp(ev ? '#FF6A4A' : '#E8473A', 7)}/>`;
    s += `<path d="M${x - 40} ${y - 85} Q${x - 70} ${y} ${x - 40} ${y + 85} M${x} ${y - 95} L${x} ${y + 95} M${x + 40} ${y - 85} Q${x + 70} ${y} ${x + 40} ${y + 85}" fill="none" stroke="#B8302A" stroke-width="5"/>`;
    s += `<rect x="${x - 40}" y="${y - 108}" width="80" height="24" rx="6" fill="#E8B84A"/><rect x="${x - 40}" y="${y + 84}" width="80" height="24" rx="6" fill="#E8B84A"/>`;
    s += `<path d="M${x} ${y + 108} L${x} ${y + 170}" stroke="#E8B84A" stroke-width="10"/>`;
  }
  // floor
  s += `<rect y="1268" width="${W}" height="${H - 1268}" fill="url(#floor)"/>`;
  for (let i = -8; i <= 8; i++) s += `<path d="M${1366 + i * 120} 1268 L${1366 + i * 420} ${H}" stroke="#8A5A3C" stroke-width="5" opacity=".35"/>`;
  for (const y of [1340, 1460, 1620, 1820]) s += `<path d="M0 ${y} L${W} ${y}" stroke="#8A5A3C" stroke-width="4" opacity=".22"/>`;
  s += `<rect y="1262" width="${W}" height="16" fill="#7A3A2C"/>`;
  // tea cart
  s += `<ellipse cx="1210" cy="1545" rx="190" ry="26" fill="#3A3350" opacity=".18"/>`;
  s += `<path d="M1060 1190 L1060 1520 M1360 1190 L1360 1520" stroke="#8A5A3C" stroke-width="18"/>`;
  s += `<rect x="1040" y="1180" width="340" height="36" rx="10" ${pp('#B87A4E', 6)}/><rect x="1040" y="1400" width="340" height="32" rx="10" ${pp('#B87A4E', 6)}/>`;
  s += `<path d="M1380 1190 Q1440 1180 1440 1120" fill="none" stroke="#8A5A3C" stroke-width="14"/>`;
  s += `<circle cx="1080" cy="1530" r="26" ${pp('#55506A', 5)}/><circle cx="1340" cy="1530" r="26" ${pp('#55506A', 5)}/>`;
  // round tables (back to front)
  for (const t of TABLES) {
    s += `<ellipse cx="${t.cx}" cy="${t.foot + 10}" rx="${t.rx * 0.75}" ry="${t.ry * 0.4}" fill="#3A3350" opacity=".2"/>`;
    s += `<rect x="${t.cx - 26}" y="${t.cy}" width="52" height="${t.foot - t.cy}" ${pp('#7A4A30', 5)}/>`;
    s += `<ellipse cx="${t.cx}" cy="${t.foot}" rx="${t.rx * 0.32}" ry="${t.ry * 0.25}" ${pp('#7A4A30', 5)}/>`;
    for (const sx of [-1, 1]) {
      const x = t.cx + sx * (t.rx + 60);
      s += `<rect x="${x - 14}" y="${t.cy + 20}" width="28" height="${t.foot - t.cy - 30}" fill="#8A5A3C"/><ellipse cx="${x}" cy="${t.cy + 20}" rx="70" ry="22" ${pp('#C9563A', 5)}/>`;
    }
    s += `<ellipse cx="${t.cx}" cy="${t.cy + 46}" rx="${t.rx}" ry="${t.ry}" ${pp(dk(t.cloth, 0.08), 6)}/>`;
    s += `<ellipse cx="${t.cx}" cy="${t.cy}" rx="${t.rx}" ry="${t.ry}" ${pp(t.cloth, 6)}/>`;
    s += `<ellipse cx="${t.cx}" cy="${t.cy - 4}" rx="${t.rx * 0.42}" ry="${t.ry * 0.42}" fill="${dk(t.cloth, 0.06)}" stroke="${dk(t.cloth, 0.18)}" stroke-width="4"/>`;
  }
  if (ev) s += `<rect width="${W}" height="${H}" fill="#5A3A6A" opacity=".16"/>`;
  return s + svgClose;
}
const restaurantData = () => buildData('restaurant', [
  ...TABLES.map(t => ({ id: `${t.id}-top`, surface: 'table', depth: t.id === 'table3' ? 2 : t.id === 'table1' ? 3 : 4, n: t.id === 'table3' ? 5 : 9, gap: 150,
    poly: ell(t.cx, t.cy + t.ry * 0.25, t.rx * 0.82, t.ry * 0.62), scale: [0.7, 0.85].map(v => +(v * (t.id === 'table3' ? 0.85 : t.id === 'table1' ? 0.95 : 1.05)).toFixed(2)),
    rel: 'on', anchor: t.id, area: 'on the ' + { table1: 'white', table2: 'yellow', table3: 'pink' }[t.id] + ' table' })),
  { id: 'under-table1', surface: 'ground', depth: 3, n: 3, poly: rect(390, 1600, 860, 1690), scale: [0.8, 0.85], rel: 'under', anchor: 'table1', area: 'under the white table' },
  { id: 'under-table2', surface: 'ground', depth: 4, n: 3, poly: rect(1520, 1740, 2000, 1830), scale: [0.9, 0.95], rel: 'under', anchor: 'table2', area: 'under the yellow table' },
  { id: 'tank', surface: 'tank', depth: 1, n: 5, gap: 140, poly: rect(170, 640, 570, 900), scale: [0.75, 0.75], rel: 'in', anchor: 'tank', area: 'in the fish tank' },
  { id: 'sill1', surface: 'sill', depth: 1, n: 3, gap: 150, poly: rect(870, 818, 1290, 824), scale: [0.7, 0.7], rel: 'next_to', anchor: 'window', area: 'by the window' },
  { id: 'sill2', surface: 'sill', depth: 1, n: 3, gap: 150, poly: rect(1430, 818, 1850, 824), scale: [0.7, 0.7], rel: 'next_to', anchor: 'window', area: 'by the window' },
  { id: 'shelf-top', surface: 'shelf', depth: 1, n: 4, gap: 150, poly: rect(2110, 556, 2630, 562), scale: [0.66, 0.66], rel: 'on', anchor: 'shelf', area: 'on the shelf' },
  { id: 'shelf-low', surface: 'shelf', depth: 1, n: 4, gap: 150, poly: rect(2110, 876, 2630, 882), scale: [0.68, 0.68], rel: 'on', anchor: 'shelf', area: 'on the shelf' },
  { id: 'cart-top', surface: 'table', depth: 2, n: 2, gap: 140, poly: rect(1080, 1185, 1340, 1192), scale: [0.72, 0.72], rel: 'on', anchor: 'cart', area: 'on the tea cart' },
  { id: 'cart-low', surface: 'table', depth: 2, n: 2, gap: 140, poly: rect(1080, 1404, 1340, 1410), scale: [0.72, 0.72], rel: 'on', anchor: 'cart', area: 'on the tea cart' },
  { id: 'floor-back', surface: 'ground', depth: 2, n: 4, poly: rect(1000, 1300, 1900, 1370), scale: [0.72, 0.76], rel: 'next_to', anchor: 'cart', area: 'by the tea cart' },
  { id: 'floor-mid', surface: 'ground', depth: 3, n: 3, poly: rect(1060, 1580, 1300, 1800), scale: [0.85, 0.92], rel: 'next_to', anchor: 'cart', area: 'by the tea cart' },
  { id: 'floor-right', surface: 'ground', depth: 3, n: 4, poly: rect(2280, 1560, 2660, 1820), scale: [0.85, 0.95], rel: 'next_to', anchor: 'table3', area: 'by the pink table' },
  { id: 'floor-left', surface: 'ground', depth: 2, n: 2, poly: rect(80, 1320, 300, 1560), scale: [0.8, 0.85], rel: 'next_to', anchor: 'tank', area: 'by the fish tank' },
  { id: 'floor-front', surface: 'ground', depth: 5, n: 9, poly: rect(80, 1880, 2650, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'table2', area: 'at the front' },
], [
  { id: 'table1', x: 620, y: 1330, names: { en: 'the white table', zh: '白色桌子', ja: 'しろい テーブル' } },
  { id: 'table2', x: 1760, y: 1500, names: { en: 'the yellow table', zh: '黃色桌子', ja: 'きいろい テーブル' } },
  { id: 'table3', x: 2400, y: 1215, names: { en: 'the pink table', zh: '粉紅色桌子', ja: 'ピンクの テーブル' } },
  { id: 'tank', x: 370, y: 770, names: { en: 'the fish tank', zh: '魚缸', ja: 'すいそう' } },
  { id: 'window', x: 1360, y: 600, names: { en: 'the window', zh: '窗戶', ja: 'まど' } },
  { id: 'shelf', x: 2370, y: 720, names: { en: 'the shelf', zh: '架子', ja: 'たな' } },
  { id: 'cart', x: 1210, y: 1300, names: { en: 'the tea cart', zh: '點心車', ja: 'ワゴン' } },
  { id: 'lantern', x: 1360, y: 200, names: { en: 'the lantern', zh: '燈籠', ja: 'ちょうちん' } },
], 101);

// ───────────────────────── 2. Beach ─────────────────────────
function beach(v) {
  const r = rng(22);
  const P = {
    morning: { sky: [[0, '#5E9BEA'], [1, '#D8EAFB']], sea: [[0, '#3FB3C4'], [1, '#8EE0D6']], sand: [[0, '#F8E2B0'], [1, '#EBC688']], cloud: '#FFFFFF', shade: '#D4E3F5', tint: null },
    sunset: { sky: [[0, '#5A5AA8'], [0.55, '#F08A8A'], [1, '#FFD08A']], sea: [[0, '#E89A8A'], [1, '#7AB8C4']], sand: [[0, '#F5CFA0'], [1, '#D9A878']], cloud: '#FFD9C8', shade: '#D99AA8', tint: ['#FF8A4A', 0.1] },
    night: { sky: [[0, '#1E2458'], [1, '#4A4A8A']], sea: [[0, '#2A4A7A'], [1, '#3A6A8A']], sand: [[0, '#B8A890'], [1, '#8A7A70']], cloud: '#8A8AB8', shade: '#5A5A8A', tint: ['#1A2050', 0.22] },
  }[v];
  let s = svgOpen(lg('sky', P.sky) + lg('sea', P.sea) + lg('sand', P.sand) + rg('sun', [[0, '#FFF4C0', 1], [0.5, '#FFE08A', 0.6], [1, '#FFE08A', 0]]));
  s += `<rect width="${W}" height="900" fill="url(#sky)"/>`;
  if (v === 'night') s += stars(r, 120, 760) + `<circle cx="600" cy="260" r="90" fill="#FFF6D0"/><circle cx="640" cy="235" r="80" fill="url(#sky)"/>`;
  else s += `<circle cx="${v === 'sunset' ? 1366 : 520}" cy="${v === 'sunset' ? 780 : 260}" r="360" fill="url(#sun)"/><circle cx="${v === 'sunset' ? 1366 : 520}" cy="${v === 'sunset' ? 780 : 260}" r="110" fill="${v === 'sunset' ? '#FFB060' : '#FFE27A'}"/>`;
  for (const [x, y, sz] of [[900, 420, 170], [1800, 300, 220], [2450, 520, 140], [300, 640, 110]]) s += cloud(x, y, sz, r, { fill: P.cloud, shade: P.shade });
  // headland + lighthouse
  s += `<path d="M1950 900 Q2150 700 2400 740 Q2600 700 ${W} 720 L${W} 900Z" fill="${v === 'night' ? '#3A5A5A' : '#7DBE6A'}" stroke="${dk('#7DBE6A')}" stroke-width="6"/>`;
  s += `<path d="M2385 760 L2405 440 L2495 440 L2515 760Z" ${pp('#FFF9EE')}/><path d="M2398 560 L2502 560 L2507 620 L2393 620Z M2391 680 L2509 680 L2512 730 L2388 730Z M2401 470 L2499 470 L2501 510 L2399 510Z" fill="#E85A5A"/>`;
  s += `<rect x="2410" y="380" width="80" height="62" rx="10" fill="${v === 'night' ? '#FFE27A' : '#BFE3F7'}" stroke="#55506A" stroke-width="6"/><path d="M2395 384 L2450 330 L2505 384Z" ${pp('#E85A5A')}/>`;
  if (v === 'night') s += `<path d="M2450 410 L2000 330 L2000 490Z" fill="#FFE27A" opacity=".18"/>`;
  // sea
  s += `<rect y="880" width="${W}" height="420" fill="url(#sea)"/>`;
  for (let i = 0; i < 26; i++) { const x = r() * W, y = 920 + r() * 260; s += `<path d="M${x} ${y} q30 -16 60 0 q30 16 60 0" fill="none" stroke="#fff" stroke-width="5" opacity=".45"/>`; }
  // sand + foam
  s += `<path d="M0 1230 Q300 1190 620 1230 T1300 1220 T2000 1240 T${W} 1210 L${W} ${H} L0 ${H}Z" fill="url(#sand)"/>`;
  s += `<path d="M0 1230 Q300 1190 620 1230 T1300 1220 T2000 1240 T${W} 1210" fill="none" stroke="#fff" stroke-width="18" opacity=".8"/>`;
  for (let i = 0; i < 160; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(1260 + r() * 780).toFixed(0)}" r="${(2 + r() * 4).toFixed(1)}" fill="#C89A5A" opacity=".35"/>`;
  // pier
  for (const x of [80, 260, 440, 620]) s += `<rect x="${x}" y="1010" width="34" height="190" ${pp('#7A5A3C', 4)}/>`;
  s += `<path d="M0 980 L760 990 L760 1030 L0 1024Z" ${pp('#B8875A')}/>`;
  for (let x = 40; x < 760; x += 70) s += `<path d="M${x} 984 L${x + 4} 1026" stroke="#8A5A3C" stroke-width="4" opacity=".6"/>`;
  s += `<path d="M20 980 L20 930 L740 940 L740 990" fill="none" stroke="#8A5A3C" stroke-width="10"/>`;
  // beach hut
  s += `<rect x="1980" y="1050" width="320" height="250" ${pp('#BFE3F7')}/>`;
  for (let x = 2000; x < 2300; x += 60) s += `<rect x="${x}" y="1052" width="30" height="246" fill="#4A86E8" opacity=".55"/>`;
  s += `<rect x="2100" y="1150" width="90" height="150" rx="10" ${pp('#F7F0E2', 5)}/><path d="M1950 1060 L2140 940 L2330 1060Z" ${pp('#E85A5A')}/>`;
  // big rock
  s += `<path d="M300 1560 Q260 1420 380 1360 Q480 1290 600 1320 Q760 1340 800 1460 Q830 1560 760 1580Z" ${pp('#A89A90')}/>`;
  s += `<path d="M380 1380 Q480 1330 600 1350" fill="none" stroke="#fff" stroke-width="10" opacity=".3"/><path d="M700 1580 Q740 1500 700 1440" fill="none" stroke="#8A7A70" stroke-width="6"/>`;
  // tide pool
  s += `<ellipse cx="2150" cy="1760" rx="350" ry="125" ${pp('#5FC0CC', 8)}/><ellipse cx="2120" cy="1745" rx="270" ry="85" fill="#8EE0D6" opacity=".6"/>`;
  for (const [x, y, rr] of [[1810, 1730, 50], [2470, 1790, 60], [1990, 1870, 40], [2350, 1665, 34]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr * 0.6}" ${pp('#A89A90', 5)}/>`;
  // grass tufts
  for (const [x, y] of [[80, 1960], [1500, 1990], [2620, 1500], [150, 1320]]) s += `<path d="M${x} ${y} q-10 -60 -30 -80 M${x} ${y} q0 -70 6 -90 M${x} ${y} q14 -50 40 -70" fill="none" stroke="#7DBE6A" stroke-width="8"/>`;
  if (P.tint) s += `<rect width="${W}" height="${H}" fill="${P.tint[0]}" opacity="${P.tint[1]}"/>`;
  return s + svgClose;
}
const beachData = () => buildData('beach', [
  { id: 'sky', surface: 'sky', depth: 1, n: 7, gap: 300, poly: rect(150, 160, 2250, 640), scale: [0.8, 0.85], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'sea', surface: 'water', depth: 1, n: 6, gap: 220, poly: rect(820, 960, 1900, 1180), scale: [0.68, 0.78], rel: 'in', anchor: 'sea', area: 'in the sea' },
  { id: 'sea-right', surface: 'water', depth: 1, n: 2, gap: 200, poly: rect(2360, 980, 2700, 1160), scale: [0.68, 0.75], rel: 'in', anchor: 'sea', area: 'in the sea' },
  { id: 'pier', surface: 'ground', depth: 2, n: 4, gap: 160, poly: rect(60, 1000, 700, 1006), scale: [0.68, 0.68], rel: 'on', anchor: 'pier', area: 'on the pier' },
  { id: 'rock', surface: 'ground', depth: 2, n: 2, gap: 160, poly: rect(430, 1345, 690, 1360), scale: [0.72, 0.72], rel: 'on', anchor: 'rock', area: 'on the big rock' },
  { id: 'sand-back', surface: 'ground', depth: 2, n: 7, poly: [[860, 1270], [1940, 1290], [1940, 1420], [860, 1420]], scale: [0.72, 0.8], rel: 'next_to', anchor: 'hut', area: 'by the beach hut' },
  { id: 'sand-hut', surface: 'ground', depth: 2, n: 3, poly: rect(2340, 1270, 2680, 1440), scale: [0.75, 0.8], rel: 'next_to', anchor: 'hut', area: 'by the beach hut' },
  { id: 'by-rock', surface: 'ground', depth: 3, n: 5, poly: rect(120, 1600, 900, 1760), scale: [0.85, 0.92], rel: 'next_to', anchor: 'rock', area: 'by the big rock' },
  { id: 'sand-mid', surface: 'ground', depth: 3, n: 7, poly: rect(900, 1480, 1740, 1760), scale: [0.85, 0.95], rel: 'next_to', anchor: 'rock', area: 'on the sand' },
  { id: 'pool', surface: 'water', depth: 3, n: 4, gap: 200, poly: ell(2140, 1770, 250, 75), scale: [0.8, 0.85], rel: 'in', anchor: 'pool', area: 'in the tide pool' },
  { id: 'sand-front', surface: 'ground', depth: 4, n: 9, poly: rect(80, 1830, 1780, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'pool', area: 'at the front' },
  { id: 'sand-right', surface: 'ground', depth: 4, n: 3, poly: rect(2280, 1930, 2680, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'pool', area: 'by the tide pool' },
], [
  { id: 'rock', x: 560, y: 1450, names: { en: 'the big rock', zh: '大石頭', ja: 'おおきな いわ' } },
  { id: 'pier', x: 380, y: 1000, names: { en: 'the pier', zh: '碼頭', ja: 'さんばし' } },
  { id: 'lighthouse', x: 2450, y: 560, names: { en: 'the lighthouse', zh: '燈塔', ja: 'とうだい' } },
  { id: 'hut', x: 2140, y: 1170, names: { en: 'the beach hut', zh: '小木屋', ja: 'こや' } },
  { id: 'pool', x: 2150, y: 1760, names: { en: 'the tide pool', zh: '潮池', ja: 'いそだまり' } },
  { id: 'sea', x: 1700, y: 1050, names: { en: 'the sea', zh: '大海', ja: 'うみ' } },
  { id: 'sky', x: 1200, y: 400, names: { en: 'the sky', zh: '天空', ja: 'そら' } },
], 202);

// ───────────────────────── 3. Snowy Hokkaido village ─────────────────────────
const HOUSES = [
  { id: 'redhouse', x0: 260, x1: 760, base: 1090, top: 820, roof: '#D9574A', wall: '#C9925E' },
  { id: 'bluehouse', x0: 940, x1: 1300, base: 1070, top: 850, roof: '#5A7AC8', wall: '#E3C49A' },
];
function hokkaido(v) {
  const r = rng(33);
  const night = v === 'night', dusk = v === 'dusk';
  const sky = night ? [[0, '#1A2058'], [1, '#4A5A9A']] : dusk ? [[0, '#6A6AB8'], [0.6, '#E8A0B0'], [1, '#FFD8B0']] : [[0, '#8FBCEB'], [1, '#EAF3FB']];
  let s = svgOpen(lg('sky', sky) + lg('snow', [[0, night ? '#A8B4D8' : '#F4F8FD'], [1, night ? '#7A88B8' : '#D6E4F5']]) + lg('ice', [[0, '#CFE9F5'], [1, '#9CCCE6']], 1, 1)
    + rg('win', [[0, '#FFE8A0', 0.9], [1, '#FFC860', 0]]));
  s += `<rect width="${W}" height="1000" fill="url(#sky)"/>`;
  if (night) s += stars(r, 140, 700) + `<circle cx="2200" cy="220" r="80" fill="#FFF6D0"/>`;
  for (const [x, y, sz] of [[700, 300, 160], [1700, 220, 200], [2500, 420, 120]]) s += cloud(x, y, sz, r, { fill: night ? '#7A80B0' : dusk ? '#FFE0D8' : '#fff', shade: night ? '#5A6090' : dusk ? '#D8A0B8' : '#D9E6F7', opacity: 0.9 });
  // mountains
  s += `<path d="M0 900 L380 520 L620 700 L1000 460 L1380 760 L1760 540 L2160 780 L2500 560 L${W} 720 L${W} 1000 L0 1000Z" fill="${night ? '#6A78A8' : '#C9D8EE'}" stroke="${night ? '#5A6898' : '#A8B8D8'}" stroke-width="6"/>`;
  s += `<path d="M300 600 L380 520 L460 600 L420 590 L380 620 L340 590Z M920 540 L1000 460 L1080 540 L1040 530 L1000 560 L960 530Z M1680 620 L1760 540 L1840 620 L1800 610 L1760 640 L1720 610Z M2420 640 L2500 560 L2580 640 L2540 630 L2500 660 L2460 630Z" fill="#fff"/>`;
  s += `<rect y="980" width="${W}" height="${H - 980}" fill="url(#snow)"/>`;
  s += `<path d="M0 990 Q600 950 1300 990 T${W} 980" fill="none" stroke="#fff" stroke-width="14"/>`;
  // snowy pines in the back
  for (const [x, h] of [[120, 260], [860, 200], [1460, 240], [1580, 180], [2620, 380]]) {
    s += `<rect x="${x - 14}" y="${1000 - 40}" width="28" height="60" fill="#7A4A30"/>`;
    s += `<path d="M${x} ${1000 - h} L${x + h * 0.38} ${980} L${x - h * 0.38} ${980}Z" ${pp('#4E8A5A', 5)}/>`;
    s += `<path d="M${x} ${1000 - h} L${x + h * 0.16} ${1000 - h * 0.6} L${x + 4} ${1000 - h * 0.66} L${x - h * 0.16} ${1000 - h * 0.58}Z" fill="#fff"/>`;
  }
  // houses
  for (const hs of HOUSES) {
    const w = hs.x1 - hs.x0, mid = (hs.x0 + hs.x1) / 2;
    s += `<rect x="${hs.x0}" y="${hs.top + 60}" width="${w}" height="${hs.base - hs.top - 60}" ${pp(hs.wall)}/>`;
    for (const wx of [hs.x0 + w * 0.18, hs.x0 + w * 0.62]) {
      if (night || dusk) s += `<circle cx="${wx + w * 0.1}" cy="${hs.top + 140}" r="${w * 0.22}" fill="url(#win)"/>`;
      s += `<rect x="${wx}" y="${hs.top + 105}" width="${w * 0.2}" height="${w * 0.15}" rx="8" fill="${night || dusk ? '#FFD86A' : '#BFE3F7'}" stroke="${dk(hs.wall)}" stroke-width="6"/>`;
    }
    s += `<path d="M${hs.x0 - 40} ${hs.top + 70} L${mid} ${hs.top - 90} L${hs.x1 + 40} ${hs.top + 70}Z" ${pp(hs.roof)}/>`;
    s += `<path d="M${hs.x0 - 50} ${hs.top + 74} Q${hs.x0 - 30} ${hs.top + 40} ${mid - 40} ${hs.top - 70} L${mid} ${hs.top - 104} L${mid + 40} ${hs.top - 70} Q${hs.x1 + 30} ${hs.top + 40} ${hs.x1 + 50} ${hs.top + 74} Q${mid} ${hs.top + 10} ${hs.x0 - 50} ${hs.top + 74}Z" fill="#FFFFFF" stroke="#D6E4F5" stroke-width="5"/>`;
    s += `<rect x="${mid - 40}" y="${hs.base - 140}" width="80" height="140" rx="10" ${pp('#8A5A3C', 5)}/>`;
    s += `<rect x="${hs.x1 - 90}" y="${hs.top - 70}" width="44" height="80" ${pp('#8A7A70', 5)}/>`;
  }
  // station
  s += `<rect x="1760" y="880" width="740" height="220" ${pp('#E8D2B0')}/><path d="M1720 900 L1800 790 L2460 790 L2540 900Z" ${pp('#3F7A6A')}/>`;
  s += `<path d="M1710 902 Q1760 860 1800 800 L2460 800 Q2500 860 2550 902 Q2130 870 1710 902Z" fill="#fff" stroke="#D6E4F5" stroke-width="5"/>`;
  s += `<rect x="2020" y="820" width="220" height="56" rx="12" fill="#FFF9EE" stroke="#3F7A6A" stroke-width="6"/><circle cx="2130" cy="848" r="16" fill="#E85A5A"/>`;
  for (const x of [1800, 1920, 2320, 2400]) s += `<rect x="${x}" y="950" width="70" height="80" rx="8" fill="${night || dusk ? '#FFD86A' : '#BFE3F7'}" stroke="#A88A60" stroke-width="5"/>`;
  s += `<rect x="2080" y="960" width="110" height="140" rx="8" ${pp('#8A5A3C', 5)}/>`;
  s += `<rect x="1700" y="1100" width="860" height="40" rx="8" ${pp('#B9B9C8', 5)}/>`;
  // lamp posts
  for (const x of [830, 1620]) {
    if (night || dusk) s += `<circle cx="${x}" cy="900" r="120" fill="url(#win)"/>`;
    s += `<rect x="${x - 10}" y="900" width="20" height="300" fill="#55506A"/><rect x="${x - 34}" y="860" width="68" height="70" rx="12" fill="${night || dusk ? '#FFE27A' : '#FFF6D0'}" stroke="#55506A" stroke-width="7"/><path d="M${x - 40} 860 L${x} 830 L${x + 40} 860Z" fill="#55506A"/><path d="M${x - 44} 832 Q${x} 812 ${x + 44} 832" stroke="#fff" stroke-width="12"/>`;
  }
  // frozen pond
  s += `<ellipse cx="1300" cy="1600" rx="470" ry="145" fill="url(#ice)" stroke="#8ABCD8" stroke-width="8"/>`;
  s += `<path d="M1000 1560 L1120 1600 L1200 1580 M1400 1640 L1500 1610 L1580 1630" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`;
  // hot spring
  s += `<ellipse cx="420" cy="1800" rx="310" ry="115" ${pp('#8A8A9A')}/><ellipse cx="420" cy="1795" rx="250" ry="80" fill="#8ED4D0" stroke="#5FA8A8" stroke-width="5"/>`;
  for (const [x, y, rr] of [[160, 1790, 50], [680, 1800, 54], [300, 1890, 44], [560, 1895, 46], [420, 1700, 40]]) s += `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${rr * 0.6}" ${pp('#A0A0B0', 5)}/><path d="M${x - rr * 0.8} ${y - rr * 0.3} Q${x} ${y - rr * 0.9} ${x + rr * 0.8} ${y - rr * 0.3}" fill="#fff" opacity=".9"/>`;
  s += `<g fill="none" stroke="#fff" stroke-width="16" opacity=".55"><path d="M330 1740 q-40 -60 0 -120 q40 -60 0 -120"/><path d="M470 1740 q40 -70 0 -130 q-40 -60 0 -120"/></g>`;
  // fence + bushes
  for (let x = 1840; x < 2700; x += 70) s += `<rect x="${x}" y="1330" width="18" height="90" fill="#A88A6A"/>`;
  s += `<rect x="1830" y="1350" width="870" height="14" fill="#A88A6A"/><rect x="1830" y="1390" width="870" height="14" fill="#A88A6A"/><path d="M1830 1348 L2700 1348" stroke="#fff" stroke-width="10"/>`;
  for (const [x, y] of [[100, 1280], [2620, 1700], [1850, 1950]]) s += `<ellipse cx="${x}" cy="${y}" rx="110" ry="60" fill="#fff" stroke="#D6E4F5" stroke-width="6"/>`;
  if (night) s += `<rect width="${W}" height="${H}" fill="#1A2050" opacity=".18"/>`;
  if (dusk) s += `<rect width="${W}" height="${H}" fill="#FF8A6A" opacity=".08"/>`;
  return s + svgClose;
}
const hokkaidoData = () => buildData('hokkaido', [
  { id: 'sky', surface: 'sky', depth: 1, n: 6, gap: 320, poly: rect(150, 120, 2500, 440), scale: [0.8, 0.85], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'roof-red', surface: 'roof', depth: 1, n: 2, gap: 200, poly: rect(380, 790, 640, 800), scale: [0.65, 0.65], rel: 'on', anchor: 'redhouse', area: 'on the red roof' },
  { id: 'roof-blue', surface: 'roof', depth: 1, n: 2, gap: 160, poly: rect(1030, 815, 1210, 822), scale: [0.62, 0.62], rel: 'on', anchor: 'bluehouse', area: 'on the blue roof' },
  { id: 'roof-station', surface: 'roof', depth: 1, n: 3, gap: 220, poly: rect(1820, 790, 2440, 795), scale: [0.62, 0.62], rel: 'on', anchor: 'station', area: 'on the station roof' },
  { id: 'platform', surface: 'ground', depth: 2, n: 5, gap: 170, poly: rect(1740, 1100, 2520, 1106), scale: [0.7, 0.7], rel: 'next_to', anchor: 'station', area: 'at the station' },
  { id: 'snow-back', surface: 'ground', depth: 2, n: 7, poly: rect(100, 1120, 1640, 1260), scale: [0.7, 0.78], rel: 'next_to', anchor: 'redhouse', area: 'by the houses' },
  { id: 'snow-fence', surface: 'ground', depth: 2, n: 4, poly: rect(1860, 1440, 2680, 1560), scale: [0.8, 0.85], rel: 'next_to', anchor: 'tree', area: 'by the fence' },
  { id: 'pond', surface: 'ice', depth: 3, n: 6, gap: 220, poly: ell(1300, 1610, 360, 95), scale: [0.8, 0.88], rel: 'on', anchor: 'pond', area: 'on the frozen pond' },
  { id: 'spring', surface: 'water', depth: 3, n: 3, gap: 160, poly: ell(420, 1800, 190, 50), scale: [0.85, 0.9], rel: 'in', anchor: 'spring', area: 'in the hot spring' },
  { id: 'snow-left', surface: 'ground', depth: 3, n: 4, poly: rect(120, 1380, 760, 1600), scale: [0.82, 0.9], rel: 'next_to', anchor: 'lamp', area: 'by the hot spring' },
  { id: 'snow-mid', surface: 'ground', depth: 3, n: 4, poly: rect(820, 1300, 1800, 1430), scale: [0.8, 0.85], rel: 'next_to', anchor: 'pond', area: 'by the frozen pond' },
  { id: 'snow-front', surface: 'ground', depth: 4, n: 8, poly: rect(820, 1820, 2660, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'pond', area: 'at the front' },
  { id: 'snow-right', surface: 'ground', depth: 3, n: 3, poly: rect(1880, 1620, 2500, 1780), scale: [0.9, 0.95], rel: 'next_to', anchor: 'tree', area: 'by the big tree' },
], [
  { id: 'redhouse', x: 510, y: 950, names: { en: 'the red house', zh: '紅色房子', ja: 'あかい いえ' } },
  { id: 'bluehouse', x: 1120, y: 960, names: { en: 'the blue house', zh: '藍色房子', ja: 'あおい いえ' } },
  { id: 'station', x: 2130, y: 950, names: { en: 'the station', zh: '車站', ja: 'えき' } },
  { id: 'pond', x: 1300, y: 1600, names: { en: 'the frozen pond', zh: '結冰的池塘', ja: 'こおった いけ' } },
  { id: 'spring', x: 420, y: 1800, names: { en: 'the hot spring', zh: '溫泉', ja: 'おんせん' } },
  { id: 'lamp', x: 830, y: 1000, names: { en: 'the lamp post', zh: '路燈', ja: 'がいとう' } },
  { id: 'tree', x: 2620, y: 800, names: { en: 'the big tree', zh: '大樹', ja: 'おおきな き' } },
  { id: 'sky', x: 1200, y: 300, names: { en: 'the sky', zh: '天空', ja: 'そら' } },
], 303);

// ───────────────────────── write ─────────────────────────
const ENVS = [
  { id: 'restaurant', names: { en: 'Dim Sum Restaurant', zh: '港式飲茶', ja: 'ちゅうかりょうりや' }, variants: ['day', 'evening'], draw: restaurant, data: restaurantData, mood: '#F3D9B5' },
  { id: 'beach', names: { en: 'Beach', zh: '海邊', ja: 'うみ' }, variants: ['morning', 'sunset', 'night'], draw: beach, data: beachData, mood: '#BFE6EA' },
  { id: 'hokkaido', names: { en: 'Snowy Village', zh: '北海道雪村', ja: 'ゆきの むら' }, variants: ['day', 'dusk', 'night'], draw: hokkaido, data: hokkaidoData, mood: '#DCE8F6' },
];
for (const e of ENVS) {
  for (const v of e.variants) write(`art/scenes/${e.id}/${v}.svg`, e.draw(v));
  const d = e.data();
  write(`data/environments/${e.id}.json`, JSON.stringify({ id: e.id, names: e.names, variants: e.variants, size: [W, H], mood: e.mood, ...d }, null, 1) + '\n');
  console.log(e.id, 'slots', d.slots.length, 'zones', d.zones.length);
}
