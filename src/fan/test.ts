import { createFan } from './fan';
import type { FanState, FinishId } from './types';

const FINISHES: FinishId[] = ['midnight', 'chalk', 'walnut', 'espresso', 'olive', 'champagne', 'graphite', 'ink'];
const q = new URLSearchParams(location.search);
const canvas = document.getElementById('fan') as HTMLCanvasElement;
const fan = createFan({
  canvas,
  finish: (q.get('finish') as FinishId) || 'midnight',
  maxDpr: 2,
  reduceMotion: q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  onReady: () => { document.body.dataset.ready = '1'; },
});
(window as unknown as { fan: typeof fan }).fan = fan;
if (q.has('noui')) document.getElementById('ui')!.classList.add('hide');

const fin = document.getElementById('finishes')!;
for (const id of FINISHES) {
  const b = document.createElement('button');
  b.textContent = id;
  b.onclick = () => { fan.setFinish(id); fin.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); };
  fin.appendChild(b);
}

const sliders: [keyof FanState, number, number, number][] = [
  ['pitch', 0, 90, 1], ['spin', 0, 4, 0.05], ['explode', 0, 1, 0.01], ['light', 0, 1, 0.01],
  ['upper', 0, 1, 0.01], ['day', 0, 1, 0.01], ['scale', 0.3, 3, 0.01], ['x', -1, 1, 0.01], ['y', -1, 1, 0.01], ['yaw', -180, 180, 1], ['roll', -30, 30, 1],
];
const box = document.getElementById('sliders')!;
const bg = () => {
  const d = fan.state.day;
  const mix = (a: number, b: number) => Math.round(b + (a - b) * d);
  document.body.style.setProperty('--bg', `rgb(${mix(216, 12)},${mix(211, 13)},${mix(203, 17)})`);
};
for (const [k, min, max, step] of sliders) {
  const qv = q.get(k);
  if (qv !== null) fan.state[k] = Number(qv);
  const l = document.createElement('label');
  l.innerHTML = `${k}<input type="range" min="${min}" max="${max}" step="${step}"><span></span>`;
  const inp = l.querySelector('input')!, out = l.querySelector('span')!;
  inp.value = String(fan.state[k]); out.textContent = inp.value;
  inp.oninput = () => { fan.state[k] = Number(inp.value); out.textContent = inp.value; if (k === 'day') bg(); };
  box.appendChild(l);
}
bg();
const hue = document.getElementById('hue') as HTMLInputElement;
const setHue = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  fan.state.r = ((n >> 16) & 255) / 255; fan.state.g = ((n >> 8) & 255) / 255; fan.state.b = (n & 255) / 255;
};
if (q.get('hue')) { hue.value = '#' + q.get('hue'); }
setHue(hue.value);
hue.oninput = () => setHue(hue.value);
addEventListener('pointermove', (e) => fan.pointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)));

// frame-time readout
const fpsEl = document.getElementById('fps')!;
let n = 0, t0 = performance.now();
const tick = () => {
  n++;
  const now = performance.now();
  if (now - t0 > 1000) { fpsEl.textContent = `${((n * 1000) / (now - t0)).toFixed(1)} fps`; (window as unknown as { fps: number }).fps = (n * 1000) / (now - t0); n = 0; t0 = now; }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
