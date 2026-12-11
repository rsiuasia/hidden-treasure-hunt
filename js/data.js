// Loads game data (objects, environments, levels, language files) and resolves art URLs.
// All paths are relative so the game works from https://<user>.github.io/<repo>/.

const cache = new Map();
export async function getJSON(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }));
  return cache.get(url);
}

export const data = { objects: {}, colors: {}, envs: {}, lang: {}, artManifest: { raster: {} } };

export async function loadCore() {
  const [objs, colors, manifest] = await Promise.all([
    getJSON('./data/objects.json'), getJSON('./data/colors.json'),
    getJSON('./data/art-manifest.json').catch(() => ({ raster: {} })),
  ]);
  data.objects = Object.fromEntries(objs.objects.map(o => [o.id, o]));
  data.colors = colors.colors;
  data.artManifest = manifest;
}

export async function getEnv(id) {
  if (!data.envs[id]) data.envs[id] = await getJSON(`./data/environments/${id}.json`);
  return data.envs[id];
}

export const levelUrl = (n) => `./levels/level-${String(n).padStart(2, '0')}.json`;
export async function getLevel(n) { return getJSON(levelUrl(n)); }

/** Which levels exist (built) — probes once; cheap thanks to the service worker. */
let builtLevels = null;
export async function getBuiltLevels() {
  if (builtLevels) return builtLevels;
  const idx = await getJSON('./levels/index.json').catch(() => ({ levels: [] }));
  builtLevels = new Set(idx.levels);
  return builtLevels;
}

export async function getLang(code) {
  if (!data.lang[code]) data.lang[code] = await getJSON(`./lang/${code}.json`);
  return data.lang[code];
}

// ── art resolution: prefer a dropped-in raster (.webp/.png) listed in data/art-manifest.json ──
const raster = (svgPath) => data.artManifest.raster?.[svgPath] || null;
export const bgUrl = (env, variant) => { const p = `art/scenes/${env}/${variant}.svg`; return './' + (raster(p) || p); };
export const frontUrl = (env, variant) => { const p = `art/scenes/${env}/${variant}-front.svg`; return './' + (raster(p) || p); };

const blobCache = new Map();
const svgText = new Map();
/** URL for an object sprite in a given colour. Colour variants are made by setting the SVG's CSS vars. */
export async function objectUrl(id, color) {
  const o = data.objects[id];
  const painted = color && data.artManifest.colors?.[id]?.[color]; // e.g. art/objects/cat--red.webp
  if (painted) return './' + painted;
  const r = raster(o.art);
  if (r) return './' + r;
  if (!color || !o.colorable || color === o.colors[0]) return './' + o.art;
  const key = `${id}|${color}`;
  if (blobCache.has(key)) return blobCache.get(key);
  if (!svgText.has(id)) svgText.set(id, fetch('./' + o.art).then(r2 => r2.text()));
  const text = await svgText.get(id);
  const c = data.colors[color];
  const css = `<style>svg{--main:${c.main};--main-dk:${c.dark}}</style>`;
  const url = URL.createObjectURL(new Blob([text.replace(/(<svg[^>]*>)/, `$1${css}`)], { type: 'image/svg+xml' }));
  blobCache.set(key, url);
  return url;
}

/** Load (and decode) a set of image URLs so a picture appears all at once. */
export function preloadImages(urls) {
  return Promise.all([...new Set(urls)].map(u => new Promise(res => {
    const img = new Image();
    img.onload = img.onerror = () => res();
    img.src = u;
  })));
}
