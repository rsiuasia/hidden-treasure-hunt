// Hunt rules for one picture: tray, finding, counting, hints, anti-mashing, stars, explore mode.
import { generatePicture } from './generator.js';
import { data, getEnv, bgUrl, frontUrl, objectUrl, preloadImages } from './data.js';
import { speak, taskSentence, nameOf, say, numberWord, pluralOf, countedOf, thatsA, hintSentence } from './speech.js';
import { sfxTap, sfxFound, sfxRipple, sfxJingle, sfxWhoosh } from './audio.js';
import * as progress from './progress.js';

const TINTS = { evening: 'warm', sunset: 'sunset', dusk: 'dusk', night: 'night', rain: 'rain', snow: 'snow' };

export class Hunt {
  constructor({ scene, tray, hintBtn, sayBtn, peek, onDone }) {
    Object.assign(this, { scene, tray, hintBtn, sayBtn, peek, onDone });
    scene.onTap = (x, y, cx, cy) => this.tap(x, y, cx, cy);
    scene.onZoom = () => sfxWhoosh();
    hintBtn.addEventListener('click', () => this.hint());
    sayBtn.addEventListener('click', () => this.repeat());
  }

  async start({ levelNum, level, index, little, explore = false }) {
    clearTimeout(this.idleT); clearTimeout(this.pauseT);
    const picture = level.pictures[index];
    const env = await getEnv(picture.env);
    const p = progress.player();
    const out = generatePicture({ picture, level, index, objects: data.objects, env, opts: { little, sizeMul: p.adapt ? 1.1 : 1, fillerMul: p.adapt ? 0.8 : 1 } });
    Object.assign(this, { levelNum, level, index, little, env, picture, tasks: out.tasks, placements: out.placements });
    this.tray.className = 'tray mode-' + (little ? 'picture+word' : level.tray).replace('+', '-');
    this.mode = little ? 'picture+word' : level.tray;
    this.found = new Set();
    this.hintSteps = 0;
    this.hintStage = 0; this.hintTarget = null;
    this.taskHints = this.tasks.map(() => 0);
    this.badTaps = [];
    this.paused = false;
    this.explore = false;
    this.done = false;
    this.coinFound = false;
    this.current = 0; // voice mode: one task at a time
    const srcs = {};
    await Promise.all(out.placements.map(async q => { srcs[q.uid] = await objectUrl(q.id, q.color); }));
    await preloadImages(Object.values(srcs));
    await this.scene.load({ bg: bgUrl(picture.env, picture.variant), size: out.size, placements: out.placements, objects: data.objects, srcs, tint: TINTS[picture.variant], mood: env.mood, front: out.front && { url: frontUrl(picture.env, picture.variant), z: out.front.z },
      ambient: (env.ambient || []).filter(a => !a.variants || a.variants.includes(picture.variant)) });
    this.srcs = srcs;
    // restore a half-done picture
    const part = progress.getPartial(levelNum, index, little);
    if (part && !explore) {
      for (const uid of part.uids) { const q = out.placements.find(x => x.uid === uid); if (q) { this.found.add(uid); this.scene.ring(q); } }
      this.hintSteps = part.hints || 0;
      while (this.mode === 'voice' && this.current < this.tasks.length && this.taskDone(this.current)) this.current++;
    }
    this.renderTray();
    this.preloadNext();
    if (explore) { this.startExplore(); return; }
    this.resetIdle();
    setTimeout(() => this.intro(), 350);
  }

  intro() {
    if (this.mode === 'voice') return this.repeat();
    speak(say('intro'));
  }

  instances(ti) { return this.placements.filter(p => p.role === 'target' && p.task === ti); }
  taskDone(ti) { return this.instances(ti).every(p => this.found.has(p.uid)); }
  isActiveTarget(p) {
    if (p.role !== 'target' || this.found.has(p.uid)) return false;
    return this.mode !== 'voice' || p.task === this.current;
  }

