// Screens: title, treasure map, level, hunt (+ done sheet, explore), rest, grown-up settings.
import { data, getLevel, getBuiltLevels, getLang, bgUrl, getEnv, objectUrl } from './data.js';
import { speak, stopSpeech, say, nameOf, configureSpeech, hasVoice, ui } from './speech.js';
import { sfxTap, sfxSparkle, sfxWhoosh, setSoundEnabled } from './audio.js';
import * as progress from './progress.js';
import { SceneView } from './scene.js';
import { Hunt } from './hunt.js';

const $ = (s, el = document) => el.querySelector(s);
const ISLANDS = [
  { icon: '🌱', c1: '#C8EBA8', c2: '#7DBE6A', s1: '#7DBE6A', s3: '#4E8A3F' },
  { icon: '🌊', c1: '#FFF0C8', c2: '#EBC688', s1: '#4FC1C9', s3: '#2F8A9A' },
  { icon: '🦆', c1: '#FFF3B8', c2: '#F2D36A', s1: '#FFA94A', s3: '#C8701E' },
  { icon: '👂', c1: '#FFE0EE', c2: '#F2A8C8', s1: '#E07AB0', s3: '#A84A80' },
  { icon: '🔍', c1: '#E8E0FF', c2: '#B8A4EA', s1: '#8A6AD8', s3: '#5A3AA8' },
  { icon: '👑', c1: '#FFE8C8', c2: '#E8A878', s1: '#E85A5A', s3: '#A8383F' },
];
const STONE_POS = [[20, 66], [35, 42], [52, 64], [68, 40], [82, 64]];
const AVATARS = { kid1: '👦', kid2: '🧒', grownup: '🧑' };
const LANGS = ['en', 'zh', 'ja'];
const ENV_IDS = ['restaurant', 'beach', 'hokkaido', 'nightmarket', 'station', 'farm', 'forest', 'park', 'home', 'harbour'];
/** Each island's treasure chest holds a set of golden stickers. */
const CHEST_SETS = [['apple', 'flower', 'butterfly'], ['fish', 'boat', 'bucket'], ['duck', 'ball', 'balloon'], ['bird', 'umbrella', 'kite'], ['car', 'hat', 'cup'], ['teapot', 'mitten', 'boot']];

let scene, hunt, built = new Set();
let cur = { level: 1, levelData: null, index: 0 };

export function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + id));
  if (id !== 'hunt') { hunt?.stop(); }
}

/** A button that must be held (toddler-proof). */
function holdButton(el, ms, fn) {
  let t = null;
  el.style.setProperty('--hold', ms + 'ms');
  const cancel = () => { clearTimeout(t); el.classList.remove('holding'); };
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); el.classList.add('holding'); t = setTimeout(() => { cancel(); fn(); }, ms); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
}

export async function initUI() {
  built = await getBuiltLevels();
  scene = new SceneView($('#viewport'));
  scene.onGesture = (on) => document.body.classList.toggle('pinching', on);
  hunt = new Hunt({ scene, tray: $('#tray'), hintBtn: $('#hintBtn'), sayBtn: $('#sayBtn'), peek: $('#peek'), onDone: showDone });
  if (/[?&]debug\b/.test(location.search)) window.__htt = { scene, hunt, progress }; // test hook
  $('#zoomOutBtn').addEventListener('click', () => { sfxWhoosh(); scene.zoomOut(); });
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', () => {
    sfxTap(); stopSpeech();
    if ($('#screen-map').classList.contains('active')) show('title'); else openMap();
  }));
  document.querySelectorAll('[data-exit]').forEach(b => holdButton(b, 1000, rest));
  holdButton($('#gearBtn'), 2000, openSettings);
  $('#backBtn').addEventListener('click', () => { sfxTap(); openMap(); });
  $('#doneExplore').addEventListener('click', startExplore);
  $('#doneNext').addEventListener('click', nextPicture);
  $('#exploreNext').addEventListener('click', nextPicture);
  $('#closeSettings').addEventListener('click', closeSettings);
  $('#resumeBtn').addEventListener('click', resume);
  $('#bookBtn').addEventListener('click', () => { sfxTap(); openBook(); });
  $('#chestOverlay').addEventListener('click', () => { $('#chestOverlay').hidden = true; });
  holdButton($('#resetBtn'), 2000, () => { progress.resetPlayer(); closeSettings(); });
  applySettings();
}

