// Scene viewer: one container (background + object sprites + marks) moved by a single CSS matrix.
// Gestures via Pointer Events: one finger pans, two fingers pinch-zoom, double-tap zooms 2×.
// Hit-testing is our own maths against each object's ellipse, never DOM events.
import { clamp } from './util.js';
import { hitShape } from './generator.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const MIN_HIT_CSS = 28; // half of the 56 × 56 CSS px minimum target
const TAP_MOVE = 10, TAP_MS = 350, DOUBLE_MS = 300;
/** Objects that get a little curl of steam. */
const STEAMY = new Set(['steamer', 'ramen', 'teacup', 'teapot', 'shavedice']);
const MAX_STEAM = 6;

export class SceneView {
  constructor(viewport) {
    this.vp = viewport;
    this.world = document.createElement('div');
    this.world.className = 'world';
    this.vp.appendChild(this.world);
    this.weather = document.createElement('div');
    this.weather.className = 'weather';
    this.vp.appendChild(this.weather);
    this.fx = document.createElement('div');
    this.fx.className = 'fx-layer';
    this.vp.appendChild(this.fx);
    this.k = 1; this.tx = 0; this.ty = 0; this.base = 1;
    this.size = [2732, 2048];
    this.pointers = new Map();
    this.onTap = () => {};
    this.onGesture = () => {};
    this.anim = null;
    this.bindGestures();
    new ResizeObserver(() => this.fit(true)).observe(this.vp);
  }

  get S() { return this.base * this.k; }

  /** Build the picture. placements must be sorted back-to-front. */
  async load({ bg, size, placements, objects, srcs, tint, mood, front, ambient = [] }) {
    this.size = size;
    this.placements = placements;
    this.objects = objects;
    const [W, H] = size;
    const w = this.world;
    w.innerHTML = '';
    w.style.width = W + 'px'; w.style.height = H + 'px';
    this.vp.style.background = mood || '#EAF2FB';
    const bgImg = new Image();
    bgImg.className = 'bg'; bgImg.src = bg; bgImg.draggable = false; bgImg.decoding = 'async';
    bgImg.width = W; bgImg.height = H;
    w.appendChild(bgImg);
    this.els = new Map();
    const frag = document.createDocumentFragment();
    let steam = 0;
    placements.forEach((p, i) => {
      const img = new Image();
      img.className = 'obj'; img.draggable = false; img.alt = ''; img.decoding = 'async';
      img.src = srcs[p.uid];
      const top = p.y - 0.93 * p.h;
      img.style.cssText = `left:${(p.x - p.w / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${3 * (i + 1)}`;
      if (p.flip) img.classList.add('flip');
      frag.appendChild(img);
      this.els.set(p.uid, img);
      if (STEAMY.has(p.id) && steam < MAX_STEAM) { // a curl of steam just above it
        steam++;
        frag.appendChild(this.ambientEl({ type: 'steam', small: true }, p.x - p.w * 0.35, top - p.h * 0.55, p.w * 0.7, p.h * 0.7, 3 * (i + 1) + 1, i * 0.37));
      }
    });
    // ambient motion pieces (clouds, lanterns, waves, steam, bubbles, fireflies) in scene coordinates
    for (const [k, a] of ambient.entries()) {
      if (['snow', 'rain', 'leaves'].includes(a.type)) continue;
      frag.appendChild(this.ambientEl(a, a.x * W, a.y * H, (a.w || 0.1) * W, (a.h || 0) * H, a.type === 'fireflies' ? 8500 : 1, a.delay ?? k * 0.9));
    }
    // weather in screen space (cheap: one small tiled layer moved by transform)
    const wx = ambient.find(a => ['snow', 'rain', 'leaves'].includes(a.type));
    this.weather.className = 'weather' + (wx ? ' ' + wx.type : '');
    this.weather.innerHTML = wx ? '<i class="w1"></i><i class="w2"></i>' : '';
    // foreground layer (bushes, crates, …): drawn in front of everything at or behind its depth
    if (front) {
      const f = new Image();
      f.className = 'bg front'; f.src = front.url; f.draggable = false; f.width = W; f.height = H;
      f.style.zIndex = 3 * placements.filter(p => p.z < front.z).length + 2;
      frag.appendChild(f);
    }
    w.appendChild(frag);
    // marks layer (found rings, hint circle) in scene coordinates
    this.marks = document.createElementNS(SVGNS, 'svg');
    this.marks.setAttribute('class', 'marks');
    this.marks.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.marks.setAttribute('width', W); this.marks.setAttribute('height', H);
    this.marks.innerHTML = `<defs><radialGradient id="hintglow"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".0"/><stop offset=".72" stop-color="#FFE27A" stop-opacity=".18"/><stop offset="1" stop-color="#FFC94A" stop-opacity=".5"/></radialGradient></defs>`;
    w.appendChild(this.marks);
    const t = document.createElement('div');
    t.className = 'tint' + (tint ? ' tint-' + tint : '');
    w.appendChild(t);
    const grain = document.createElement('div');
    grain.className = 'grain';
    w.appendChild(grain);
    await bgImg.decode().catch(() => {});
    this.fit(false);
  }