  // ───────── tray ─────────
  renderTray() {
    const t = this.tray;
    t.innerHTML = '';
    this.tasks.forEach((task, ti) => {
      const inst = this.instances(ti);
      const nFound = inst.filter(p => this.found.has(p.uid)).length;
      const done = nFound === inst.length;
      const card = document.createElement('button');
      card.className = 'card' + (done ? ' done' : '') + (this.mode === 'voice' && ti === this.current && !done ? ' current' : '');
      card.dataset.ti = ti;
      const src = this.srcs[inst[0]?.uid] || './' + data.objects[task.find].art;
      const hidden = this.mode === 'voice' && !done;
      card.innerHTML = hidden ? '<span class="q">?</span>'
        : `<img src="${src}" alt="" draggable="false">`
          + (this.mode === 'picture+word' || done ? `<span class="word">${nameOf(task.find)}</span>` : '')
          + (task.count > 1 ? `<span class="badge">×${task.count}</span><span class="dots">${inst.map(p => `<i class="${this.found.has(p.uid) ? 'on' : ''}"></i>`).join('')}</span>` : '')
          + (done ? '<span class="tick">✓</span>' : '');
      card.addEventListener('click', () => {
        sfxTap();
        if (this.explore) return speak(nameOf(task.find));
        if (this.mode === 'voice') { if (done) speak(nameOf(task.find)); else if (ti === this.current) this.repeat(); return; }
        speak(done ? nameOf(task.find) : taskSentence(task, this.env));
      });
      t.appendChild(card);
    });
  }
  pulseCard(ti) {
    const c = this.tray.querySelector(`[data-ti="${ti}"]`);
    if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  }

  repeat() {
    if (this.explore || this.done) return;
    if (this.mode === 'voice') { const task = this.tasks[this.current]; if (task) speak(taskSentence(task, this.env)); return; }
    const next = this.tasks.findIndex((_, i) => !this.taskDone(i));
    if (next >= 0) speak(taskSentence(this.tasks[next], this.env));
  }

  // ───────── tapping ─────────
  tap(x, y, cx, cy) {
    if (this.paused || this.done && !this.explore) return;
    this.resetIdle();
    if (this.explore) {
      const p = this.scene.pick(x, y, () => true);
      if (p) { sfxTap(); speak(nameOf(p.id)); this.scene.wiggle(p); } else this.scene.ripple(cx, cy);
      return;
    }
    const p = this.scene.pick(x, y, q => this.isActiveTarget(q) || q.role === 'coin' && !this.coinFound);
    if (p && this.isActiveTarget(p)) return this.foundTarget(p, cx, cy);
    if (p && p.role === 'coin' && !this.coinFound) {
      this.coinFound = true; progress.addCoin(this.levelNum);
      sfxFound(); this.scene.sparkle(cx, cy); this.scene.ring(p);
      return speak(say('coin'));
    }
    if (p && p.role === 'target' && this.found.has(p.uid)) { sfxTap(); return speak(nameOf(p.id)); }
    // not a target (or not the current voice task)
    this.scene.ripple(cx, cy);
    sfxRipple();
    if (p && (this.little || this.levelNum < 10)) speak(thatsA(p.id), { soft: true });
    this.antiMash();
  }

  antiMash() {
    const now = performance.now();
    this.badTaps = this.badTaps.filter(t => now - t < 3000);
    this.badTaps.push(now);
    if (this.badTaps.length >= 6) {
      this.badTaps = [];
      this.paused = true;
      this.peekMascot();
      speak(say('lookCarefully'));
      this.pauseT = setTimeout(() => { this.paused = false; }, 2000);
    }
  }
  peekMascot() {
    this.peek.classList.remove('show'); void this.peek.offsetWidth; this.peek.classList.add('show');
    setTimeout(() => this.peek.classList.remove('show'), 2400);
  }

  foundTarget(p, cx, cy) {
    this.found.add(p.uid);
    sfxFound();
    this.scene.sparkle(cx, cy);
    this.scene.ring(p);
    this.scene.clearHint();
    if (this.hintTarget === p.uid || (this.hintTarget && this.taskDone(p.task))) { this.hintStage = 0; this.hintTarget = null; }
    const task = this.tasks[p.task];
    const inst = this.instances(p.task);
    const n = inst.filter(q => this.found.has(q.uid)).length;
    let line;
    if (task.count > 1) line = n === task.count ? say('countDone', { word: numberWord(n), plural: pluralOf(task.find), name: nameOf(task.find), counted: countedOf(task.find, n) }) : say('countFound', { word: numberWord(n) });
    else line = say('found', { name: nameOf(task.find) });
    this.renderTray();
    this.pulseCard(p.task);
    progress.savePartial(this.levelNum, this.index, this.little, [...this.found], this.hintSteps);
    if (this.tasks.every((_, i) => this.taskDone(i))) {
      speak(line).then(() => this.finish());
      return;
    }
    if (this.mode === 'voice' && this.taskDone(this.current)) {
      while (this.current < this.tasks.length && this.taskDone(this.current)) this.current++;
      this.renderTray();
      speak(line).then(() => { if (!this.done) speak(say('great') + ' ' + taskSentence(this.tasks[this.current], this.env)); });
      return;
    }
    speak(line);
  }