export function applySettings() {
  const s = progress.settings();
  const p = progress.player();
  configureSpeech({ rate: s.rate, lang: p.lang });
  setSoundEnabled(s.sound);
  document.documentElement.lang = p.lang === 'zh' ? 'zh-TW' : p.lang;
}

// ───────── treasure map ─────────
export function openMap() {
  show('map');
  const p = progress.player();
  // avatars
  const av = $('#avatars'); av.innerHTML = '';
  for (const id of progress.players) {
    const b = document.createElement('button');
    b.className = 'avatar' + (id === progress.currentPlayerId() ? ' on' : '');
    b.textContent = AVATARS[id];
    b.setAttribute('aria-label', ui('players')[progress.players.indexOf(id)]);
    b.addEventListener('click', async () => { sfxTap(); progress.setPlayer(id); await ensureLang(); applySettings(); openMap(); });
    av.appendChild(b);
  }
  $('#starCount').textContent = progress.totalStars();
  $('#resumeBtn').hidden = !p.last || !built.has(p.last.level);
  renderFlags();
  // islands
  const wrap = $('#islands'); wrap.innerHTML = '';
  wrap.classList.toggle('little', p.little);
  ISLANDS.forEach((isl, ii) => {
    if (p.little && ii > 0) return;
    const el = document.createElement('div');
    el.className = 'island';
    el.style.setProperty('--c1', isl.c1); el.style.setProperty('--c2', isl.c2);
    el.innerHTML = `<div class="icon">${isl.icon}</div><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${STONE_POS.map(q => q.join(' ')).join(' L')}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6" stroke-dasharray="2 2.5" vector-effect="non-scaling-stroke" style="stroke-width:5px"/></svg>`;
    for (let k = 0; k < 5; k++) {
      const level = ii * 5 + k + 1;
      el.appendChild(stoneFor(level, isl, STONE_POS[k]));
    }
    const chest = document.createElement('button');
    const open = progress.chestOpened(ii);
    chest.className = 'island-chest' + (open ? ' open' : '');
    chest.innerHTML = `<img src="./art/ui/${open ? 'chest-open' : 'chest'}.svg" alt="">`;
    chest.setAttribute('aria-label', 'Treasure chest');
    chest.addEventListener('click', () => { sfxTap(); if (open) showChest(ii, false); else { chest.classList.remove('wiggle'); void chest.offsetWidth; chest.classList.add('wiggle'); } });
    el.appendChild(chest);
    wrap.appendChild(el);
  });
}
function stoneFor(level, isl, [x, y]) {
  const b = document.createElement('button');
  b.className = 'stone';
  b.style.left = x + '%'; b.style.top = y + '%';
  b.style.setProperty('--c1', isl.s1); b.style.setProperty('--c3', isl.s3);
  b.setAttribute('aria-label', `Level ${level}`);
  const done = progress.picturesDone(level), stars = progress.levelStars(level);
  const isBuilt = built.has(level);
  if (!progress.isUnlocked(level)) {
    b.classList.add('locked');
    b.textContent = level;
    b.addEventListener('click', () => { sfxTap(); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); speak(say('locked', { n: level - 1 })); });
    return b;
  }
  if (!isBuilt) {
    b.classList.add('soon'); b.textContent = level;
    b.addEventListener('click', () => { sfxTap(); speak(say('soon')); });
    return b;
  }
  if (progress.isWon(level)) {
    b.classList.add('won');
    b.innerHTML = `<span class="crown">👑</span>${level}<span class="check">✓</span><span class="mini">⭐${stars}</span>`;
  } else if (done > 0) {
    b.innerHTML = `<span class="ring" style="--pct:${done * 10}%"></span>${level}<span class="mini">⭐${stars}</span>`;
  } else b.textContent = level;
  b.addEventListener('click', () => { sfxTap(); openLevel(level); });
  return b;
}
function renderFlags() {
  const f = $('#flags'); f.innerHTML = '';
  const avail = LANGS.filter(l => data.lang[l] && hasVoice(l));
  if (avail.length < 2) return;
  for (const l of avail) {
    const b = document.createElement('button');
    b.className = 'flag' + (progress.player().lang === l ? ' on' : '');
    b.textContent = data.lang[l].flag;
    b.addEventListener('click', () => { sfxTap(); progress.player().lang = l; progress.save(); applySettings(); openMap(); });
    f.appendChild(b);
  }
}
export async function ensureLang() {
  await Promise.all(LANGS.map(l => getLang(l).catch(() => null)));
  if (!data.lang[progress.player().lang]) progress.player().lang = 'en';
}

