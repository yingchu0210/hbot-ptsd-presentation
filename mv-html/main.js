// ===== 時間軸與「任意影格」渲染入口 =====
// window.renderAt(t, {samples, shutter})  → 把第 t 秒畫到 #c（可多子影格累積動態模糊）
// 所有動畫皆為 t 的純函數，無 Math.random / Date，可任意跳幀、平行渲染。
// ---- 全曲鏡頭表：[起, 迄, 場景, 參數]；副歌依鼓點自動切鏡（beatCuts）
function beatCuts(a, b, gap = 1.6) {
  const out = []; let last = a;
  for (let f = Math.floor(a * 24) + 2; f < Math.floor(b * 24) - 2; f++) { const F = DATA.flux, P = DATA.pulse; if (F[f] > .5 && P[f] > .7 && F[f] >= F[f - 1] && F[f] >= F[f + 1]) { const t = f / 24; if (t - last >= gap && b - t >= 1) { out.push(t); last = t; } } }
  return out;
}
function chorusShots(a, b, list) {
  const base = [a, ...beatCuts(a, b), b], cuts = [];
  for (let k = 0; k < base.length - 1; k++) { const n = Math.max(1, Math.round((base[k + 1] - base[k]) / 2.4)); for (let q = 0; q < n; q++) cuts.push(base[k] + (base[k + 1] - base[k]) * q / n); }
  cuts.push(b); const out = [];
  for (let k = 0; k < cuts.length - 1; k++) { const [sc, p] = list[k % list.length]; out.push([cuts[k], cuts[k + 1], sc, Object.assign({ mb: 3, cut: 1 }, p)]); }
  return out;
}
const CH1 = [['chorusNeedles', { v: 0 }], ['chorusNeedles', { v: 1, seed: 1 }], ['chorusNeedles', { v: 2 }], ['chorusNeedles', { v: 3 }], ['chorusNeedles', { v: 5 }], ['chorusNeedles', { v: 1, seed: 2 }]];
const CH2 = [['chorusNeedles', { v: 5 }], ['chorusNeedles', { v: 1, seed: 3 }], ['chorusNeedles', { v: 2 }], ['chorusNeedles', { v: 0 }], ['chorusNeedles', { v: 3 }]];
const CH3 = [['bloodMoon', { walk: false, mb: 1 }], ['chorusNeedles', { v: 2 }], ['chorusNeedles', { v: 1, seed: 4 }], ['bloodMoon', { walk: false, mb: 1 }], ['chorusNeedles', { v: 3 }]];
const SHOTS = [
  [0, 13.8, 'naveWide', { z1: 1.12 }], [13.8, 24.2, 'walkWater', { bub: 20.5 }], [24.2, 27.2, 'fogLightning', { mb: 2 }], [27.2, 30.9, 'dissolveStand', { mb: 3 }],
  [30.9, 34.4, 'lookUp', { z1: 1.12 }], [34.4, 38.0, 'lookUp', { moon: false, rot: .12 }], [38.0, 41.9, 'crowdAlone', {}], [41.9, 45.2, 'kneelDissolve', { mb: 3 }],
  ...chorusShots(45.2, 58.3, CH1),
  [58.3, 65, 'lookUp', { needles: true, mb: 2 }], [65, 72.8, 'clockBreak', { r: 260, z1: 1.1 }], [72.8, 79.4, 'clockBreak', { z0: 1.1, z1: 1.3, mb: 2 }], [79.4, 83.5, 'clockBreak', { z0: 1.0, z1: 1.0, mb: 3 }],
  [83.5, 86.3, 'eyeDive', { mb: 3 }], [86.3, 90.5, 'lips', {}], [90.5, 93.1, 'waterReflect', {}], [93.1, 99.6, 'profileFace', { eyeOpenAt: 97.1 }],
  [99.6, 106.1, 'mirrorRoom', { mb: 3 }], [106.1, 113.5, 'runes', {}], [113.5, 120.4, 'threadsBind', { mb: 2 }], [120.4, 127.9, 'fragment', { mb: 3 }],
  ...chorusShots(127.9, 134.1, CH2),
  [134.1, 138.0, 'pierce', { kind: 'paper', mb: 3 }], [138.0, 141.8, 'pierce', { kind: 'dress', mb: 3 }],
  ...chorusShots(141.8, 148.2, CH2.slice(2)),
  [148.2, 151.1, 'needleMacro', { seed: 6, mb: 3 }], [151.1, 155.2, 'dissolveStand', { mb: 3, front: true }],
  [155.2, 169.7, 'coupleDawn', { z1: 1.1 }],
  ...chorusShots(169.7, 176.5, CH3.slice(1)),
  [176.5, 186.7, 'bloodMoon', { z1: 1.08 }], [186.7, 190.2, 'bloodMoon', { z0: 1.05, z1: 1.0 }], [190.2, 195.3, 'bloodMoon', { mb: 2, z0: 1.0, z1: 1.06 }], [195.3, 204.2, 'bloodMoon', { walk: false, z0: 1.12, z1: 1.0 }],
  ...chorusShots(204.2, 218.0, CH3),
  [218.0, 225.0, 'orbit', { hs: 640, mb: 3 }], [225.0, 232.1, 'needleMacro', { seed: 7, col: 'rgb(214,170,176)', mb: 3 }], [232.1, 237.0, 'orbit', { hs: 540, rings: true, mb: 3 }],
  [237.0, 252.6, 'mirrorRoom', { red: true, mb: 2, z1: 1.12 }],
  [252.6, 259.5, 'walkWater', {}], [259.5, 262.5, 'fogLightning', { mb: 2 }], [262.5, 266.2, 'dissolveStand', { mb: 3 }],
  [266.2, 273.3, 'lookUp', { rot: .1 }], [273.3, 277.1, 'crowdAlone', {}], [277.1, 280.8, 'kneelDissolve', { calm: true, mb: 2 }],
  ...chorusShots(280.8, 293.5, CH1),
  [293.5, 301.6, 'wind', { mb: 3, ink: true }],
  ...chorusShots(301.6, 308.4, CH2),
  [308.4, 322.3, 'lotusFinale', { mb: 2, ink: true }], [322.3, 329.2, 'needleSwarm', { mb: 2, ink: true }], [329.2, 349.6, 'finalLight', { mb: 3, ink: true }],
];
const params = new URLSearchParams(location.search);
const SCALE = +(params.get('scale') || 0.6667);
const cv = document.getElementById('c'); cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE);
const ctx = cv.getContext('2d');
const sub = document.createElement('canvas'); sub.width = cv.width; sub.height = cv.height; const sctx = sub.getContext('2d');

