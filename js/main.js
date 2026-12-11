// Entry point: load data, wire the title screen, register the service worker.
import { loadCore } from './data.js';
import { unlockSpeech, speak, say } from './speech.js';
import { unlockAudio, sfxSparkle } from './audio.js';
import { initUI, openMap, ensureLang, applySettings } from './ui.js';

// Stop Safari from zooming/scrolling the page itself.
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('.panel, .scroll')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

async function boot() {
  await loadCore();
  await ensureLang();
  applySettings();
  await initUI();
  document.getElementById('startBtn').addEventListener('click', () => {
    unlockAudio();
    unlockSpeech();
    sfxSparkle();
    openMap();
    setTimeout(() => speak(say('welcome')), 250);
  });
}
boot().catch(err => { console.error(err); document.body.insertAdjacentHTML('beforeend', `<pre style="position:fixed;bottom:0;left:0;background:#fff;color:#a00;z-index:999">${err}</pre>`); });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