// ───────── level screen ─────────
async function openLevel(level) {
  const lv = await getLevel(level);
  cur = { level, levelData: lv, index: 0 };
  show('level');
  $('#levelBadge').innerHTML = `${ISLANDS[lv.chapter - 1].icon} ${level}`;
  const wrap = $('#pics'); wrap.innerHTML = '';
  let nextMarked = false;
  lv.pictures.forEach((pic, i) => {
    const r = progress.picResult(level, i);
    const b = document.createElement('button');
    b.className = 'pic' + (i === 9 ? ' treasure' : '');
    if (!r && !nextMarked) { b.classList.add('next'); nextMarked = true; }
    b.style.backgroundImage = `url("${bgUrl(pic.env, pic.variant)}")`;
    const s = r?.stars || 0;
    b.innerHTML = `<span class="num">${i + 1}</span><span class="pstars">${[1, 2, 3].map(k => `<span class="${k <= s ? '' : 'off'}">⭐</span>`).join('')}</span>`;
    b.addEventListener('click', () => { sfxTap(); playPicture(i); });
    wrap.appendChild(b);
  });
}

// ───────── hunt ─────────
async function playPicture(index) {
  cur.index = index;
  $('#doneSheet').classList.remove('show');
  $('#screen-hunt').classList.remove('exploring');
  $('#tray').classList.remove('explore');
  show('hunt');
  await hunt.start({ levelNum: cur.level, level: cur.levelData, index, little: progress.player().little });
}

function showDone({ stars, wonNow, tasks, srcs }) {
  const sheet = $('#doneSheet');
  $('#doneStars').innerHTML = [1, 2, 3].map((k, i) => `<span class="${k <= stars ? '' : 'off'}" style="animation-delay:${0.15 * i}s">⭐</span>`).join('');
  const row = $('#doneFound'); row.innerHTML = '';
  const imgs = tasks.map((t, i) => { const im = new Image(); im.src = srcs[i]; im.alt = ''; im.addEventListener('click', () => speak(nameOf(t.find))); row.appendChild(im); return im; });
  sheet.classList.add('show');
  (async () => {
    await speak(say('pictureDone'));
    for (let i = 0; i < tasks.length; i++) {
      if (!sheet.classList.contains('show')) return;
      imgs[i].classList.add('say');
      await speak(nameOf(tasks[i].find));
      imgs[i].classList.remove('say');
    }
    if (wonNow) await celebrate();
    const island = Math.floor((cur.level - 1) / 5);
    if (wonNow && progress.islandComplete(island) && !progress.chestOpened(island)) { progress.openChest(island); showChest(island, true); }
  })();
}
/** Chest overlay: the island's golden sticker set pops out. */
async function showChest(island, fresh) {
  const box = $('#chestStickers'); box.innerHTML = '';
  for (const [i, id] of CHEST_SETS[island].entries()) {
    const im = new Image(); im.alt = ''; im.src = await objectUrl(id, 'gold');
    im.style.animationDelay = `${0.4 + i * 0.25}s`;
    im.addEventListener('click', (e) => { e.stopPropagation(); speak(nameOf(id)); });
    box.appendChild(im);
  }
  $('#chestOverlay').hidden = false;
  sfxSparkle();
  if (fresh) speak(say('chest'));
}

