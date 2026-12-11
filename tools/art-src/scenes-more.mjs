// Phase 2 environments: night market, station & town, farm, forest, park, home, harbour.
// Each paints its background variants, an optional foreground layer (things can hide *behind* it),
// and samples slots/zones from the same geometry. Run: node tools/art-src/scenes-more.mjs
import { dk, lt, rng, cloud } from './common.mjs';
import { W, H, svgOpen, svgClose, lg, rg, pp, ell, rect, stars, polyD, buildData, writeEnv } from './scene-kit.mjs';

const N = (en, zh, ja) => ({ en, zh, ja });
const tint = (c, a) => `<rect width="${W}" height="${H}" fill="${c}" opacity="${a}"/>`;
const tufts = (r, n, y0, y1, c, x0 = 0, x1 = W) => Array.from({ length: n }, () => { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q-6 -30 -18 -40 M${x.toFixed(0)} ${y.toFixed(0)} q2 -34 6 -46 M${x.toFixed(0)} ${y.toFixed(0)} q10 -24 26 -34" fill="none" stroke="${c}" stroke-width="6"/>`; }).join('');
function roundTree(x, base, h, leaf, trunk = '#8A5A3C', snow = false) {
  const r = h * 0.32;
  let s = `<path d="M${x - 22} ${base} L${x - 14} ${base - h * 0.55} L${x + 14} ${base - h * 0.55} L${x + 22} ${base}Z" ${pp(trunk, 5)}/>`;
  for (const [dx, dy, k] of [[-0.7, -0.62, 0.75], [0.7, -0.62, 0.75], [0, -0.8, 1], [-0.35, -0.98, 0.7], [0.4, -0.95, 0.7]]) s += `<circle cx="${x + dx * r}" cy="${base + dy * h}" r="${r * k}" ${pp(leaf, 5)}/>`;
  if (snow) s += `<path d="M${x - r * 1.1} ${base - h * 0.95} Q${x} ${base - h * 1.32} ${x + r * 1.1} ${base - h * 0.95} Q${x} ${base - h * 1.1} ${x - r * 1.1} ${base - h * 0.95}Z" fill="#fff"/>`;
  return s;
}
function pine(x, base, h, c, snow) {
  let s = `<rect x="${x - 14}" y="${base - 40}" width="28" height="50" fill="#7A4A30"/>`;
  for (let i = 0; i < 3; i++) { const y = base - 30 - i * h * 0.26, w = h * (0.42 - i * 0.1); s += `<path d="M${x} ${y - h * 0.38} L${x + w} ${y} L${x - w} ${y}Z" ${pp(c, 5)}/>`; if (snow) s += `<path d="M${x} ${y - h * 0.38} L${x + w * 0.4} ${y - h * 0.22} L${x - w * 0.4} ${y - h * 0.22}Z" fill="#fff"/>`; }
  return s;
}

// ═════════════════════════ 4. Night market ═════════════════════════
const STALLS = [['#E8473A', 'stall0'], ['#FFC94A', 'stall1'], ['#6FB85C', 'stall2'], ['#4A86E8', 'stall3']].map(([c, id], i) => ({ id, c, x0: 70 + i * 665, w: 610 }));
const NMT = [{ id: 'table1', cx: 640, cy: 1540, rx: 230, ry: 62, foot: 1800, c: '#E8473A' }, { id: 'table2', cx: 1780, cy: 1580, rx: 250, ry: 66, foot: 1840, c: '#4A86E8' }];
const CRATES = [[2300, 1500], [2660, 1500], [2660, 1935], [2300, 1935]];
function nightmarket(v) {
  const r = rng(44), night = v === 'night';
  let s = svgOpen(lg('sky', night ? [[0, '#141A48'], [1, '#3A3A7A']] : [[0, '#4A3A8A'], [0.6, '#C86A9A'], [1, '#FFB07A']]) + lg('street', [[0, night ? '#4A4868' : '#6A6688'], [1, night ? '#2E2C48' : '#4A4866']])
    + rg('glow', [[0, '#FFD27A', 0.8], [1, '#FFB04A', 0]]));
  s += `<rect width="${W}" height="1000" fill="url(#sky)"/>`;
  if (night) s += stars(r, 90, 500);
  for (let i = 0; i < 9; i++) {
    const x = i * 320 - 40, h = 260 + r() * 220;
    s += `<rect x="${x}" y="${900 - h}" width="300" height="${h + 100}" fill="${night ? '#2A2650' : '#5A4A88'}"/>`;
    for (let k = 0; k < 6; k++) s += `<rect x="${x + 30 + (k % 3) * 85}" y="${940 - h + Math.floor(k / 3) * 90}" width="40" height="50" rx="6" fill="#FFD86A" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`;
  }
  // lantern strings
  for (const [y0, sag, col] of [[230, 120, '#FF7A4A'], [330, 90, '#FFC94A'], [420, 70, '#FF5A6A']]) {
    s += `<path d="M0 ${y0} Q${W / 2} ${y0 + sag * 2} ${W} ${y0}" fill="none" stroke="#2A2040" stroke-width="5"/>`;
    for (let x = 80; x < W; x += 150) {
      const t = x / W, y = y0 + 4 * sag * t * (1 - t) + 30;
      s += `<circle cx="${x}" cy="${y}" r="70" fill="url(#glow)" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" ${pp(col, 4)}/><rect x="${x - 12}" y="${y - 38}" width="24" height="10" fill="#2A2040"/>`;
    }
  }
  s += `<rect y="880" width="${W}" height="430" fill="${night ? '#2A2442' : '#4A3E62'}"/>`;
  // stalls
  for (const st of STALLS) {
    const { x0, w, c } = st;
    s += `<rect x="${x0}" y="620" width="${w}" height="480" fill="#6A4A3A" stroke="#4A3226" stroke-width="6"/>`;
    s += `<circle cx="${x0 + w / 2}" cy="760" r="260" fill="url(#glow)" opacity=".7"/>`;
    s += `<rect x="${x0 + 30}" y="880" width="${w - 60}" height="22" rx="6" ${pp('#B87A4E', 5)}/>`;
    s += `<rect x="${x0}" y="600" width="26" height="700" ${pp('#8A5A3C', 4)}/><rect x="${x0 + w - 26}" y="600" width="26" height="700" ${pp('#8A5A3C', 4)}/>`;
    s += `<rect x="${x0 - 24}" y="560" width="${w + 48}" height="130" fill="#FFF6E6"/>`;
    for (let x = x0 - 24; x < x0 + w + 24; x += 80) s += `<rect x="${x}" y="560" width="40" height="130" fill="${c}"/>`;
    for (let x = x0 - 24; x < x0 + w + 24; x += 40) s += `<circle cx="${x + 20}" cy="690" r="20" fill="${((x - x0 + 24) / 40) % 2 ? '#FFF6E6' : c}"/>`;
    s += `<rect x="${x0 - 24}" y="556" width="${w + 48}" height="14" rx="6" fill="${dk(c)}"/>`;
    s += `<rect x="${x0 + w / 2 - 120}" y="460" width="240" height="90" rx="20" ${pp('#FFF6D6', 5)}/><circle cx="${x0 + w / 2}" cy="505" r="26" fill="${c}"/><path d="M${x0 + w / 2 - 70} 505 h30 M${x0 + w / 2 + 40} 505 h30" stroke="${c}" stroke-width="10"/>`;
    s += `<rect x="${x0 + 10}" y="1104" width="${w - 20}" height="196" ${pp(dk(c, 0.1), 5)}/><rect x="${x0 + 40}" y="1130" width="${w - 80}" height="140" rx="16" fill="#fff" opacity=".25"/>`;
    s += `<rect x="${x0 - 10}" y="1068" width="${w + 20}" height="40" rx="8" ${pp('#E8C890', 5)}/>`;
  }
  s += `<rect y="1300" width="${W}" height="${H - 1300}" fill="url(#street)"/>`;
  for (let y = 1360; y < H; y += 110) s += `<path d="M0 ${y} L${W} ${y}" stroke="#fff" stroke-width="3" opacity=".08"/>`;
  for (let x = 0; x < W; x += 200) s += `<path d="M${x} 1300 L${x - 120 + (x - W / 2) * 0.3} ${H}" stroke="#fff" stroke-width="3" opacity=".06"/>`;
  for (const st of STALLS) s += `<ellipse cx="${st.x0 + st.w / 2}" cy="1360" rx="${st.w * 0.55}" ry="60" fill="#FFD27A" opacity=".15"/>`;
  // plastic tables + stools
  for (const t of NMT) {
    s += `<ellipse cx="${t.cx}" cy="${t.foot + 8}" rx="${t.rx * 0.9}" ry="26" fill="#000" opacity=".2"/>`;
    for (const dx of [-0.75, 0.75]) s += `<path d="M${t.cx + dx * t.rx} ${t.cy + 20} L${t.cx + dx * t.rx * 0.85} ${t.foot}" stroke="${dk(t.c)}" stroke-width="16"/>`;
    s += `<ellipse cx="${t.cx}" cy="${t.cy + 18}" rx="${t.rx}" ry="${t.ry}" fill="${dk(t.c, 0.2)}"/><ellipse cx="${t.cx}" cy="${t.cy}" rx="${t.rx}" ry="${t.ry}" ${pp(t.c, 6)}/>`;
    for (const sx of [-1, 1]) { const x = t.cx + sx * (t.rx + 90); s += `<path d="M${x - 40} ${t.foot - 10} L${x - 30} ${t.cy + 100} L${x + 30} ${t.cy + 100} L${x + 40} ${t.foot - 10}" ${pp(sx < 0 ? '#4A86E8' : '#E8473A', 5)}/><ellipse cx="${x}" cy="${t.cy + 100}" rx="46" ry="14" ${pp(sx < 0 ? '#6A9CF0' : '#F06A5A', 4)}/>`; }
  }
  if (night) s += tint('#141A48', 0.12);
  return s + svgClose;
}
const nmFront = {
  depth: 3, shapes: [CRATES],
  draw: (v) => {
    let s = '';
    for (const [x, y, w, h] of [[2300, 1730, 360, 205], [2330, 1530, 300, 200]]) {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" ${pp('#C9925E', 7)}/>`;
      s += `<path d="M${x + 20} ${y + h * 0.33} L${x + w - 20} ${y + h * 0.33} M${x + 20} ${y + h * 0.66} L${x + w - 20} ${y + h * 0.66} M${x + 20} ${y + 20} L${x + w - 20} ${y + h - 20}" stroke="#A8743E" stroke-width="10"/>`;
    }
    return s + (v === 'night' ? `<path d="${polyD(CRATES)}" fill="#141A48" opacity=".14"/>` : '');
  },
};
const nmData = () => buildData('nightmarket', [
  { id: 'sky', surface: 'sky', depth: 1, n: 5, gap: 320, poly: rect(150, 110, 2550, 200), scale: [0.72, 0.72], rel: 'next_to', anchor: 'lanterns', area: 'by the lanterns' },
  ...STALLS.map((st, i) => ({ id: `counter${i}`, surface: 'table', depth: 2, n: 5, gap: 140, poly: rect(st.x0 + 40, 1072, st.x0 + st.w - 40, 1078), scale: [0.7, 0.7], rel: 'on', anchor: st.id, area: 'on a stall counter' })),
  ...STALLS.map((st, i) => ({ id: `shelf${i}`, surface: 'shelf', depth: 1, n: 3, gap: 150, poly: rect(st.x0 + 60, 876, st.x0 + st.w - 60, 880), scale: [0.58, 0.58], rel: 'in', anchor: st.id, area: 'in a stall' })),
  { id: 'street-back', surface: 'ground', depth: 3, n: 10, poly: rect(80, 1330, 2650, 1440), scale: [0.8, 0.85], rel: 'next_to', anchor: 'stalls', area: 'by the stalls' },
  ...NMT.map(t => ({ id: `${t.id}-top`, surface: 'table', depth: 4, n: 4, gap: 150, poly: ell(t.cx, t.cy + 8, t.rx * 0.75, t.ry * 0.5), scale: [0.82, 0.86], rel: 'on', anchor: t.id, area: 'on a table' })),
  ...NMT.map(t => ({ id: `under-${t.id}`, surface: 'ground', depth: 4, n: 2, gap: 150, poly: rect(t.cx - t.rx * 0.5, t.foot - 30, t.cx + t.rx * 0.5, t.foot - 10), scale: [0.82, 0.82], rel: 'under', anchor: t.id, area: 'under a table' })),
  { id: 'between-tables', surface: 'ground', depth: 4, n: 3, poly: rect(1000, 1720, 1430, 1820), scale: [0.9, 0.92], rel: 'between', anchor: 'table1', anchor2: 'table2', area: 'between the tables' },
  { id: 'street-front', surface: 'ground', depth: 5, n: 9, poly: rect(80, 1880, 2250, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'table2', area: 'at the front' },
  { id: 'behind-crates', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(2230, 1580, 2300, 1760), scale: [0.85, 0.85], rel: 'behind', anchor: 'crates', area: 'behind the crates' },
], [
  { id: 'stall0', x: 375, y: 850, names: N('the red stall', '紅色攤位', 'あかい やたい') },
  { id: 'stall1', x: 1040, y: 850, names: N('the yellow stall', '黃色攤位', 'きいろい やたい') },
  { id: 'stall2', x: 1705, y: 850, names: N('the green stall', '綠色攤位', 'みどりの やたい') },
  { id: 'stall3', x: 2370, y: 850, names: N('the blue stall', '藍色攤位', 'あおい やたい') },
  { id: 'stalls', x: 1366, y: 1100, names: N('the stalls', '攤位', 'やたい') },
  { id: 'lanterns', x: 1366, y: 330, names: N('the lanterns', '燈籠', 'ちょうちん') },
  { id: 'table1', x: 640, y: 1540, names: N('the red table', '紅色桌子', 'あかい テーブル') },
  { id: 'table2', x: 1780, y: 1580, names: N('the blue table', '藍色桌子', 'あおい テーブル') },
  { id: 'crates', x: 2480, y: 1720, names: N('the crates', '木箱', 'きの はこ') },
], 404);

// ═════════════════════════ 5. Train station & town ═════════════════════════
const PLANTER = [[1040, 1770], [1460, 1770], [1450, 1965], [1050, 1965]];
function station(v) {
  const r = rng(55), rain = v === 'rain', ev = v === 'evening';
  let s = svgOpen(lg('sky', rain ? [[0, '#8A96B0'], [1, '#C8D0DC']] : ev ? [[0, '#5A5AA8'], [0.6, '#F08A8A'], [1, '#FFD08A']] : [[0, '#7FB2EE'], [1, '#DDEBFA']])
    + lg('pave', [[0, '#E8D8C0'], [1, '#D4BC98']]) + lg('road', [[0, '#8A8A98'], [1, '#6A6A7A']]));
  s += `<rect width="${W}" height="1200" fill="url(#sky)"/>`;
  if (!rain) for (const [x, y, z] of [[1700, 200, 150], [2400, 140, 120], [600, 180, 130]]) s += cloud(x, y, z, r, { fill: ev ? '#FFE0D0' : '#fff', shade: ev ? '#D8A0B0' : '#D9E6F7' });
  // town buildings
  const B = [[1340, 380, '#F2B8A0', '#C8604A'], [1680, 300, '#BFE0C8', '#4E8A6A'], [2030, 420, '#F7E0A0', '#C89A3A'], [2370, 340, '#C8D4F2', '#5A6AA8']];
  for (const [x, top, wall, trim] of B) {
    s += `<rect x="${x}" y="${top}" width="340" height="${1180 - top}" ${pp(wall)}/><rect x="${x - 10}" y="${top - 20}" width="360" height="30" rx="8" fill="${trim}"/>`;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) s += `<rect x="${x + 50 + j * 150}" y="${top + 60 + k * 130}" width="90" height="90" rx="10" fill="${ev ? '#FFD86A' : '#BFE3F7'}" stroke="${trim}" stroke-width="6"/>`;
    s += `<rect x="${x + 20}" y="560" width="300" height="140" rx="10" fill="${ev ? '#FFE8A0' : '#DDF0FA'}" stroke="${trim}" stroke-width="8"/>`;
    s += `<rect x="${x + 10}" y="700" width="320" height="16" rx="6" fill="${dk(wall, 0.25)}"/>`;
    for (let k = 0; k < 6; k++) s += `<rect x="${x + 10 + k * 54}" y="480" width="54" height="64" fill="${k % 2 ? '#fff' : trim}"/>`;
    s += `<rect x="${x + 130}" y="820" width="80" height="140" rx="8" ${pp('#8A5A3C', 5)}/><rect x="${x + 20}" y="840" width="90" height="120" rx="8" fill="${ev ? '#FFE8A0' : '#DDF0FA'}" stroke="${trim}" stroke-width="5"/><rect x="${x + 230}" y="840" width="90" height="120" rx="8" fill="${ev ? '#FFE8A0' : '#DDF0FA'}" stroke="${trim}" stroke-width="5"/>`;
  }
  // train behind platform
  s += `<rect x="30" y="610" width="1230" height="360" rx="60" ${pp('#5FA88A')}/><rect x="30" y="820" width="1230" height="60" fill="#FFF6E6"/>`;
  for (let x = 90; x < 1200; x += 190) s += `<rect x="${x}" y="660" width="140" height="120" rx="18" fill="${ev ? '#FFE8A0' : '#DDF0FA'}" stroke="#3F7A6A" stroke-width="6"/>`;
  s += `<rect x="0" y="330" width="1330" height="60" rx="10" ${pp('#C8604A')}/><path d="M0 390 L1330 390 L1330 410 L0 410Z" fill="#8A3A2A"/>`;
  for (const x of [60, 650, 1250]) s += `<rect x="${x}" y="400" width="30" height="620" ${pp('#8A8A98', 4)}/>`;
  s += `<path d="M960 410 L960 450" stroke="#55506A" stroke-width="6"/><circle cx="960" cy="510" r="60" ${pp('#FFF9EE', 8)}/><path d="M960 510 L960 470 M960 510 L990 525" stroke="${'#3A3350'}" stroke-width="8"/>`;
  s += `<rect x="0" y="990" width="1340" height="130" ${pp('#C9C3B8')}/><rect x="0" y="990" width="1340" height="18" fill="#FFD24A"/>`;
  // bench on the platform
  s += `<rect x="510" y="938" width="290" height="22" rx="8" ${pp('#B87A4E', 5)}/><rect x="510" y="880" width="290" height="40" rx="8" ${pp('#B87A4E', 5)}/><path d="M530 960 L530 1000 M780 960 L780 1000" stroke="#55506A" stroke-width="10"/>`;
  // road, crosswalk, pavement
  s += `<rect y="1180" width="${W}" height="270" fill="url(#road)"/>`;
  for (let x = 40; x < W; x += 260) if (x < 1480 || x > 1920) s += `<rect x="${x}" y="1305" width="150" height="16" rx="8" fill="#fff" opacity=".8"/>`;
  for (let x = 1520; x < 1900; x += 70) s += `<rect x="${x}" y="1185" width="40" height="260" fill="#fff" opacity=".9"/>`;
  s += `<rect y="1450" width="${W}" height="${H - 1450}" fill="url(#pave)"/><rect y="1440" width="${W}" height="20" fill="#B8A890"/>`;
  for (let y = 1520; y < H; y += 90) s += `<path d="M0 ${y} L${W} ${y}" stroke="#B8A080" stroke-width="3" opacity=".4"/>`;
  // bus stop shelter
  s += `<rect x="2250" y="1340" width="420" height="30" rx="8" ${pp('#4A86E8')}/><rect x="2270" y="1370" width="380" height="180" fill="#DDF0FA" opacity=".55" stroke="#8AA8C8" stroke-width="5"/>`;
  s += `<path d="M2265 1370 L2265 1640 M2655 1370 L2655 1640" stroke="#55506A" stroke-width="12"/><rect x="2300" y="1560" width="320" height="22" rx="8" ${pp('#B87A4E', 5)}/><path d="M2320 1582 L2320 1630 M2600 1582 L2600 1630" stroke="#55506A" stroke-width="8"/>`;
  s += `<circle cx="2200" cy="1300" r="40" ${pp('#4A86E8', 5)}/><path d="M2200 1340 L2200 1640" stroke="#55506A" stroke-width="10"/>`;
  // lamp posts
  for (const x of [1050, 2050]) s += `<path d="M${x} 1500 L${x} 1060" stroke="#55506A" stroke-width="14"/><rect x="${x - 30}" y="1010" width="60" height="60" rx="12" fill="${ev ? '#FFE27A' : '#FFF6D0'}" stroke="#55506A" stroke-width="7"/>`;
  if (rain) {
    s += tint('#5A6A8A', 0.12);
    for (let i = 0; i < 220; i++) { const x = r() * W, y = r() * H; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-14 44" stroke="#fff" stroke-width="3" opacity=".45"/>`; }
    for (const [x, y] of [[400, 1700], [1800, 1600], [2300, 1900], [800, 1950]]) s += `<ellipse cx="${x}" cy="${y}" rx="120" ry="24" fill="#9CC4F5" opacity=".5"/>`;
  }
  if (ev) s += tint('#5A3A6A', 0.1);
  return s + svgClose;
}
const stFront = {
  depth: 4, shapes: [PLANTER],
  draw: (v) => {
    let s = `<rect x="1050" y="1800" width="400" height="165" rx="12" ${pp('#C8604A', 7)}/>`;
    for (let y = 1830; y < 1960; y += 40) s += `<path d="M1060 ${y} L1440 ${y}" stroke="#A84A3A" stroke-width="5"/>`;
    for (const [x, rr] of [[1100, 60], [1180, 75], [1270, 70], [1350, 76], [1420, 58]]) s += `<circle cx="${x}" cy="1800" r="${rr}" ${pp(v === 'rain' ? '#5E9A5A' : '#6FB85C', 6)}/>`;
    return s;
  },
};
const stData = () => buildData('station', [
  { id: 'sky', surface: 'sky', depth: 1, n: 5, gap: 320, poly: rect(200, 90, 2600, 230), scale: [0.72, 0.72], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'roof', surface: 'roof', depth: 1, n: 4, gap: 240, poly: rect(100, 328, 1250, 332), scale: [0.6, 0.6], rel: 'on', anchor: 'station', area: 'on the station roof' },
  { id: 'platform', surface: 'ground', depth: 2, n: 6, gap: 170, poly: rect(80, 1040, 1250, 1058), scale: [0.74, 0.76], rel: 'on', anchor: 'platform', area: 'on the platform' },
  { id: 'bench', surface: 'bench', depth: 2, n: 3, gap: 140, poly: rect(530, 936, 780, 940), scale: [0.66, 0.66], rel: 'on', anchor: 'bench', area: 'on the bench' },
  { id: 'shops', surface: 'sill', depth: 1, n: 6, gap: 200, poly: rect(1380, 700, 2680, 704), scale: [0.6, 0.6], rel: 'next_to', anchor: 'shops', area: 'in the shop windows' },
  { id: 'road1', surface: 'ground', depth: 3, n: 4, gap: 220, poly: rect(120, 1260, 1460, 1400), scale: [0.8, 0.85], rel: 'on', anchor: 'road', area: 'on the road' },
  { id: 'crosswalk', surface: 'ground', depth: 3, n: 3, gap: 160, poly: rect(1530, 1260, 1880, 1400), scale: [0.8, 0.85], rel: 'on', anchor: 'crosswalk', area: 'on the crosswalk' },
  { id: 'road2', surface: 'ground', depth: 3, n: 3, gap: 220, poly: rect(1940, 1260, 2650, 1400), scale: [0.8, 0.85], rel: 'on', anchor: 'road', area: 'on the road' },
  { id: 'busstop', surface: 'bench', depth: 3, n: 3, gap: 130, poly: rect(2320, 1558, 2600, 1562), scale: [0.8, 0.8], rel: 'on', anchor: 'busstop', area: 'at the bus stop' },
  { id: 'plaza-left', surface: 'ground', depth: 4, n: 6, poly: rect(80, 1500, 1000, 1700), scale: [0.88, 0.95], rel: 'next_to', anchor: 'platform', area: 'by the platform' },
  { id: 'plaza-right', surface: 'ground', depth: 4, n: 3, poly: rect(1500, 1500, 2150, 1640), scale: [0.88, 0.92], rel: 'next_to', anchor: 'crosswalk', area: 'by the crosswalk' },
  { id: 'between', surface: 'ground', depth: 4, n: 3, poly: rect(1560, 1720, 2000, 1790), scale: [0.95, 0.96], rel: 'between', anchor: 'planter', anchor2: 'busstop', area: 'between the flower box and the bus stop' },
  { id: 'front-left', surface: 'ground', depth: 5, n: 5, poly: rect(80, 1880, 980, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'planter', area: 'at the front' },
  { id: 'front-right', surface: 'ground', depth: 5, n: 6, poly: rect(1520, 1880, 2650, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'busstop', area: 'at the front' },
  { id: 'behind-planter', surface: 'ground', depth: 4, n: 10, gap: 45, slotsOnly: true, poly: rect(1110, 1700, 1390, 1835), scale: [0.95, 0.95], rel: 'behind', anchor: 'planter', area: 'behind the flower box' },
], [
  { id: 'station', x: 650, y: 400, names: N('the station', '車站', 'えき') },
  { id: 'train', x: 640, y: 780, names: N('the train', '火車', 'でんしゃ') },
  { id: 'platform', x: 650, y: 1050, names: N('the platform', '月台', 'ホーム') },
  { id: 'bench', x: 650, y: 930, names: N('the bench', '長椅子', 'ベンチ') },
  { id: 'shops', x: 2000, y: 640, names: N('the shops', '商店', 'おみせ') },
  { id: 'road', x: 800, y: 1320, names: N('the road', '馬路', 'どうろ') },
  { id: 'crosswalk', x: 1700, y: 1320, names: N('the crosswalk', '斑馬線', 'おうだんほどう') },
  { id: 'busstop', x: 2460, y: 1480, names: N('the bus stop', '公車站', 'バスてい') },
  { id: 'planter', x: 1250, y: 1860, names: N('the flower box', '花台', 'かだん') },
  { id: 'sky', x: 1366, y: 160, names: N('the sky', '天空', 'そら') },
], 505);

// ═════════════════════════ 6. Farm ═════════════════════════
const BALES = [...ell(360, 1790, 160, 150, 16)].concat([]); // left bale outline used below
function farm(v) {
  const r = rng(66), snow = v === 'snow', sunset = v === 'sunset';
  const grass = snow ? '#F4F8FD' : sunset ? '#A8B85A' : '#8ACA6A', grass2 = snow ? '#D6E4F5' : sunset ? '#7A8A3A' : '#5FA84A';
  let s = svgOpen(lg('sky', snow ? [[0, '#A8C4E8'], [1, '#EEF4FB']] : sunset ? [[0, '#6A5AA8'], [0.55, '#F09A8A'], [1, '#FFD49A']] : [[0, '#6FA8EE'], [1, '#DDEBFA']])
    + lg('grass', [[0, grass], [1, grass2]]) + lg('pond', snow ? [[0, '#DDEFFA'], [1, '#A8CCE6']] : [[0, '#6FC8D8'], [1, '#3F9AC0']]));
  s += `<rect width="${W}" height="1000" fill="url(#sky)"/>`;
  if (!snow) s += `<circle cx="${sunset ? 2200 : 2350}" cy="${sunset ? 640 : 220}" r="110" fill="${sunset ? '#FFB060' : '#FFE27A'}"/>`;
  for (const [x, y, z] of [[600, 260, 170], [1500, 180, 150], [2500, 380, 110]]) s += cloud(x, y, z, r, { fill: sunset ? '#FFE0D0' : '#fff', shade: sunset ? '#D8A0B0' : '#D9E6F7' });
  s += `<path d="M0 820 Q500 640 1100 760 Q1700 880 2200 700 Q2500 620 ${W} 720 L${W} 1100 L0 1100Z" fill="${snow ? '#E6EEF8' : sunset ? '#8A9A4A' : '#9CD07A'}" stroke="${snow ? '#C8D8EC' : '#6FA85A'}" stroke-width="6"/>`;
  s += `<rect y="1080" width="${W}" height="${H - 1080}" fill="url(#grass)"/>`;
  // field rows
  s += `<path d="M1500 920 L${W} 880 L${W} 1150 L1500 1150Z" fill="${snow ? '#F8FBFF' : '#C89A5A'}" stroke="${snow ? '#D6E4F5' : '#A87A3E'}" stroke-width="6"/>`;
  for (let k = 0; k < 6; k++) { const y = 940 + k * 38; s += `<path d="M1520 ${y} L${W} ${y - 10}" stroke="${snow ? '#E6EEF8' : '#7DBE6A'}" stroke-width="14" stroke-dasharray="30 20"/>`; }
  // barn + silo
  s += `<rect x="820" y="650" width="120" height="500" rx="10" ${pp('#B8B8C8')}/><path d="M820 660 Q880 560 940 660Z" ${pp('#9A9AB0')}/>`;
  s += `<rect x="200" y="760" width="560" height="390" ${pp('#D9574A')}/><path d="M170 780 L480 560 L790 780Z" ${pp('#8A3A2A')}/>`;
  if (snow) s += `<path d="M170 780 L480 560 L790 780 L760 790 L480 590 L200 790Z" fill="#fff"/>`;
  s += `<rect x="400" y="650" width="160" height="110" rx="10" fill="#FFF6E6" stroke="#8A3A2A" stroke-width="6"/>`;
  s += `<rect x="360" y="900" width="240" height="250" ${pp('#B8402E')}/><path d="M360 900 L600 1150 M600 900 L360 1150" stroke="#FFF6E6" stroke-width="16"/><rect x="360" y="900" width="240" height="250" fill="none" stroke="#FFF6E6" stroke-width="16"/>`;
  // tractor
  s += `<rect x="1080" y="930" width="240" height="140" rx="16" ${pp('#E8473A')}/><rect x="1160" y="840" width="130" height="110" rx="10" fill="#BFE3F7" stroke="#A8302A" stroke-width="10"/><rect x="1100" y="880" width="24" height="60" fill="#55506A"/>`;
  s += `<circle cx="1270" cy="1080" r="80" ${pp('#55506A')}/><circle cx="1270" cy="1080" r="34" fill="#FFC94A"/><circle cx="1110" cy="1110" r="44" ${pp('#55506A')}/><circle cx="1110" cy="1110" r="18" fill="#FFC94A"/>`;
  // apple tree
  s += roundTree(1520, 1160, 560, snow ? '#C8D8C8' : sunset ? '#7A9A4A' : '#6FB85C', '#8A5A3C', snow);
  // fence
  for (let x = 20; x < W; x += 120) s += `<rect x="${x}" y="1210" width="22" height="100" fill="#C9A070" stroke="#A88050" stroke-width="3"/>`;
  s += `<rect y="1228" width="${W}" height="16" fill="#C9A070"/><rect y="1268" width="${W}" height="16" fill="#C9A070"/>`;
  // pond
  s += `<ellipse cx="2150" cy="1710" rx="410" ry="145" fill="url(#pond)" stroke="${snow ? '#A8C8E0' : '#3F8AB0'}" stroke-width="8"/>`;
  if (!snow) s += `<path d="M1880 1690 q30 -14 60 0 M2250 1740 q30 -14 60 0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>`;
  s += tufts(r, snow ? 0 : 40, 1320, 2040, sunset ? '#6A7A2A' : '#4E9A3E');
  if (sunset) s += tint('#FF8A4A', 0.08);
  return s + svgClose;
}
const fmFront = {
  depth: 3, shapes: [ell(360, 1795, 165, 155, 16), ell(600, 1815, 150, 140, 16)],
  draw: (v) => {
    const c = v === 'snow' ? '#E8D8A8' : '#F2CE6A';
    let s = '';
    for (const [x, y, rr] of [[360, 1795, 160], [600, 1815, 145]]) {
      s += `<circle cx="${x}" cy="${y}" r="${rr}" ${pp(c, 8)}/>`;
      for (let k = 1; k < 4; k++) s += `<circle cx="${x}" cy="${y}" r="${rr * k / 4}" fill="none" stroke="${dk(c, 0.2)}" stroke-width="5"/>`;
      if (v === 'snow') s += `<path d="M${x - rr * 0.9} ${y - rr * 0.45} Q${x} ${y - rr * 1.25} ${x + rr * 0.9} ${y - rr * 0.45} Q${x} ${y - rr * 0.85} ${x - rr * 0.9} ${y - rr * 0.45}Z" fill="#fff"/>`;
    }
    return s;
  },
};
void BALES;
const fmData = () => buildData('farm', [
  { id: 'sky', surface: 'sky', depth: 1, n: 6, gap: 320, poly: rect(150, 110, 2500, 520), scale: [0.75, 0.78], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'barn-roof', surface: 'roof', depth: 1, n: 2, gap: 160, poly: rect(390, 622, 570, 628), scale: [0.58, 0.58], rel: 'on', anchor: 'barn', area: 'on the barn roof' },
  { id: 'tree', surface: 'tree', depth: 1, n: 5, gap: 150, poly: ell(1520, 790, 170, 120), scale: [0.6, 0.62], rel: 'in', anchor: 'tree', area: 'in the apple tree', tone: 'green' },
  { id: 'field', surface: 'ground', depth: 1, n: 7, gap: 200, poly: rect(1660, 950, 2650, 1130), scale: [0.6, 0.66], rel: 'in', anchor: 'field', area: 'in the field' },
  { id: 'yard', surface: 'ground', depth: 2, n: 5, gap: 180, poly: rect(100, 1170, 860, 1205), scale: [0.7, 0.7], rel: 'next_to', anchor: 'barn', area: 'by the barn' },
  { id: 'between-barn-tractor', surface: 'ground', depth: 2, n: 2, gap: 80, poly: rect(960, 1170, 1030, 1205), scale: [0.7, 0.7], rel: 'between', anchor: 'barn', anchor2: 'tractor', area: 'between the barn and the tractor' },
  { id: 'by-tractor', surface: 'ground', depth: 2, n: 3, gap: 160, poly: rect(1380, 1170, 1640, 1205), scale: [0.7, 0.7], rel: 'next_to', anchor: 'tractor', area: 'by the tractor' },
  { id: 'pasture-left', surface: 'ground', depth: 3, n: 4, poly: rect(80, 1340, 750, 1560), scale: [0.8, 0.86], rel: 'next_to', anchor: 'fence', area: 'by the fence', tone: 'green' },
  { id: 'pasture', surface: 'ground', depth: 3, n: 10, poly: rect(820, 1340, 1820, 1600), scale: [0.8, 0.88], rel: 'next_to', anchor: 'fence', area: 'in the meadow', tone: 'green' },
  { id: 'pasture-right', surface: 'ground', depth: 3, n: 4, poly: rect(1880, 1340, 2650, 1500), scale: [0.8, 0.84], rel: 'next_to', anchor: 'pond', area: 'by the pond', tone: 'green' },
  { id: 'pond', surface: 'water', depth: 3, n: 5, gap: 200, poly: ell(2150, 1720, 300, 85), scale: [0.84, 0.88], rel: 'in', anchor: 'pond', area: 'in the pond', tone: 'blue' },
  { id: 'front', surface: 'ground', depth: 4, n: 9, poly: rect(800, 1850, 1820, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'pond', area: 'at the front', tone: 'green' },
  { id: 'behind-bales', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(300, 1610, 660, 1725), scale: [0.86, 0.86], rel: 'behind', anchor: 'bales', area: 'behind the hay bales' },
], [
  { id: 'barn', x: 480, y: 900, names: N('the barn', '穀倉', 'なや') },
  { id: 'tractor', x: 1200, y: 1000, names: N('the tractor', '拖拉機', 'トラクター') },
  { id: 'tree', x: 1520, y: 800, names: N('the apple tree', '蘋果樹', 'りんごの き') },
  { id: 'field', x: 2100, y: 1030, names: N('the field', '田地', 'はたけ') },
  { id: 'fence', x: 1366, y: 1260, names: N('the fence', '籬笆', 'さく') },
  { id: 'pond', x: 2150, y: 1710, names: N('the pond', '池塘', 'いけ') },
  { id: 'bales', x: 480, y: 1800, names: N('the hay bales', '乾草堆', 'ほしくさ') },
  { id: 'sky', x: 1300, y: 300, names: N('the sky', '天空', 'そら') },
], 606);

// ═════════════════════════ 7. Forest ═════════════════════════
const STREAM = [[1100, 960], [1320, 960], [1500, 1060], [1900, 1180], [2350, 1330], [W, 1420], [W, 1620], [2300, 1520], [1850, 1360], [1420, 1200], [1150, 1060]];
const STUMP = [[300, 1660], [720, 1660], [740, 1950], [280, 1950]];
function forest(v) {
  const r = rng(77), night = v === 'night', autumn = v === 'autumn';
  const leaf = autumn ? '#F0A048' : '#5FA85A', leaf2 = autumn ? '#E8783A' : '#4E8A4E', ground = autumn ? ['#D9B070', '#B8884E'] : ['#9CCB78', '#6FA85A'];
  let s = svgOpen(lg('sky', night ? [[0, '#1A2458'], [1, '#3A4A7A']] : [[0, '#BFE3F7'], [1, '#F2F8EC']]) + lg('ground', ground.map((c, i) => [i, c])) + lg('water', [[0, '#8EE0E6'], [1, '#4FB0D0']], 1, 1));
  s += `<rect width="${W}" height="1000" fill="url(#sky)"/>`;
  if (night) s += stars(r, 60, 500) + `<circle cx="1400" cy="220" r="70" fill="#FFF6D0"/>`;
  // distant tree layers
  for (const [y, c, sz] of [[620, autumn ? '#E8B888' : '#A8D49A', 120], [800, autumn ? '#D99A60' : '#7DBE6A', 160]]) {
    let d = `M0 ${y + 300}`;
    for (let x = 0; x <= W; x += sz) d += ` Q${x + sz / 2} ${y - 60 - r() * 120} ${x + sz} ${y + r() * 30}`;
    s += `<path d="${d} L${W} 1100 L0 1100Z" fill="${night ? dk(c, 0.45) : c}"/>`;
  }
  s += `<rect y="950" width="${W}" height="${H - 950}" fill="url(#ground)"/>`;
  // stream + log bridge
  s += `<path d="${polyD(STREAM)}" fill="url(#water)" stroke="#3F8AB0" stroke-width="8"/>`;
  for (let i = 0; i < 10; i++) { const t = r(); const x = 1300 + t * 1300, y = 1060 + t * 380; s += `<path d="M${x} ${y} q20 -10 40 0" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/>`; }
  s += `<path d="M1750 1290 L2060 1180 L2080 1230 L1770 1345Z" ${pp('#A9744F')}/><ellipse cx="2070" cy="1205" rx="20" ry="28" fill="#D9B07A" stroke="#8A5A3C" stroke-width="5"/>`;
  // mid tree, big tree left, tree-house tree right
  s += roundTree(1660, 1000, 640, leaf, '#8A5A3C');
  s += `<path d="M120 0 L380 0 L360 1250 Q420 1340 470 1360 L60 1360 Q110 1330 130 1250Z" ${pp('#8A5A3C', 8)}/><path d="M340 560 Q500 520 720 512" fill="none" stroke="#8A5A3C" stroke-width="44"/>`;
  s += `<path d="M2380 0 L2620 0 L2600 1200 Q2650 1260 2700 1280 L2300 1280 Q2370 1240 2390 1200Z" ${pp('#7A4A30', 8)}/>`;
  s += `<rect x="2070" y="420" width="440" height="230" rx="14" ${pp('#C9925E')}/><path d="M2040 430 L2290 300 L2540 430Z" ${pp('#D9574A')}/><rect x="2200" y="490" width="110" height="110" rx="12" fill="${night ? '#FFD86A' : '#BFE3F7'}" stroke="#8A5A3C" stroke-width="6"/>`;
  s += `<rect x="2050" y="640" width="480" height="24" rx="8" ${pp('#A9744F', 5)}/>`;
  for (let y = 680; y < 1220; y += 60) s += `<path d="M2120 ${y} L2190 ${y}" stroke="#A9744F" stroke-width="10"/>`;
  s += `<path d="M2120 664 L2120 1220 M2190 664 L2190 1220" stroke="#A9744F" stroke-width="10"/>`;
  // canopy across the top
  for (let x = -100; x < W + 100; x += 230) s += `<circle cx="${x}" cy="${40 + r() * 80}" r="${180 + r() * 60}" ${pp(r() < 0.5 ? leaf : leaf2, 6)}/>`;
  // mossy rock (anchor for "between")
  s += `<path d="M1500 1800 Q1490 1680 1600 1660 Q1720 1640 1790 1700 Q1840 1780 1800 1800Z" ${pp('#A0A0A8')}/><path d="M1530 1690 Q1620 1650 1720 1670" stroke="#7DBE6A" stroke-width="16" fill="none"/>`;
  s += tufts(r, 30, 1100, 2040, autumn ? '#B87A3E' : '#4E8A3E');
  if (night) { s += tint('#141A48', 0.25); for (let i = 0; i < 40; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(800 + r() * 1200).toFixed(0)}" r="6" fill="#FFF6A0" opacity=".9"/>`; }
  return s + svgClose;
}
const frFront = {
  depth: 3, shapes: [STUMP],
  draw: (v) => {
    const night = v === 'night';
    let s = `<path d="M300 1660 L300 1900 Q260 1950 230 1960 L790 1960 Q760 1950 720 1900 L720 1660Z" ${pp(night ? '#6A4A3A' : '#A9744F', 8)}/>`;
    s += `<ellipse cx="510" cy="1660" rx="210" ry="56" ${pp(night ? '#A89070' : '#E8C890', 7)}/>`;
    for (let k = 1; k < 4; k++) s += `<ellipse cx="510" cy="1660" rx="${210 * k / 4}" ry="${56 * k / 4}" fill="none" stroke="#B89A6A" stroke-width="5"/>`;
    return s;
  },
};
const frData = () => buildData('forest', [
  { id: 'sky', surface: 'sky', depth: 1, n: 4, gap: 300, poly: rect(800, 300, 1900, 420), scale: [0.7, 0.7], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'branch', surface: 'tree', depth: 1, n: 3, gap: 150, poly: rect(430, 500, 700, 506), scale: [0.62, 0.62], rel: 'on', anchor: 'bigtree', area: 'on the big branch' },
  { id: 'midtree', surface: 'tree', depth: 1, n: 4, gap: 150, poly: ell(1660, 540, 150, 90), scale: [0.58, 0.6], rel: 'in', anchor: 'midtree', area: 'in the tree', tone: 'green' },
  { id: 'treehouse', surface: 'shelf', depth: 1, n: 3, gap: 150, poly: rect(2090, 636, 2480, 640), scale: [0.58, 0.58], rel: 'in', anchor: 'treehouse', area: 'at the tree house' },
  { id: 'stream', surface: 'water', depth: 2, n: 6, gap: 200, poly: [[1380, 1110], [1900, 1260], [2450, 1440], [2600, 1480], [2350, 1440], [1850, 1290], [1400, 1140]], scale: [0.66, 0.74], rel: 'in', anchor: 'stream', area: 'in the stream', tone: 'blue' },
  { id: 'log', surface: 'ground', depth: 2, n: 2, gap: 120, poly: [[1820, 1268], [1990, 1206], [1992, 1210], [1822, 1272]], scale: [0.66, 0.66], rel: 'on', anchor: 'log', area: 'on the log bridge' },
  { id: 'floor-back-left', surface: 'ground', depth: 2, n: 6, poly: rect(480, 1000, 1080, 1160), scale: [0.66, 0.72], rel: 'next_to', anchor: 'bigtree', area: 'by the big tree', tone: 'green' },
  { id: 'floor-back-right', surface: 'ground', depth: 2, n: 3, poly: rect(1760, 990, 2060, 1080), scale: [0.64, 0.66], rel: 'next_to', anchor: 'treehouse', area: 'under the tree house', tone: 'green' },
  { id: 'floor-mid', surface: 'ground', depth: 3, n: 9, poly: [[780, 1240], [1350, 1240], [1780, 1420], [1780, 1600], [780, 1600]], scale: [0.76, 0.84], rel: 'next_to', anchor: 'stream', area: 'by the stream', tone: 'green' },
  { id: 'floor-right', surface: 'ground', depth: 3, n: 4, poly: rect(1950, 1640, 2650, 1780), scale: [0.86, 0.9], rel: 'next_to', anchor: 'stream', area: 'by the stream', tone: 'green' },
  { id: 'between', surface: 'ground', depth: 3, n: 3, poly: rect(820, 1690, 1430, 1780), scale: [0.88, 0.9], rel: 'between', anchor: 'stump', anchor2: 'rock', area: 'between the stump and the rock' },
  { id: 'front', surface: 'ground', depth: 4, n: 8, poly: rect(820, 1840, 2650, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'rock', area: 'at the front', tone: 'green' },
  { id: 'behind-stump', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(340, 1560, 680, 1700), scale: [0.86, 0.86], rel: 'behind', anchor: 'stump', area: 'behind the tree stump' },
], [
  { id: 'bigtree', x: 250, y: 700, names: N('the big tree', '大樹', 'おおきな き') },
  { id: 'midtree', x: 1660, y: 560, names: N('the little tree', '小樹', 'ちいさな き') },
  { id: 'treehouse', x: 2290, y: 520, names: N('the tree house', '樹屋', 'ツリーハウス') },
  { id: 'stream', x: 1900, y: 1290, names: N('the stream', '小溪', 'おがわ') },
  { id: 'log', x: 1910, y: 1260, names: N('the log bridge', '獨木橋', 'まるきばし') },
  { id: 'stump', x: 510, y: 1760, names: N('the tree stump', '樹樁', 'きりかぶ') },
  { id: 'rock', x: 1650, y: 1730, names: N('the mossy rock', '大石頭', 'こけの いわ') },
  { id: 'sky', x: 1350, y: 360, names: N('the sky', '天空', 'そら') },
], 707);

// ═════════════════════════ 8. Park ═════════════════════════
const BUSH = [[2160, 1700], [2640, 1700], [2660, 1960], [2140, 1960]];
function park(v) {
  const r = rng(88), snow = v === 'snow', sunset = v === 'sunset';
  const g1 = snow ? '#F4F8FD' : sunset ? '#A8C06A' : '#9CD07A', g2 = snow ? '#D6E4F5' : sunset ? '#7A9A4A' : '#6FB85C';
  let s = svgOpen(lg('sky', snow ? [[0, '#A8C4E8'], [1, '#EEF4FB']] : sunset ? [[0, '#6A5AA8'], [0.55, '#F09A8A'], [1, '#FFD49A']] : [[0, '#6FA8EE'], [1, '#DDEBFA']])
    + lg('grass', [[0, g1], [1, g2]]) + lg('pond', snow ? [[0, '#DDEFFA'], [1, '#A8CCE6']] : [[0, '#8EE0E6'], [1, '#4FB0D0']]));
  s += `<rect width="${W}" height="950" fill="url(#sky)"/>`;
  for (const [x, y, z] of [[500, 220, 150], [1400, 160, 190], [2300, 300, 140]]) s += cloud(x, y, z, r, { fill: sunset ? '#FFE0D0' : '#fff', shade: sunset ? '#D8A0B0' : '#D9E6F7' });
  for (let x = -60; x < W + 100; x += 170) s += `<circle cx="${x}" cy="${820 + r() * 50}" r="${110 + r() * 50}" ${pp(snow ? '#C8D8D0' : sunset ? '#6A8A4A' : '#5FA85A', 5)}/>`;
  s += `<rect y="880" width="${W}" height="${H - 880}" fill="url(#grass)"/>`;
  s += roundTree(1700, 1080, 600, snow ? '#C8D8C8' : sunset ? '#7A9A4A' : '#6FB85C', '#8A5A3C', snow);
  // slide
  s += `<path d="M300 1160 L330 700 M420 1160 L440 700" stroke="#55506A" stroke-width="14"/>`;
  for (let y = 760; y < 1150; y += 70) s += `<path d="M318 ${y} L436 ${y}" stroke="#55506A" stroke-width="10"/>`;
  s += `<rect x="300" y="680" width="170" height="40" rx="10" ${pp('#FFC94A')}/><path d="M450 700 Q620 760 700 1060 Q720 1140 820 1150 L830 1110 Q760 1100 744 1040 Q670 740 470 680Z" ${pp('#E8473A')}/>`;
  // swings
  s += `<path d="M950 1200 L1030 640 L1360 640 L1440 1200" fill="none" stroke="#4A86E8" stroke-width="22"/><path d="M1030 640 L1360 640" stroke="#3A6AC8" stroke-width="26"/>`;
  for (const x of [1100, 1290]) s += `<path d="M${x - 40} 650 L${x - 40} 990 M${x + 40} 650 L${x + 40} 990" stroke="#8A8A98" stroke-width="5"/><rect x="${x - 55}" y="990" width="110" height="20" rx="6" ${pp('#FFC94A', 4)}/>`;
  // pond with fountain
  s += `<ellipse cx="2300" cy="1160" rx="340" ry="105" fill="url(#pond)" stroke="#8AA8B8" stroke-width="16"/>`;
  s += `<rect x="2280" y="1000" width="40" height="150" fill="#C8C8D0"/><ellipse cx="2300" cy="1000" rx="90" ry="24" ${pp('#D8D8E0')}/>`;
  if (!snow) s += `<path d="M2300 990 Q2260 900 2220 990 M2300 990 Q2340 900 2380 990 M2300 990 L2300 900" stroke="#BFEFFF" stroke-width="10" fill="none" opacity=".9"/>`;
  // sandbox
  s += `<path d="M1440 1440 L2010 1440 L2030 1660 L1420 1660Z" ${pp('#C9925E', 8)}/><path d="M1470 1465 L1980 1465 L1995 1635 L1455 1635Z" fill="${snow ? '#F4F8FD' : '#F6DDA8'}"/>`;
  // bench
  s += `<rect x="700" y="1500" width="360" height="40" rx="10" ${pp('#B87A4E', 5)}/><rect x="700" y="1562" width="360" height="22" rx="8" ${pp('#B87A4E', 5)}/><path d="M720 1584 L720 1650 M1040 1584 L1040 1650" stroke="#55506A" stroke-width="12"/>`;
  // picnic blanket
  s += `<path d="M960 1720 L1540 1720 L1580 1890 L920 1890Z" fill="#fff" stroke="#E0C0C0" stroke-width="6"/>`;
  for (let k = 0; k < 8; k++) s += `<path d="M${960 + k * 75} 1720 L${940 + k * 85} 1890" stroke="#E8473A" stroke-width="26" opacity=".7"/>`;
  for (const y of [1770, 1840]) s += `<path d="M945 ${y} L1560 ${y}" stroke="#E8473A" stroke-width="22" opacity=".6"/>`;
  s += tufts(r, snow ? 0 : 40, 1250, 2040, sunset ? '#6A7A2A' : '#4E9A3E');
  if (sunset) s += tint('#FF8A4A', 0.08);
  return s + svgClose;
}
const pkFront = {
  depth: 3, shapes: [BUSH],
  draw: (v) => {
    const c = v === 'snow' ? '#C8D8C8' : v === 'sunset' ? '#6A8A3A' : '#5FA85A';
    let s = '';
    for (const [x, y, rr] of [[2220, 1840, 120], [2350, 1770, 140], [2500, 1790, 140], [2600, 1870, 110], [2400, 1890, 130]]) s += `<circle cx="${x}" cy="${y}" r="${rr}" ${pp(c, 7)}/>`;
    if (v === 'snow') s += `<path d="M2200 1740 Q2350 1600 2600 1700 Q2400 1690 2200 1740Z" fill="#fff"/>`;
    return s;
  },
};
const pkData = () => buildData('park', [
  { id: 'sky', surface: 'sky', depth: 1, n: 7, gap: 300, poly: rect(150, 100, 2550, 520), scale: [0.76, 0.78], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'tree', surface: 'tree', depth: 1, n: 4, gap: 150, poly: ell(1700, 720, 170, 110), scale: [0.6, 0.62], rel: 'in', anchor: 'tree', area: 'in the big tree', tone: 'green' },
  { id: 'slide', surface: 'ground', depth: 2, n: 5, poly: rect(160, 1180, 940, 1250), scale: [0.72, 0.74], rel: 'next_to', anchor: 'slide', area: 'by the slide', tone: 'green' },
  { id: 'swing1', surface: 'bench', depth: 2, n: 1, poly: rect(1090, 988, 1110, 992), scale: [0.62, 0.62], rel: 'on', anchor: 'swings', area: 'on a swing' },
  { id: 'swing2', surface: 'bench', depth: 2, n: 1, poly: rect(1280, 988, 1300, 992), scale: [0.62, 0.62], rel: 'on', anchor: 'swings', area: 'on a swing' },
  { id: 'under-swings', surface: 'ground', depth: 2, n: 3, gap: 140, poly: rect(1010, 1170, 1380, 1230), scale: [0.72, 0.74], rel: 'under', anchor: 'swings', area: 'under the swings', tone: 'green' },
  { id: 'pond', surface: 'water', depth: 2, n: 4, gap: 160, poly: [...ell(2300, 1170, 260, 60)].filter(([x]) => x < 2230 || x > 2370), scale: [0.68, 0.7], rel: 'in', anchor: 'pond', area: 'in the fountain pond', tone: 'blue' },
  { id: 'lawn-back', surface: 'ground', depth: 2, n: 5, poly: rect(1460, 1290, 2620, 1360), scale: [0.76, 0.78], rel: 'next_to', anchor: 'pond', area: 'by the fountain', tone: 'green' },
  { id: 'lawn-mid', surface: 'ground', depth: 3, n: 6, poly: rect(100, 1330, 1380, 1460), scale: [0.8, 0.84], rel: 'next_to', anchor: 'swings', area: 'on the grass', tone: 'green' },
  { id: 'bench', surface: 'bench', depth: 3, n: 3, gap: 130, poly: rect(730, 1562, 1030, 1566), scale: [0.84, 0.84], rel: 'on', anchor: 'bench', area: 'on the bench' },
  { id: 'sandbox', surface: 'ground', depth: 3, n: 6, gap: 160, poly: rect(1490, 1490, 1960, 1620), scale: [0.86, 0.9], rel: 'in', anchor: 'sandbox', area: 'in the sandbox', tone: 'yellow' },
  { id: 'between', surface: 'ground', depth: 3, n: 3, poly: rect(1090, 1590, 1400, 1690), scale: [0.9, 0.92], rel: 'between', anchor: 'bench', anchor2: 'sandbox', area: 'between the bench and the sandbox', tone: 'green' },
  { id: 'blanket', surface: 'table', depth: 4, n: 5, gap: 150, poly: rect(1000, 1760, 1500, 1860), scale: [0.9, 0.94], rel: 'on', anchor: 'blanket', area: 'on the picnic blanket', tone: 'red' },
  { id: 'front-left', surface: 'ground', depth: 4, n: 5, poly: rect(100, 1880, 900, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'blanket', area: 'at the front', tone: 'green' },
  { id: 'front-right', surface: 'ground', depth: 4, n: 3, poly: rect(1620, 1880, 2080, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'bush', area: 'at the front', tone: 'green' },
  { id: 'behind-bush', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(2230, 1640, 2580, 1770), scale: [0.88, 0.88], rel: 'behind', anchor: 'bush', area: 'behind the bush' },
], [
  { id: 'slide', x: 560, y: 900, names: N('the slide', '溜滑梯', 'すべりだい') },
  { id: 'swings', x: 1195, y: 900, names: N('the swings', '盪鞦韆', 'ブランコ') },
  { id: 'tree', x: 1700, y: 740, names: N('the big tree', '大樹', 'おおきな き') },
  { id: 'pond', x: 2300, y: 1160, names: N('the fountain', '噴水池', 'ふんすい') },
  { id: 'bench', x: 880, y: 1560, names: N('the bench', '長椅子', 'ベンチ') },
  { id: 'sandbox', x: 1725, y: 1550, names: N('the sandbox', '沙坑', 'すなば') },
  { id: 'blanket', x: 1250, y: 1800, names: N('the picnic blanket', '野餐墊', 'レジャーシート') },
  { id: 'bush', x: 2400, y: 1820, names: N('the bush', '樹叢', 'しげみ') },
  { id: 'sky', x: 1300, y: 300, names: N('the sky', '天空', 'そら') },
], 808);

// ═════════════════════════ 9. Home ═════════════════════════
const TOYBOX = [[2150, 1745], [2560, 1745], [2560, 1960], [2150, 1960]];
const PLANT = [[40, 1560], [360, 1560], [330, 1960], [70, 1960]];
function home(v) {
  const r = rng(99), night = v === 'night';
  let s = svgOpen(lg('kwall', [[0, '#DDF2E6'], [1, '#C8E8D4']]) + lg('lwall', [[0, '#FFE4D0'], [1, '#F8D0B8']]) + lg('floor', [[0, '#D9A574'], [1, '#B8804E']])
    + lg('win', night ? [[0, '#1A2458'], [1, '#3A4A7A']] : [[0, '#8FBCEB'], [1, '#DDEBFA']]) + rg('glow', [[0, '#FFE8A0', 0.7], [1, '#FFE8A0', 0]]));
  s += `<rect width="1160" height="1260" fill="url(#kwall)"/><rect x="1160" width="${W - 1160}" height="1260" fill="url(#lwall)"/>`;
  for (let x = 1220; x < W; x += 120) s += `<path d="M${x} 0 L${x} 1260" stroke="#F0BCA0" stroke-width="10" opacity=".35"/>`;
  s += `<rect y="1250" width="${W}" height="${H - 1250}" fill="url(#floor)"/>`;
  for (let y = 1330; y < H; y += 100) s += `<path d="M0 ${y} L${W} ${y}" stroke="#A8743E" stroke-width="4" opacity=".4"/>`;
  s += `<rect y="1250" width="1160" height="${H - 1250}" fill="#E8F0F4" opacity=".55"/>`;
  for (let x = 0; x < 1160; x += 110) s += `<path d="M${x} 1250 L${x} ${H}" stroke="#C8D8E0" stroke-width="4"/>`;
  s += `<rect y="1240" width="${W}" height="18" fill="#A8743E"/>`;
  // kitchen: cabinets, window, counter, fridge
  s += `<rect x="60" y="130" width="860" height="280" rx="14" ${pp('#FFF6E6')}/>`;
  for (let x = 60; x < 900; x += 215) s += `<rect x="${x + 14}" y="146" width="186" height="248" rx="10" fill="none" stroke="#E0D0B8" stroke-width="6"/><circle cx="${x + 180}" cy="270" r="8" fill="#C9A070"/>`;
  s += `<rect x="380" y="460" width="420" height="300" rx="14" fill="url(#win)" stroke="#FFF6E6" stroke-width="20"/><path d="M590 460 L590 760 M380 610 L800 610" stroke="#FFF6E6" stroke-width="14"/>`;
  if (night) s += `<circle cx="720" cy="520" r="30" fill="#FFF6D0"/>`; else s += `<g opacity=".9">${cloud(500, 540, 50, r)}</g>`;
  s += `<rect x="360" y="764" width="460" height="22" rx="8" ${pp('#E8D2B0', 5)}/>`;
  s += `<rect x="40" y="990" width="900" height="260" ${pp('#BFE0C8')}/>`;
  for (let x = 40; x < 900; x += 225) s += `<rect x="${x + 14}" y="1006" width="196" height="228" rx="10" fill="none" stroke="#9AC8A8" stroke-width="6"/>`;
  s += `<rect x="30" y="944" width="920" height="50" rx="10" ${pp('#F2EEE4', 5)}/>`;
  s += `<rect x="950" y="380" width="200" height="870" rx="24" ${pp('#F7F7FB')}/><path d="M950 700 L1150 700" stroke="#C8C8D8" stroke-width="6"/><rect x="1110" y="520" width="14" height="120" rx="6" fill="#B8B8C8"/><rect x="1110" y="760" width="14" height="160" rx="6" fill="#B8B8C8"/>`;
  // living room: picture frames, sofa, bookshelf
  s += `<rect x="1360" y="300" width="300" height="220" rx="10" fill="#BFE3F7" stroke="#C9925E" stroke-width="16"/><path d="M1370 500 Q1450 380 1520 460 Q1580 400 1650 500Z" fill="#7DBE6A"/><circle cx="1600" cy="360" r="26" fill="#FFE27A"/>`;
  s += `<rect x="1740" y="340" width="220" height="160" rx="10" fill="#FFD8E8" stroke="#C9925E" stroke-width="16"/><circle cx="1850" cy="420" r="40" fill="#FF9EC0"/>`;
  s += `<rect x="1240" y="860" width="820" height="240" rx="50" ${pp('#6A8AD8')}/><rect x="1250" y="1080" width="800" height="70" rx="26" ${pp('#7A9AE8')}/>`;
  s += `<rect x="1200" y="960" width="110" height="260" rx="40" ${pp('#5A7AC8')}/><rect x="1990" y="960" width="110" height="260" rx="40" ${pp('#5A7AC8')}/><path d="M1270 1220 L1270 1260 M2030 1220 L2030 1260" stroke="#55506A" stroke-width="14"/>`;
  s += `<rect x="2230" y="280" width="440" height="980" rx="10" ${pp('#B87A4E')}/><rect x="2260" y="300" width="380" height="940" fill="#9A6440"/>`;
  for (const y of [560, 820, 1080]) s += `<rect x="2250" y="${y}" width="400" height="26" rx="6" ${pp('#C9925E', 5)}/>`;
  for (let k = 0; k < 7; k++) s += `<rect x="${2280 + k * 30}" y="${440 + (k % 3) * 10}" width="24" height="${120 - (k % 3) * 10}" rx="4" fill="${['#E8473A', '#4A86E8', '#FFC94A', '#6FB85C', '#A27BE0'][k % 5]}" opacity=".85"/>`;
  // ceiling light
  s += `<path d="M1700 0 L1700 120" stroke="#55506A" stroke-width="6"/><path d="M1620 120 L1780 120 L1740 180 L1660 180Z" fill="#FFF6D6" stroke="#C9A070" stroke-width="5"/>`;
  if (night) s += `<circle cx="1700" cy="200" r="400" fill="url(#glow)"/>`;
  // dining table + chairs
  s += `<path d="M330 1500 L330 1800 M970 1500 L970 1800 M400 1480 L400 1740 M900 1480 L900 1740" stroke="#8A5A3C" stroke-width="20"/>`;
  s += `<path d="M300 1400 L1000 1400 L1030 1480 L270 1480Z" ${pp('#C9925E')}/><rect x="270" y="1476" width="760" height="30" ${pp('#A9744F', 5)}/>`;
  for (const x of [180, 1120]) s += `<rect x="${x - 50}" y="1250" width="100" height="220" rx="16" ${pp('#E8B888')}/><rect x="${x - 60}" y="1460" width="120" height="30" rx="8" ${pp('#D9A574')}/><path d="M${x - 45} 1490 L${x - 45} 1700 M${x + 45} 1490 L${x + 45} 1700" stroke="#A9744F" stroke-width="12"/>`;
  // rug + coffee table
  s += `<ellipse cx="1650" cy="1690" rx="560" ry="180" fill="#FFB8A0" stroke="#E8987A" stroke-width="10"/><ellipse cx="1650" cy="1690" rx="440" ry="130" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="30 20"/>`;
  s += `<path d="M1460 1510 L1460 1620 M1840 1510 L1840 1620" stroke="#8A5A3C" stroke-width="18"/><rect x="1420" y="1480" width="460" height="36" rx="12" ${pp('#C9925E')}/>`;
  if (night) s += tint('#1A2050', 0.12);
  return s + svgClose;
}
const hmFront = {
  depth: 3, shapes: [TOYBOX, PLANT],
  draw: (v) => {
    let s = `<rect x="2150" y="1745" width="410" height="215" rx="14" ${pp('#FFC94A', 8)}/><rect x="2150" y="1745" width="410" height="34" rx="10" ${pp('#E8A82A', 6)}/>`;
    s += `<circle cx="2260" cy="1870" r="40" fill="#E8473A"/><path d="M2380 1840 L2420 1910 L2340 1910Z" fill="#4A86E8"/><rect x="2450" y="1830" width="70" height="70" rx="10" fill="#6FB85C"/>`;
    for (const [x, y, a] of [[200, 1640, -30], [120, 1620, -60], [270, 1610, 10], [80, 1700, -80], [320, 1680, 40], [200, 1580, -5]]) s += `<ellipse cx="${x}" cy="${y}" rx="40" ry="110" transform="rotate(${a} ${x} ${y})" ${pp('#5FA85A', 5)}/>`;
    s += `<path d="M90 1740 L310 1740 L290 1960 L110 1960Z" ${pp('#D9774E', 7)}/>`;
    return s + (v === 'night' ? `<rect width="${W}" height="${H}" fill="#1A2050" opacity=".0"/>` : '');
  },
};
const hmData = () => buildData('home', [
  { id: 'counter', surface: 'table', depth: 1, n: 6, gap: 150, poly: rect(90, 946, 900, 952), scale: [0.6, 0.6], rel: 'on', anchor: 'counter', area: 'on the kitchen counter' },
  { id: 'sill', surface: 'sill', depth: 1, n: 3, gap: 130, poly: rect(390, 766, 790, 770), scale: [0.55, 0.55], rel: 'next_to', anchor: 'window', area: 'by the window' },
  { id: 'fridge-top', surface: 'shelf', depth: 1, n: 1, poly: rect(1040, 376, 1060, 380), scale: [0.55, 0.55], rel: 'on', anchor: 'fridge', area: 'on the fridge' },
  ...[560, 820, 1080].map((y, i) => ({ id: `shelf${i}`, surface: 'shelf', depth: 1, n: 3, gap: 130, poly: rect(2290, y - 2, 2610, y + 2), scale: [0.52, 0.52], rel: 'on', anchor: 'bookshelf', area: 'on the bookshelf' })),
  { id: 'sofa', surface: 'bench', depth: 2, n: 4, gap: 170, poly: rect(1320, 1092, 1980, 1100), scale: [0.7, 0.7], rel: 'on', anchor: 'sofa', area: 'on the sofa' },
  { id: 'between', surface: 'ground', depth: 2, n: 2, gap: 100, poly: rect(2120, 1280, 2210, 1300), scale: [0.7, 0.7], rel: 'between', anchor: 'sofa', anchor2: 'bookshelf', area: 'between the sofa and the bookshelf' },
  { id: 'kitchen-floor', surface: 'ground', depth: 2, n: 4, gap: 190, poly: rect(80, 1290, 900, 1360), scale: [0.72, 0.74], rel: 'in', anchor: 'kitchen', area: 'in the kitchen' },
  { id: 'table', surface: 'table', depth: 2, n: 6, gap: 150, poly: rect(340, 1420, 960, 1470), scale: [0.76, 0.78], rel: 'on', anchor: 'table', area: 'on the dining table' },
  { id: 'under-table', surface: 'ground', depth: 3, n: 3, gap: 150, poly: rect(420, 1740, 880, 1790), scale: [0.8, 0.8], rel: 'under', anchor: 'table', area: 'under the dining table' },
  { id: 'coffee', surface: 'table', depth: 3, n: 4, gap: 120, poly: rect(1450, 1490, 1850, 1496), scale: [0.76, 0.76], rel: 'on', anchor: 'coffeetable', area: 'on the little table' },
  { id: 'rug', surface: 'ground', depth: 3, n: 6, gap: 170, poly: ell(1650, 1710, 420, 100), scale: [0.84, 0.88], rel: 'on', anchor: 'rug', area: 'on the rug', tone: 'pink' },
  { id: 'front', surface: 'ground', depth: 4, n: 7, poly: rect(420, 1890, 2080, 2010), scale: [1, 1.05], rel: 'next_to', anchor: 'rug', area: 'at the front' },
  { id: 'in-toybox', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(2220, 1740, 2490, 1830), scale: [0.8, 0.8], rel: 'in', anchor: 'toybox', area: 'in the toy box' },
  { id: 'behind-plant', surface: 'ground', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(280, 1600, 440, 1720), scale: [0.82, 0.82], rel: 'behind', anchor: 'plant', area: 'behind the big plant' },
], [
  { id: 'kitchen', x: 500, y: 1100, names: N('the kitchen', '廚房', 'だいどころ') },
  { id: 'counter', x: 480, y: 960, names: N('the kitchen counter', '流理台', 'ながしだい') },
  { id: 'window', x: 590, y: 610, names: N('the window', '窗戶', 'まど') },
  { id: 'fridge', x: 1050, y: 800, names: N('the fridge', '冰箱', 'れいぞうこ') },
  { id: 'bookshelf', x: 2450, y: 760, names: N('the bookshelf', '書架', 'ほんだな') },
  { id: 'sofa', x: 1650, y: 1000, names: N('the sofa', '沙發', 'ソファ') },
  { id: 'table', x: 650, y: 1450, names: N('the dining table', '餐桌', 'テーブル') },
  { id: 'coffeetable', x: 1650, y: 1500, names: N('the little table', '小茶几', 'ちいさな テーブル') },
  { id: 'rug', x: 1650, y: 1690, names: N('the rug', '地毯', 'じゅうたん') },
  { id: 'toybox', x: 2355, y: 1850, names: N('the toy box', '玩具箱', 'おもちゃばこ') },
  { id: 'plant', x: 200, y: 1760, names: N('the big plant', '大盆栽', 'おおきな うえき') },
], 909);

// ═════════════════════════ 10. Harbour & underwater ═════════════════════════
const CORAL = [[2000, 1590], [2080, 1560], [2600, 1560], [2680, 1600], [2690, 1990], [1990, 1990]];
function harbour(v) {
  const r = rng(111), sunset = v === 'sunset';
  let s = svgOpen(lg('sky', sunset ? [[0, '#6A5AA8'], [0.55, '#F09A8A'], [1, '#FFD49A']] : [[0, '#6FA8EE'], [1, '#DDEBFA']])
    + lg('sea', sunset ? [[0, '#5AA8B8'], [0.5, '#3A78A8'], [1, '#2A4A88']] : [[0, '#5FC8D8'], [0.5, '#3A90C0'], [1, '#2A5AA0']]) + lg('sand', [[0, '#F2D8A0'], [1, '#D9B878']]));
  s += `<rect width="${W}" height="880" fill="url(#sky)"/>`;
  for (const [x, y, z] of [[1200, 220, 170], [2000, 150, 140], [2550, 330, 110]]) s += cloud(x, y, z, r, { fill: sunset ? '#FFE0D0' : '#fff', shade: sunset ? '#D8A0B0' : '#D9E6F7' });
  // harbour houses on the hill
  s += `<path d="M0 520 Q300 420 760 560 L900 780 L0 780Z" fill="${sunset ? '#8A9A5A' : '#8ACA6A'}" stroke="#5FA84A" stroke-width="6"/>`;
  for (const [x, y, c] of [[60, 520, '#FFB8A0'], [230, 480, '#BFE3F7'], [400, 520, '#FFE27A'], [560, 580, '#C8E8C0'], [150, 640, '#F7E0A0'], [380, 660, '#FFD8E8']]) s += `<rect x="${x}" y="${y}" width="130" height="110" ${pp(c, 5)}/><path d="M${x - 14} ${y} L${x + 65} ${y - 60} L${x + 144} ${y}Z" ${pp('#D9574A', 5)}/><rect x="${x + 45}" y="${y + 30}" width="40" height="40" rx="6" fill="${sunset ? '#FFD86A' : '#DDF0FA'}"/>`;
  // harbour light on the breakwater
  s += `<path d="M1900 860 L2732 830 L2732 880 L1900 890Z" ${pp('#A8A0A0')}/><path d="M2330 840 L2350 560 L2430 560 L2450 840Z" ${pp('#E8473A')}/><rect x="2340" y="640" width="100" height="40" fill="#fff"/><rect x="2350" y="500" width="80" height="64" rx="10" fill="#FFF6D0" stroke="#55506A" stroke-width="6"/>`;
  // dock
  for (const x of [80, 300, 520, 740]) s += `<rect x="${x}" y="790" width="36" height="420" ${pp('#7A5A3C', 4)}/>`;
  s += `<path d="M0 760 L900 770 L900 812 L0 806Z" ${pp('#B8875A')}/>`;
  for (let x = 40; x < 900; x += 70) s += `<path d="M${x} 764 L${x + 4} 808" stroke="#8A5A3C" stroke-width="4" opacity=".6"/>`;
  // water + underwater
  s += `<rect y="860" width="${W}" height="${H - 860}" fill="url(#sea)"/>`;
  s += `<path d="M0 870 ${Array.from({ length: 24 }, (_, i) => `Q${i * 120 + 60} ${i % 2 ? 850 : 890} ${(i + 1) * 120} 870`).join(' ')}" fill="none" stroke="#fff" stroke-width="10" opacity=".8"/>`;
  for (let i = 0; i < 6; i++) { const x = 300 + i * 420; s += `<path d="M${x} 880 L${x + 160} 880 L${x + 40} 1900 L${x - 120} 1900Z" fill="#fff" opacity=".06"/>`; }
  for (let i = 0; i < 40; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(900 + r() * 1000).toFixed(0)}" r="${(4 + r() * 10).toFixed(0)}" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/>`;
  // sea floor + seaweed
  s += `<path d="M0 1840 Q400 1790 900 1830 T1800 1820 T${W} 1830 L${W} ${H} L0 ${H}Z" fill="url(#sand)"/>`;
  for (const [x, h, c] of [[700, 420, '#4E9A5A'], [740, 360, '#5FB06A'], [660, 300, '#6FB85C'], [1500, 760, '#3F8A4A'], [1540, 640, '#4E9A5A'], [1460, 560, '#5FB06A']]) {
    s += `<path d="M${x - 14} 1850 Q${x - 60} ${1850 - h * 0.5} ${x} ${1850 - h} Q${x + 50} ${1850 - h * 0.5} ${x + 14} 1850Z" ${pp(c, 4)}/>`;
  }
  if (sunset) s += tint('#FF8A4A', 0.07);
  return s + svgClose;
}
const hbFront = {
  depth: 3, shapes: [CORAL],
  draw: () => {
    let s = `<path d="${polyD(CORAL)}" ${pp('#E8987A', 8)}/>`;
    for (const [x, y, c] of [[2120, 1520, '#FF7A9A'], [2280, 1490, '#FFB04A'], [2450, 1510, '#FF7A9A'], [2580, 1530, '#C87AE0']]) s += `<path d="M${x} 1580 L${x} ${y} M${x} ${y + 30} L${x - 40} ${y - 20} M${x} ${y + 30} L${x + 40} ${y - 10}" stroke="${c}" stroke-width="20" fill="none"/>`;
    s += `<g fill="#C87060" opacity=".5"><circle cx="2150" cy="1700" r="20"/><circle cx="2400" cy="1780" r="26"/><circle cx="2560" cy="1680" r="18"/><circle cx="2280" cy="1880" r="22"/></g>`;
    return s;
  },
};
const hbData = () => buildData('harbour', [
  { id: 'sky', surface: 'sky', depth: 1, n: 6, gap: 300, poly: rect(900, 110, 2250, 520), scale: [0.72, 0.74], rel: 'in', anchor: 'sky', area: 'in the sky' },
  { id: 'dock', surface: 'ground', depth: 1, n: 5, gap: 160, poly: rect(60, 768, 860, 774), scale: [0.6, 0.6], rel: 'on', anchor: 'dock', area: 'on the dock' },
  { id: 'surface', surface: 'water', depth: 1, n: 6, gap: 220, poly: rect(980, 868, 2650, 880), scale: [0.66, 0.68], rel: 'on', anchor: 'water', area: 'on the water' },
  { id: 'under-dock', surface: 'underwater', depth: 2, n: 3, gap: 170, poly: rect(120, 980, 820, 1160), scale: [0.62, 0.64], rel: 'under', anchor: 'dock', area: 'under the dock', tone: 'blue' },
  { id: 'upper-sea', surface: 'underwater', depth: 2, n: 10, gap: 180, poly: rect(980, 1000, 2650, 1360), scale: [0.62, 0.66], rel: 'in', anchor: 'sea', area: 'in the sea', tone: 'blue' },
  { id: 'mid-left', surface: 'underwater', depth: 3, n: 4, gap: 180, poly: rect(100, 1400, 560, 1720), scale: [0.72, 0.76], rel: 'in', anchor: 'sea', area: 'in the sea', tone: 'blue' },
  { id: 'between', surface: 'underwater', depth: 3, n: 4, gap: 160, poly: rect(820, 1420, 1380, 1720), scale: [0.72, 0.76], rel: 'between', anchor: 'seaweed1', anchor2: 'seaweed2', area: 'between the seaweed', tone: 'blue' },
  { id: 'mid-right', surface: 'underwater', depth: 3, n: 3, gap: 180, poly: rect(1640, 1400, 1940, 1720), scale: [0.72, 0.76], rel: 'in', anchor: 'sea', area: 'in the sea', tone: 'blue' },
  { id: 'floor', surface: 'underwater', depth: 4, n: 9, gap: 170, poly: rect(100, 1890, 1940, 2000), scale: [0.84, 0.88], rel: 'on', anchor: 'seafloor', area: 'on the sea floor', tone: 'yellow' },
  { id: 'behind-coral', surface: 'underwater', depth: 3, n: 10, gap: 45, slotsOnly: true, poly: rect(2140, 1540, 2560, 1640), scale: [0.76, 0.76], rel: 'behind', anchor: 'coral', area: 'behind the coral' },
], [
  { id: 'dock', x: 450, y: 790, names: N('the dock', '碼頭', 'さんばし') },
  { id: 'water', x: 1800, y: 870, names: N('the water', '水面', 'すいめん') },
  { id: 'sea', x: 1700, y: 1300, names: N('the sea', '大海', 'うみ') },
  { id: 'seafloor', x: 1000, y: 1920, names: N('the sea floor', '海底', 'うみの そこ') },
  { id: 'seaweed1', x: 700, y: 1600, names: N('the short seaweed', '矮海草', 'みじかい かいそう') },
  { id: 'seaweed2', x: 1500, y: 1500, names: N('the tall seaweed', '高海草', 'ながい かいそう') },
  { id: 'coral', x: 2340, y: 1760, names: N('the coral', '珊瑚', 'サンゴ') },
  { id: 'light', x: 2390, y: 650, names: N('the harbour light', '燈塔', 'とうだい') },
  { id: 'sky', x: 1500, y: 300, names: N('the sky', '天空', 'そら') },
], 1111);

const ENVS = [
  { id: 'nightmarket', names: N('Night Market', '夜市', 'よいち'), variants: ['evening', 'night'], draw: nightmarket, front: nmFront, data: nmData, mood: '#3A3A6A' , ambient: [{ type: 'steam', x: 375, y: 1040, w: 260 }, { type: 'steam', x: 1705, y: 1040, w: 200 }] },
  { id: 'station', names: N('Station & Town', '車站和小鎮', 'えきと まち'), variants: ['day', 'rain', 'evening'], draw: station, front: stFront, data: stData, mood: '#E8DCC8' , ambient: [{ type: 'cloud', x: 1900, y: 150, w: 300, variants: ['day', 'evening'] }, { type: 'rain', variants: ['rain'] }] },
  { id: 'farm', names: N('Farm', '農場', 'ぼくじょう'), variants: ['morning', 'sunset', 'snow'], draw: farm, front: fmFront, data: fmData, mood: '#CFE8B8' , ambient: [{ type: 'cloud', x: 1100, y: 320, w: 300, variants: ['morning', 'sunset'] }, { type: 'snow', variants: ['snow'] }] },
  { id: 'forest', names: N('Forest', '森林', 'もり'), variants: ['day', 'autumn', 'night'], draw: forest, front: frFront, data: frData, mood: '#BFDDB0' , ambient: [{ type: 'fireflies', x: 0, y: 900, w: W, h: 1100, variants: ['night'] }, { type: 'leaves', variants: ['autumn'] }] },
  { id: 'park', names: N('Park', '公園', 'こうえん'), variants: ['day', 'sunset', 'snow'], draw: park, front: pkFront, data: pkData, mood: '#CFE8B8' , ambient: [{ type: 'cloud', x: 900, y: 380, w: 280, variants: ['day', 'sunset'] }, { type: 'steam', x: 2300, y: 990, w: 160, kind: 'spray', variants: ['day', 'sunset'] }, { type: 'snow', variants: ['snow'] }] },
  { id: 'home', names: N('Home', '家裡', 'おうち'), variants: ['day', 'night'], draw: home, front: hmFront, data: hmData, mood: '#F2E0D0' },
  { id: 'harbour', names: N('Harbour', '港口和海底', 'みなとと うみの なか'), variants: ['day', 'sunset'], draw: harbour, front: hbFront, data: hbData, mood: '#9CD0E0' , ambient: [{ type: 'waves', x: 0, y: 840, w: W, h: 60 }, { type: 'bubbles', x: 200, y: 1000, w: 2300, h: 850 }, { type: 'cloud', x: 1600, y: 330, w: 280 }] },
];
for (const e of ENVS) writeEnv(e);
void lt;