function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (x[0] <= t) s = x; return s; }
function setG(t) { const s = shotAt(t); G.t = t; G.shot = s; G.u = t - s[0]; G.dur = s[1] - s[0]; G.boil = Math.floor(t * 8); const f = Math.min(DATA.pulse.length - 1, Math.max(0, Math.floor(t * DATA.fps))); G.p = DATA.pulse[f]; return s; }
function drawScene(c, t) { const s = setG(t); c.setTransform(SCALE, 0, 0, SCALE, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; const p = s[3] || {}, z = lerp(p.z0 ?? 1, p.z1 ?? 1.05, ease(G.u / G.dur)); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); SCENES[s[2]](c, p); }

function counterVal(t) {
  if (t < 45.8) return 0; if (t >= 245) return 1000; if (t >= 235.5) return 999; if (t >= 234) return 998; if (t >= 232.1) return 997;
  const p = [[45.8, 0], [51.5, 6], [57.5, 13], [128.2, 13], [134, 34], [138.4, 52], [142, 70], [146.2, 88], [155, 120], [172.5, 120], [178, 160], [204, 160], [211, 210], [218, 260], [232.1, 996]];
  return Math.floor(kf(t, p));
}
function overlay(c, t) {
  const s = setG(t); c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  vignette(c, .35); paperGrain(c, .2);
  const li = lyricAt(t), dark = !!(s[3] && s[3].ink);
  if (t >= 6.5 && t < 17 && s[2] === 'naveWide') {                       // 片名
    const a = kf(t, [[6.5, 0], [9, 1], [15.4, 1], [17, 0]]);
    const ch = [...'一千根針'];
    ch.forEach((x, i) => tch(c, x, 1500, 250 + i * 150 - 30 * (1 - ease((t - 6.5 - i * .3) / 1.2)), 128, { a: a * clamp((t - 6.5 - i * .3) / 1.2), dark }));
    [...'說謊的人 要吞一千根針'].forEach((x, i) => tch(c, x, 1640, 250 + i * 46, 30, { a: a * .85, col: 'rgb(180,64,72)', dark }));
  }
  if (li >= 0) { const [a, b, str] = DATA.lyrics[li]; typeLine(c, str, a, b, li, dark); }
  if (s[3] && s[3].cut && t - s[0] < .1) { c.fillStyle = `rgba(236,240,246,${.22 * (1 - (t - s[0]) / .1)})`; c.fillRect(0, 0, W, H); }
  const fade = kf(t, [[0, 0], [2, 1], [340, 1], [345, 0]]); if (fade < 1) { c.fillStyle = `rgba(8,10,16,${1 - fade})`; c.fillRect(0, 0, W, H); }
  if (window.GUIDES) drawGuides(c);
}
window.renderAt = function (t, o = {}) {
  const s = setG(t), n = o.samples ?? (s[3] && s[3].mb) ?? 1, dt = (o.shutter ?? .5) / DATA.fps;
  if (n <= 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawScene(ctx, t); }
  else {
    for (let i = 0; i < n; i++) {
      drawScene(sctx, t + (i / (n - 1) - .5) * dt);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(sub, 0, 0);
    }
    ctx.globalAlpha = 1;
  }
  overlay(ctx, t);
  return true;
};
window.frameJPEG = (t, o = {}) => { window.renderAt(t, o); return cv.toDataURL('image/jpeg', o.q ?? .93).slice(23); };
window.framePNG = (t, o = {}) => { window.renderAt(t, o); return cv.toDataURL('image/png').slice(22); };
(async () => {
  try { await document.fonts.load(`40px "WenQuanYi Zen Hei"`, '說謊的人要吞一千根針'); } catch (e) { }
  buildTextures(); window.READY = true;
})();
