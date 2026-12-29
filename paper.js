// Papermorph paper.js excerpts (MIT, see PAPERMORPH-LICENSE.txt). Custom stage, audio cues and renderer.
'use strict';
const FPS = 12;

// Filters, mouths and patterns live in their own hidden SVG: the engine clears the scene at every beat.
const PAPER_DEFS = `<defs>
  <filter id="paper" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="cut"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="7" result="fib"/>
    <feColorMatrix in="fib" type="matrix" values="0 0 0 0 .25  0 0 0 0 .17  0 0 0 0 .08  .5 0 0 0 -.14" result="tint"/>
    <feComposite in="tint" in2="cut" operator="in" result="grain"/>
    <feMerge result="tex"><feMergeNode in="cut"/><feMergeNode in="grain"/></feMerge>
    <feDropShadow in="tex" dx="2.5" dy="3.5" stdDeviation="2.2" flood-color="#2a1608" flood-opacity=".38"/>
  </filter>
  <pattern id="check" width="10" height="10" patternUnits="userSpaceOnUse">
    <rect width="10" height="10" fill="#f6efe0"/><rect width="5" height="5" fill="#c8322f"/><rect x="5" y="5" width="5" height="5" fill="#c8322f"/>
  </pattern>
  <g id="mX"><path d="M-8,-1 Q0,6 8,-1" fill="none" stroke="#5a2a1e" stroke-width="2.6" stroke-linecap="round"/></g>
  <g id="mA"><path d="M-7,1 L7,1" fill="none" stroke="#5a2a1e" stroke-width="2.6" stroke-linecap="round"/></g>
  <g id="mB"><ellipse rx="6.5" ry="2.6" fill="#6b1f1f"/></g>
  <g id="mC"><ellipse rx="7" ry="4.6" fill="#6b1f1f"/><ellipse cy="2.6" rx="4" ry="1.8" fill="#e07a78"/></g>
  <g id="mD"><path d="M-9,-3 Q0,-5 9,-3 Q8,9 0,10 Q-8,9 -9,-3Z" fill="#6b1f1f"/><ellipse cy="6.5" rx="5" ry="2.6" fill="#e07a78"/></g>
  <g id="mE"><ellipse rx="5" ry="6" fill="#6b1f1f"/></g>
  <g id="mF"><circle r="3.6" fill="#6b1f1f"/></g>
  <g id="mG"><ellipse rx="6.5" ry="2.6" fill="#6b1f1f"/><path d="M-5,-1.5 h10" stroke="#f6efe0" stroke-width="2"/></g>
  <g id="mchew"><path d="M-7,1 Q0,-3 7,1" fill="none" stroke="#5a2a1e" stroke-width="2.6" stroke-linecap="round"/></g>
</defs>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${PAPER_DEFS}</svg>`);
function jit(f, k) { let h = Math.imul(f * 374761393 + k * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; }
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const span = (t, a, b) => ease((t - a) / (b - a));
const NO_MOUTHS = new Set();
const mouthAt = (clip, t) => {
  const cues = typeof MOUTHS !== 'undefined' && MOUTHS[clip];
  if (!cues && !NO_MOUTHS.has(clip)) { NO_MOUTHS.add(clip); console.error(`mouthAt: no mouth shapes for '${clip}' in MOUTHS (lib/mouths.js): run mouths.py on its clip, or check the name`); }
  let m = 'X'; if (t < 0) return m; for (const [at, k] of cues || []) { if (at > t) break; m = k; } return m; };

const tf = (el, s) => { if (el._t !== s) el.setAttribute('transform', el._t = s); };
const vis = (el, on) => { const v = on ? 'inherit' : 'hidden'; if (el._v !== v) el.setAttribute('visibility', el._v = v); };

function pieces(g) { const o = {}; g.querySelectorAll('[data-p]').forEach(e => o[e.dataset.p] = e); return o; }
function face(h, o) {   // eyes and mouth of one head
  h.querySelectorAll('.eyeO').forEach(e => vis(e, !o.shut)); h.querySelectorAll('.eyeC').forEach(e => vis(e, !!o.shut));
  h.querySelectorAll('.mouth').forEach(e => { const m = '#m' + (o.mouth || 'X'); if (e._m !== m) e.setAttribute('href', e._m = m); });
}
// Blinks: closed for two frames at each listed time.
const blinking = (q, times) => times.some(b => q >= b && q < b + 2 / FPS);
function walk(tau, { L = 166, A = 22, period = 1, knee = 38 } = {}) {
  tau = Math.max(0, tau);
  const a = A * Math.PI / 180, ph = 2 * Math.PI * tau / period, j = Math.floor((ph + Math.PI / 2) / Math.PI);
  const ts = (j % 2 ? 1 : -1) * a * Math.sin(ph), near = a * Math.sin(ph) * 180 / Math.PI;
  const swing = knee * Math.max(0, Math.cos(ph - j * Math.PI)), nearStance = j % 2 === 1;
  return { ph, d: j * 2 * L * Math.sin(a) - L * Math.sin(ts), drop: L * (1 - Math.cos(ts)),
           near, far: -near, kNear: nearStance ? 0 : swing, kFar: nearStance ? swing : 0 };
}
let pageTurns = 0;
function pageTurn(p, t0, dur = .45, mode = 'in', { paper = '#efe8d6', edge = '#e6dcc4', shade = '#2a1608' } = {}) {
  if (mode !== 'in' && mode !== 'out') console.error(`pageTurn: mode '${mode}' is not 'in' or 'out'; turning 'in'`);
  const g = mk('g', {}, p), n = ++pageTurns, H = SH + 120;
  g.innerHTML = `<defs><linearGradient id="turnEdge${n}" x1="0" x2="1"><stop offset="0" stop-color="${shade}" stop-opacity="0"/><stop offset="1" stop-color="${shade}" stop-opacity=".28"/></linearGradient>
    <linearGradient id="turnFace${n}" x1="0" x2="1"><stop offset="0" stop-color="${edge}"/><stop offset=".12" stop-color="${paper}"/><stop offset="1" stop-color="${paper}"/></linearGradient></defs>
    <rect x="-90" y="-60" width="90" height="${H}" fill="url(#turnEdge${n})"/><rect x="0" y="-60" width="${SW + 400}" height="${H}" fill="url(#turnFace${n})"/>`;
  const [a, b] = mode === 'out' ? [-60, -(SW + 600)] : [SW + 100, -60];
  return q => { const u = Math.min(1, Math.max(0, (q - t0) / dur)); vis(g, mode === 'out' ? u < 1 : u > 0);
    tf(g, `translate(${(a + (b - a) * (1 - (1 - u) ** 2)).toFixed(0)},0)`); };
}
