// Text-to-speech + sentence building from lang/*.json templates (never hard-coded sentences).
import { data } from './data.js';
import { fmt } from './util.js';

let voices = [];
const settings = { rate: 0.85, lang: 'en' };
export function configureSpeech(s) { Object.assign(settings, s); }

function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export function voiceFor(langCode) {
  const L = data.lang[langCode];
  if (!L) return null;
  const tag = L.voice.toLowerCase();
  const prefix = tag.split('-')[0];
  const match = voices.filter(v => v.lang.toLowerCase().replace('_', '-') === tag);
  const loose = match.length ? match : voices.filter(v => v.lang.toLowerCase().startsWith(prefix));
  for (const name of L.preferVoices || []) { const v = loose.find(x => x.name.includes(name)); if (v) return v; }
  return loose[0] || null;
}
export const hasVoice = (code) => !!voiceFor(code) || (code === 'en' && voices.length === 0);

/** iOS only allows speech after a gesture: call from the first tap. */
export function unlockSpeech() {
  if (!window.speechSynthesis) return;
  loadVoices();
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  speechSynthesis.speak(u);
}

let seq = 0;
/** Speak text now (cancelling anything playing). Resolves when finished (or after a safety timeout). */
export function speak(text, { soft = false, interrupt = true } = {}) {
  if (!text || !window.speechSynthesis) return Promise.resolve();
  if (interrupt) speechSynthesis.cancel();
  const my = ++seq;
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    const L = data.lang[settings.lang];
    u.lang = L ? L.voice : 'en-US';
    const v = voiceFor(settings.lang);
    if (v) u.voice = v;
    u.rate = settings.rate;
    u.pitch = 1.1;
    u.volume = soft ? 0.7 : 1;
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(my === seq); } };
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 900 + text.length * 110 / settings.rate);
    speechSynthesis.speak(u);
  });
}
export function stopSpeech() { seq++; window.speechSynthesis?.cancel(); }

// ───────── sentence building ─────────
const L = () => data.lang[settings.lang] || data.lang.en;
const objName = (id) => data.objects[id].names[settings.lang] || data.objects[id].names.en;
const colorName = (c) => data.colors[c]?.names[settings.lang] || c;

function plural(id) {
  const o = data.objects[id];
  if (settings.lang === 'en') return o.plural?.en || o.names.en + 's';
  return objName(id);
}
/** Japanese/Chinese counters: lang file has a reading table per counter (1–10). */
function counted(id, n) {
  const o = data.objects[id];
  const c = o.counter?.[settings.lang];
  const tables = L().counters;
  if (tables && c && tables[c]) return tables[c][n - 1] || `${n}${c}`;
  const nums = L().countNumerals;
  if (nums && c) return (nums[n - 1] || n) + c;
  return c ? `${n}${c}` : `${n}`;
}

export function anchorName(env, anchorId) {
  const a = env.anchors.find(x => x.id === anchorId);
  return a ? (a.names[settings.lang] || a.names.en) : '';
}

export function taskSentence(task, env) {
  const S = L().say;
  const rel = task.relation;
  const v = {
    name: objName(task.find), n: task.count, plural: plural(task.find), counted: counted(task.find, task.count || 1),
    counter: data.objects[task.find].counter?.[settings.lang] || '',
    color: task.color ? colorName(task.color) : '', size: task.size ? L().sizes?.[task.size] || task.size : '',
    relation: rel ? L().relations[rel.type] : '', anchor: rel ? anchorName(env, rel.anchor) : '', anchor2: rel?.anchor2 ? anchorName(env, rel.anchor2) : '',
  };
  const between = rel?.type === 'between';
  let key = 'find';
  if (task.count > 1) key = rel ? (between ? 'countBetween' : 'countRelation') : 'count';
  else if (rel) key = between ? 'relationBetween' : 'relation';
  else if (task.size) key = 'size';
  else if (task.color) key = 'color';
  return fmt(S[key], v);
}

export const nameOf = (id) => objName(id);
export const say = (key, vars = {}) => { const t = L().say[key]; return Array.isArray(t) ? t[Math.floor(Math.random() * t.length)] : fmt(t || '', vars); };
export const numberWord = (n) => L().numbers?.[n] || String(n);
export const pluralOf = (id) => plural(id);
export const countedOf = (id, n) => counted(id, n);
export const ui = (key) => L().ui?.[key] ?? data.lang.en.ui[key];

/** "That's a cup!" — English needs a/an. */
export function thatsA(id) {
  const name = objName(id);
  const aname = settings.lang === 'en' ? (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name : name;
  return say('thatsA', { aname, name });
}
export function hintSentence(rel, env) {
  return say(`hint_${rel.type}`, { anchor: anchorName(env, rel.anchor), anchor2: rel.anchor2 ? anchorName(env, rel.anchor2) : '' });
}