  /** One ambient piece. CSS animates it (transform/opacity only); it never takes taps. */
  ambientEl(a, x, y, w, h, z, delay) {
    const el = document.createElement('div');
    el.className = `amb amb-${a.type}${a.small ? ' small' : ''}${a.kind ? ' ' + a.kind : ''}`;
    el.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${w.toFixed(0)}px;${h ? `height:${h.toFixed(0)}px;` : ''}z-index:${z};--d:${(-delay).toFixed(2)}s`;
    if (a.type === 'lantern') el.innerHTML = '<img src="./art/ui/lantern.svg" alt="" draggable="false">';
    else if (a.type === 'steam') el.innerHTML = '<i></i><i></i><i></i>';
    else if (a.type === 'waves') el.innerHTML = '<i></i>';
    else if (a.type === 'bubbles' || a.type === 'fireflies') {
      for (let i = 0; i < (a.type === 'bubbles' ? 14 : 22); i++) {
        const d = document.createElement('i');
        const r = (i * 0.6180339887) % 1, r2 = (i * 0.7548776662) % 1;
        d.style.cssText = `left:${(r * 100).toFixed(1)}%;top:${(r2 * 100).toFixed(1)}%;--d:${(-i * 0.83).toFixed(2)}s;--s:${(0.6 + r2 * 0.8).toFixed(2)}`;
        el.appendChild(d);
      }
    }
    return el;
  }

  /** While the camera moves, keep the world on its own GPU layer; afterwards let Safari re-raster it sharply. */
  setMoving(on) {
    clearTimeout(this.movingT);
    if (on) this.world.classList.add('moving');
    else this.movingT = setTimeout(() => this.world.classList.remove('moving'), 250);
  }

  /** Fit whole scene in the viewport (zoom 1×). keep = keep current view centre on resize. */
  fit(keep) {
    const r = this.vp.getBoundingClientRect();
    if (!r.width) return;
    const [W, H] = this.size;
    let cx = W / 2, cy = H / 2;
    if (keep && this.vw) { cx = (this.vw / 2 - this.tx) / this.S; cy = (this.vh / 2 - this.ty) / this.S; }
    this.vw = r.width; this.vh = r.height;
    this.base = Math.min(r.width / W, r.height / H);
    if (!keep) this.k = 1;
    this.tx = this.vw / 2 - cx * this.S; this.ty = this.vh / 2 - cy * this.S;
    this.clampHard();
    this.apply();
  }

  bounds() {
    const [W, H] = this.size, S = this.S;
    const sw = W * S, sh = H * S;
    const bx = sw <= this.vw ? [(this.vw - sw) / 2, (this.vw - sw) / 2] : [this.vw - sw, 0];
    const by = sh <= this.vh ? [(this.vh - sh) / 2, (this.vh - sh) / 2] : [this.vh - sh, 0];
    return { bx, by };
  }
  clampHard() { const { bx, by } = this.bounds(); this.tx = clamp(this.tx, bx[0], bx[1]); this.ty = clamp(this.ty, by[0], by[1]); }
  clampSoft() {
    const { bx, by } = this.bounds();
    const rb = (v, lo, hi) => v < lo ? lo - (lo - v) * 0.35 : v > hi ? hi + (v - hi) * 0.35 : v;
    this.tx = rb(this.tx, bx[0], bx[1]); this.ty = rb(this.ty, by[0], by[1]);
  }
  apply() {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const S = this.S;
      this.world.style.transform = `matrix(${S},0,0,${S},${this.tx},${this.ty})`;
    });
  }

  toScene(clientX, clientY) {
    const r = this.vp.getBoundingClientRect();
    return [(clientX - r.left - this.tx) / this.S, (clientY - r.top - this.ty) / this.S];
  }
  toScreen(x, y) { return [this.tx + x * this.S, this.ty + y * this.S]; }

  // ───────── gestures ─────────
  bindGestures() {
    const vp = this.vp;
    vp.addEventListener('pointerdown', (e) => {
      vp.setPointerCapture?.(e.pointerId);
      this.stopAnim();
      this.setMoving(true);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.pan = { x: e.clientX, y: e.clientY, tx: this.tx, ty: this.ty };
        this.tapCand = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      } else if (this.pointers.size === 2) {
        this.tapCand = null;
        this.startPinch();
        this.onGesture(true);
      }
    });
    vp.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pinch && this.pointers.size >= 2) return this.movePinch();
      if (this.pan) {
        const dx = e.clientX - this.pan.x, dy = e.clientY - this.pan.y;
        if (this.tapCand && Math.hypot(dx, dy) > TAP_MOVE) { this.tapCand = null; this.onGesture(true); }
        if (!this.tapCand) { this.tx = this.pan.tx + dx; this.ty = this.pan.ty + dy; this.clampSoft(); this.apply(); }
      }
    });
    const up = (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      const tc = this.tapCand;
      if (tc && tc.id === e.pointerId && e.type === 'pointerup') {
        const moved = Math.hypot(e.clientX - tc.x, e.clientY - tc.y);
        if (moved < TAP_MOVE && performance.now() - tc.t < TAP_MS) this.handleTap(e.clientX, e.clientY);
      }
      this.tapCand = null;
      if (this.pointers.size === 1) {
        this.pinch = null;
        const [p] = this.pointers.values();
        this.pan = { x: p.x, y: p.y, tx: this.tx, ty: this.ty };
      } else if (this.pointers.size === 0) {
        this.pinch = null; this.pan = null;
        this.settle();
        this.onGesture(false);
        if (!this.anim) this.setMoving(false);
      }
    };
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      this.setMoving(true); this.setMoving(false);
      this.zoomAround(e.clientX - r.left, e.clientY - r.top, this.k * Math.exp(-e.deltaY * 0.0015));
      this.clampHard(); this.apply();
    }, { passive: false });
  }
  startPinch() {
    const [a, b] = [...this.pointers.values()];
    const r = this.vp.getBoundingClientRect();
    const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
    this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: this.k, sx: (mx - this.tx) / this.S, sy: (my - this.ty) / this.S };
  }
  movePinch() {
    const [a, b] = [...this.pointers.values()];
    const r = this.vp.getBoundingClientRect();
    const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
    let k = this.pinch.k * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d;
    k = k < 1 ? 1 - (1 - k) * 0.3 : k > 4 ? 4 + (k - 4) * 0.3 : k; // rubber band on zoom too
    this.k = Math.max(0.6, k);
    this.tx = mx - this.pinch.sx * this.S; this.ty = my - this.pinch.sy * this.S;
    this.clampSoft(); this.apply();
  }
  zoomAround(px, py, k) {
    const sx = (px - this.tx) / this.S, sy = (py - this.ty) / this.S;
    this.k = clamp(k, 1, 4);
    this.tx = px - sx * this.S; this.ty = py - sy * this.S;
  }
  /** Spring back into bounds after a gesture. */
  settle() {
    const k = clamp(this.k, 1, 4);
    const r = this.vp.getBoundingClientRect();
    const cx = (this.vw / 2 - this.tx) / this.S, cy = (this.vh / 2 - this.ty) / this.S;
    if (k !== this.k) { this.animateTo(cx, cy, k, 220); return; }
    const t0 = { tx: this.tx, ty: this.ty };
    this.clampHard();
    const t1 = { tx: this.tx, ty: this.ty };
    if (t0.tx === t1.tx && t0.ty === t1.ty) return;
    this.tx = t0.tx; this.ty = t0.ty;
    this.tween({ k: this.k, ...t0 }, { k: this.k, ...t1 }, 220);
    void r;
  }

  handleTap(cx, cy) {
    const now = performance.now();
    const last = this.lastTap;
    if (last && now - last.t < DOUBLE_MS && Math.hypot(cx - last.x, cy - last.y) < 30) {
      this.lastTap = null;
      const [sx, sy] = this.toScene(cx, cy);
      this.animateTo(sx, sy, this.k >= 3.9 ? 1 : Math.min(4, this.k * 2), 320);
      this.onZoom?.();
      return;
    }
    this.lastTap = { t: now, x: cx, y: cy };
    const [sx, sy] = this.toScene(cx, cy);
    this.onTap(sx, sy, cx, cy);
  }

  // ───────── camera animation ─────────
  stopAnim() { if (this.anim) { cancelAnimationFrame(this.anim); this.anim = null; } }
  tween(from, to, ms) {
    this.stopAnim();
    this.setMoving(true);
    const t0 = performance.now();
    return new Promise(res => {
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        this.k = from.k + (to.k - from.k) * e;
        this.tx = from.tx + (to.tx - from.tx) * e; this.ty = from.ty + (to.ty - from.ty) * e;
        this.apply();
        if (t < 1) this.anim = requestAnimationFrame(step); else { this.anim = null; if (!this.pointers.size) this.setMoving(false); res(); }
      };
      this.anim = requestAnimationFrame(step);
    });
  }
  /** Smoothly centre scene point (x, y) at zoom k. */
  animateTo(x, y, k, ms = 600) {
    const from = { k: this.k, tx: this.tx, ty: this.ty };
    this.k = clamp(k, 1, 4);
    this.tx = this.vw / 2 - x * this.S; this.ty = this.vh / 2 - y * this.S;
    this.clampHard();
    const to = { k: this.k, tx: this.tx, ty: this.ty };
    this.k = from.k; this.tx = from.tx; this.ty = from.ty;
    return this.tween(from, to, ms);
  }
  zoomOut() { return this.animateTo(this.size[0] / 2, this.size[1] / 2, 1, 450); }

  // ───────── hit testing ─────────
  /**
   * Pick the placement at scene point (x, y).
   * Rules: among shapes that contain the tap, the one drawn in front wins; if none contains it,
   * the nearest *target* whose padded area (≥ 56 CSS px on screen) contains it.
   * @param {(p)=>boolean} isTarget  which placements get the padded, forgiving area
   */
  pick(x, y, isTarget, isActive = () => true) {
    const S = this.S;
    const pad = MIN_HIT_CSS / S + 6 / S;
    let front = null, near = null, nearD = Infinity;
    for (const p of this.placements) {
      if (!isActive(p)) continue;
      const e = hitShape(p, this.objects[p.id]);
      const v = ((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2;
      if (v <= 1) { if (!front || p.z >= front.z) front = p; continue; }
      if (!isTarget(p)) continue;
      const rx = Math.max(e.rx, pad), ry = Math.max(e.ry, pad);
      const vp = ((x - e.cx) / rx) ** 2 + ((y - e.cy) / ry) ** 2;
      if (vp <= 1) { const d = Math.hypot(x - e.cx, y - e.cy); if (d < nearD) { nearD = d; near = p; } }
    }
    // a found-able target under a non-target's visible shape still wins if the tap is inside its own shape
    return front || near;
  }

  // ───────── marks & effects ─────────
  ring(p) {
    const e = hitShape(p, this.objects[p.id]);
    const r = Math.max(e.rx, e.ry) * 1.25 + 14;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'found-ring');
    // slightly uneven, hand-drawn loop
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2.15 - 0.6;
      const rr = r * (1 + Math.sin(i * 1.7) * 0.03);
      pts.push(`${(e.cx + Math.cos(a) * rr).toFixed(1)},${(e.cy + Math.sin(a) * rr * 0.92).toFixed(1)}`);
    }
    const sw = Math.max(9, r * 0.09);
    g.innerHTML = `<polyline points="${pts.join(' ')}" class="glow" stroke-width="${sw * 2.6}"/><polyline points="${pts.join(' ')}" class="line" stroke-width="${sw}"/>`
      + `<g transform="translate(${(e.cx + r * 0.72).toFixed(1)} ${(e.cy - r * 0.72).toFixed(1)}) scale(${(r / 90).toFixed(3)})"><circle r="22" fill="#7DBE6A" stroke="#fff" stroke-width="6"/><path d="M-10 0 L-3 8 L11 -8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    this.marks.appendChild(g);
  }
  hintCircle(x, y, r) {
    this.clearHint();
    const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
    c.setAttribute('class', 'hint-circle'); c.setAttribute('fill', 'url(#hintglow)');
    c.setAttribute('stroke-width', Math.max(10, r * 0.025));
    this.marks.appendChild(c);
    this.hintEl = c;
  }
  clearHint() { this.hintEl?.remove(); this.hintEl = null; }
  wiggle(p) {
    const el = this.els.get(p.uid);
    if (!el) return;
    el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
  }
  sparkle(cx, cy) {
    const r = this.vp.getBoundingClientRect();
    const x = cx - r.left, y = cy - r.top;
    const colors = ['#FFC94A', '#FF7A6B', '#9CC4F5', '#7DBE6A', '#FFB38A', '#fff'];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3, d = 50 + Math.random() * 60;
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:${colors[i % colors.length]}`;
      this.fx.appendChild(s);
      setTimeout(() => s.remove(), 800);
    }
  }
  ripple(cx, cy) {
    const r = this.vp.getBoundingClientRect();
    const s = document.createElement('div');
    s.className = 'ripple';
    s.style.left = cx - r.left + 'px'; s.style.top = cy - r.top + 'px';
    this.fx.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
  screenOf(p) {
    const e = hitShape(p, this.objects[p.id]);
    const r = this.vp.getBoundingClientRect();
    const [x, y] = this.toScreen(e.cx, e.cy);
    return [x + r.left, y + r.top];
  }
}