  // ───────── hints (小栗 with a magnifying glass) ─────────
  hintTargetPlacement() {
    if (this.hintTarget) { const p = this.placements.find(q => q.uid === this.hintTarget); if (p && !this.found.has(p.uid)) return p; }
    const ti = this.mode === 'voice' ? this.current : this.tasks.findIndex((_, i) => !this.taskDone(i));
    if (ti < 0 || ti >= this.tasks.length) return null;
    return this.instances(ti).find(q => !this.found.has(q.uid)) || null;
  }
  hint(auto = false) {
    if (this.done || this.explore) return;
    this.resetIdle();
    this.hintBtn.classList.remove('glow');
    const p = this.hintTargetPlacement();
    if (!p) return;
    if (this.hintTarget !== p.uid) { this.hintTarget = p.uid; this.hintStage = 0; }
    this.hintStage = Math.min(3, this.hintStage + 1);
    if (!auto) { this.hintSteps++; this.taskHints[p.task]++; }
    this.peekMascot();
    const slot = this.env.slots.find(s => s.id === p.slot);
    const rel = slot?.relations?.[0];
    if (this.hintStage === 1) {
      speak(rel ? hintSentence(rel, this.env) : say('hint_circle'));
    } else if (this.hintStage === 2) {
      const [W, H] = this.scene.size;
      const R = Math.sqrt((W * H) / 4 / Math.PI) * 0.8;
      const ang = Math.random() * Math.PI * 2, off = R * 0.45 * Math.random();
      const e = this.scene.placements.find(q => q.uid === p.uid);
      const cx = Math.min(W - R * 0.6, Math.max(R * 0.6, e.x + Math.cos(ang) * off));
      const cy = Math.min(H - R * 0.6, Math.max(R * 0.6, e.y - e.h * 0.4 + Math.sin(ang) * off));
      this.scene.hintCircle(cx, cy, R);
      this.scene.zoomOut();
      speak(say('hint_circle'));
    } else {
      this.scene.clearHint();
      this.scene.animateTo(p.x, p.y - p.h * 0.45, Math.max(this.scene.k, 2.5), 900).then(() => this.scene.wiggle(p));
      sfxWhoosh();
      speak(say('hint_here'));
    }
    if (!auto) progress.savePartial(this.levelNum, this.index, this.little, [...this.found], this.hintSteps);
  }
  resetIdle() {
    clearTimeout(this.idleT);
    this.hintBtn.classList.remove('glow');
    if (this.done) return;
    this.idleT = setTimeout(() => {
      this.hintBtn.classList.add('glow');
      if (this.little) this.hint(true);
    }, this.little ? 20000 : 45000);
  }

  stars() { return this.hintSteps === 0 ? 3 : this.hintSteps <= 2 ? 2 : 1; }
  taskType(t) { return t.relation ? 'relation' : t.color ? 'color' : t.count > 1 ? 'count' : 'name'; }

  finish() {
    if (this.done) return;
    this.done = true;
    clearTimeout(this.idleT);
    this.scene.clearHint();
    sfxJingle();
    const hintTypes = {};
    this.tasks.forEach((t, i) => { const k = this.taskType(t); (hintTypes[k] ||= { hints: 0, tasks: 0 }); hintTypes[k].hints += this.taskHints[i]; hintTypes[k].tasks++; });
    const stars = this.stars();
    const res = progress.recordPicture(this.levelNum, this.index, { stars, hints: this.hintSteps, hintTypes, found: this.tasks.map(t => t.find) });
    setTimeout(() => this.onDone({ stars, wonNow: res.wonNow, tasks: this.tasks, srcs: this.tasks.map((_, i) => this.srcs[this.instances(i)[0].uid]) }), 500);
  }

  startExplore() {
    this.explore = true;
    this.done = true;
    clearTimeout(this.idleT);
    this.tray.classList.add('explore');
    for (const uid of this.found) void uid;
    speak(say('explore'));
  }
  stop() { clearTimeout(this.idleT); clearTimeout(this.pauseT); this.done = true; }

  /** Warm up the next picture (background, foreground layer, every sprite) while this one is played. */
  preloadNext() {
    const next = this.level.pictures[this.index + 1];
    if (!next) return;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    idle(async () => {
      const env = await getEnv(next.env);
      const out = generatePicture({ picture: next, level: this.level, index: this.index + 1, objects: data.objects, env, opts: { little: this.little } });
      const urls = [bgUrl(next.env, next.variant), ...(env.front ? [frontUrl(next.env, next.variant)] : [])];
      for (const key of new Set(out.placements.map(q => `${q.id}|${q.color || ''}`))) { const [id, c] = key.split('|'); urls.push(await objectUrl(id, c || null)); }
      preloadImages(urls);
    });
  }
}
