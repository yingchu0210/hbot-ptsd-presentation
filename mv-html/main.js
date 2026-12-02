// ===== 時間軸與「任意影格」渲染入口 =====
// window.renderAt(t, {samples, shutter})  → 把第 t 秒畫到 #c（可多子影格累積動態模糊）
// 所有動畫皆為 t 的純函數，無 Math.random / Date，可任意跳幀、平行渲染。
const SHOTS = [   // [起, 迄, 場景, 參數]（階段一：關鍵畫面所需場景；完整版會補滿全曲）
  [0, 13.8, 'naveWide', { dark: false }],
  [41.9, 45.2, 'kneelDissolve', { mb: 3 }],
  [45.2, 58.3, 'chorusNeedles', { mb: 5 }],
  [99.6, 106.1, 'mirrorRoom', { mb: 3 }],
  [190.2, 195.3, 'bloodMoon', { mb: 3 }],
  [308.4, 322.3, 'lotusFinale', { mb: 3, ink: true }],
];
const params = new URLSearchParams(location.search);
const SCALE = +(params.get('scale') || 0.6667);
const cv = document.getElementById('c'); cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE);
const ctx = cv.getContext('2d');
const sub = document.createElement('canvas'); sub.width = cv.width; sub.height = cv.height; const sctx = sub.getContext('2d');

function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (x[0] <= t) s = x; return s; }
function setG(t) { const s = shotAt(t); G.t = t; G.shot = s; G.u = t - s[0]; G.dur = s[1] - s[0]; G.boil = Math.floor(t * 8); const f = Math.min(DATA.pulse.length - 1, Math.max(0, Math.floor(t * DATA.fps))); G.p = DATA.pulse[f]; return s; }
function drawScene(c, t) { const s = setG(t); c.setTransform(SCALE, 0, 0, SCALE, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; SCENES[s[2]](c, s[3] || {}); }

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
  if (t >= 45.8 && t < 252) { const k = kf(t, [[45.8, 0], [47, .9], [250, .9], [252, 0]]); const n = counterVal(t); for (const [i, ch] of [...`已吞下 ${n} / 1000 根針`].entries()) tch(c, ch, 230 + i * 24, 140, 26, { a: k, col: n >= 999 ? 'rgb(190,70,76)' : 'rgb(200,208,222)', dark }); }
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