// ───────── sticker book ─────────
async function openBook() {
  show('stickers');
  const got = progress.stickers();
  const book = $('#book'); book.innerHTML = '';
  $('#stickerCount').textContent = Object.keys(got).length;
  speak(say('stickers'));
  const section = (title, icon) => { const s = document.createElement('section'); s.className = 'book-sec'; s.innerHTML = `<h3>${icon}<span>${title}</span></h3><div class="book-grid"></div>`; book.appendChild(s); return s.querySelector('.book-grid'); };
  const tile = (src, on, onTap, extra = '') => { const b = document.createElement('button'); b.className = 'sticker' + (on ? ' on' : '') + extra; b.innerHTML = `<img src="${src}" alt="" draggable="false">`; b.addEventListener('click', () => { sfxTap(); if (on) onTap(); }); return b; };
  // golden coins (one per level) and chest sets first: they're the special ones
  const coins = section(ui('coins'), '🪙');
  for (let lv = 1; lv <= 30; lv++) { const t = tile('./art/objects/coin.svg', progress.hasCoin(lv), () => speak(say('coinSticker')), ' coin'); t.dataset.n = lv; coins.appendChild(t); }
  const chests = section(ui('chestSets'), '👑');
  for (const [ii, set] of CHEST_SETS.entries()) for (const id of set) chests.appendChild(tile(await objectUrl(id, 'gold'), progress.chestOpened(ii), () => speak(nameOf(id)), ' gold'));
  const lang = progress.player().lang;
  for (const envId of ENV_IDS) {
    const env = await getEnv(envId);
    const grid = section(env.names[lang] || env.names.en, `<img class="env-ico" src="${bgUrl(envId, env.variants[0])}" alt="">`);
    for (const o of Object.values(data.objects).filter(x => !x.bonus && x.envs.includes(envId))) grid.appendChild(tile('./' + o.art, !!got[o.id], () => speak(nameOf(o.id))));
  }
}
function celebrate() {
  const c = $('#celebrate');
  $('#celebrateNum').textContent = cur.level;
  c.classList.add('show');
  sfxSparkle();
  c.onclick = () => c.classList.remove('show');
  return speak(say('wonLevel', { n: cur.level })).then(() => new Promise(res => setTimeout(() => { c.classList.remove('show'); res(); }, 800)));
}
function startExplore() {
  sfxTap();
  $('#doneSheet').classList.remove('show');
  $('#screen-hunt').classList.add('exploring');
  hunt.startExplore();
}
function nextPicture() {
  sfxTap(); stopSpeech();
  if (cur.index + 1 < cur.levelData.pictures.length) playPicture(cur.index + 1);
  else openLevel(cur.level);
}

// ───────── resume (▶ on the map goes back to the last picture played) ─────────
async function resume() {
  const last = progress.player().last;
  if (!last) return;
  sfxTap();
  await openLevel(last.level);
  let i = last.idx;
  if (progress.picResult(last.level, i) && !progress.getPartial(last.level, i, progress.player().little)) {
    const next = cur.levelData.pictures.findIndex((_, k) => !progress.picResult(last.level, k));
    if (next < 0) return; // level finished: stay on the level screen
    i = next;
  }
  playPicture(i);
}

// ───────── rest screen ─────────
function rest() {
  stopSpeech();
  show('rest');
  speak(say('bye'));
}

// ───────── settings ─────────
function openSettings() {
  const s = progress.settings(), p = progress.player();
  document.querySelectorAll('[data-ui]').forEach(el => { el.textContent = ui(el.dataset.ui); });
  const sel = $('#setLang'); sel.innerHTML = '';
  for (const l of LANGS) if (data.lang[l]) { const o = document.createElement('option'); o.value = l; o.textContent = `${data.lang[l].flag} ${l}${hasVoice(l) ? '' : ' (no voice)'}`; sel.appendChild(o); }
  sel.value = p.lang;
  $('#setRate').value = s.rate;
  $('#setSound').checked = s.sound;
  $('#setLittle').checked = p.little;
  $('#setUnlock').checked = s.unlockAll;
  const st = progress.stats();
  const types = Object.entries(st.hintTypes).map(([k, v]) => `${k}: ${(v.hints / Math.max(1, v.tasks)).toFixed(2)}`).join(' · ') || '–';
  $('#stats').innerHTML = `<b>${ui('stats')}</b><br>${ui('picturesDone')}: ${st.byIsland.map((n, i) => `${ISLANDS[i].icon} ${n}`).join('  ')}<br>`
    + `${ui('avgHints')}: ${st.avgHints.toFixed(2)}<br>${ui('hintsByType')}: ${types}<br>⭐ ${progress.totalStars()} · 🪙 ${st.coins} · 🏷️ ${st.stickers}`;
  $('#settings').hidden = false;
}
function closeSettings() {
  const s = progress.settings(), p = progress.player();
  p.lang = $('#setLang').value || p.lang;
  s.rate = +$('#setRate').value;
  s.sound = $('#setSound').checked;
  p.little = $('#setLittle').checked;
  s.unlockAll = $('#setUnlock').checked;
  progress.save();
  applySettings();
  $('#settings').hidden = true;
  openMap();
}
