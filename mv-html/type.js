// ===== 字幕：每句不同排版；所有文字限制在「標題安全區」(80%) 內 =====
const SAFE = { x0: 192, y0: 108, x1: 1728, y1: 972 };          // 80% title-safe
const ACT = { x0: 96, y0: 54, x1: 1824, y1: 1026 };            // 90% action-safe
const CHORUS = '說謊的人要吞一千根針';
const FONT = '"WenQuanYi Zen Hei", "Noto Sans CJK TC", sans-serif';

function tch(c, ch, x, y, size, o = {}) {
  const a = o.a ?? 1; if (a <= .01 || ch === ' ') return;
  const dark = o.dark, r = R(x * 3.1 + y * 1.7 + G.boil);
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
  c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = a * .7; c.shadowColor = dark ? 'rgba(236,240,248,.95)' : 'rgba(6,8,14,.95)'; c.shadowBlur = size * .3; c.fillStyle = dark ? 'rgb(236,240,248)' : 'rgb(8,10,16)'; c.fillText(ch, 0, 0);
  c.shadowBlur = 0;
  const col = o.col || (dark ? 'rgb(16,20,30)' : 'rgb(238,241,246)');
  for (let p = 0; p < 2; p++) { c.globalAlpha = a * (p ? .5 : 1); c.fillStyle = col; c.fillText(ch, (r() - .5) * 1.6, (r() - .5) * 1.6); }
  if (o.stroke) { c.globalAlpha = a; c.strokeStyle = o.stroke; c.lineWidth = 2; c.strokeText(ch, 0, 0); }
  c.restore();
}
function rowX(n, size, cx, sp) { const adv = size * sp, x0 = cx - adv * (n - 1) / 2; return Array.from({ length: n }, (_, i) => x0 + i * adv); }

function typeLine(c, s, a, b, idx, dark) {
  const t = G.t, u = t - a, life = b - a, n = [...s].length, chars = [...s];
  const A = clamp(u / .25) * clamp((b + .35 - t) / .3), rs = R(idx * 13 + 1), P = G.p;
  if (s === CHORUS) {
    const size = 66, xs = rowX(n, size, 960, 1.06), y = 930, reveal = clamp(u / .8);
    chars.forEach((ch, i) => { const ai = A * clamp(reveal * (n + 1) - i); tch(c, ch, xs[i] - 2 - P * 2, y, size, { a: ai * .5, col: 'rgb(160,60,70)', dark }); tch(c, ch, xs[i], y, size, { a: ai, dark });
      if (ai > .5) pline(c, [[xs[i] + 16, y - 58], [xs[i] + 4, y + 10]], { w: 1.6, a: .8 * ai, col: '214,222,234', seed: 950 + i, passes: 1, j: .3 }); });   // 一根針釘住一個字
    return;
  }
  const special = { '一眨眼': 'spread', '就不見': 'shatter', '九百九十七': 'bignum', '九百九十八': 'bignum', '九百九十九': 'bignum', '留給我自己': 'tiny', '最後那一根': 'tiny' };
  const cycle = ['bottom', 'vert', 'assemble', 'outline', 'diag', 'split', 'reflect', 'type', 'fall', 'spread'];
  const st = special[s] || cycle[idx % cycle.length];
  const col = null;
  if (st === 'bottom') { const size = 58, xs = rowX(n, size, 960, 1.1); chars.forEach((ch, i) => tch(c, ch, xs[i], 940, size, { a: A * clamp(u / .8 * (n + 1) - i), dark })); }
  else if (st === 'vert') { const size = 62; chars.forEach((ch, i) => tch(c, ch, 1640, 190 + i * size * 1.1 - 36 * (1 - ease((u - i * .12) / .3)), size, { a: A * clamp((u - i * .12) / .3), dark })); pline(c, [[1590, 160], [1590, 190 + n * 68]], { w: 1.3, a: .6 * A, col: dark ? '30,36,50' : '214,222,234', seed: 960, passes: 1 }); }
  else if (st === 'assemble') { const size = 84, xs = rowX(n, size, 960, 1.08), k = ease(u / .9); chars.forEach((ch, i) => { const ox = rs.call() * 0; const rx = (rs() - .5) * 520, ry = (rs() - .5) * 280, rot = (rs() - .5) * 1.4; tch(c, ch, xs[i] + rx * (1 - k), 900 + ry * (1 - k), size, { a: A * (.25 + .75 * k), rot: rot * (1 - k), dark }); }); }
  else if (st === 'outline') { const size = 88, xs = rowX(n, size, 960, 1.1), fl = (Math.floor(t * 12) % 7) ? 1 : .45; chars.forEach((ch, i) => tch(c, ch, xs[i], 920, size, { a: A * fl * clamp(u / .7 * (n + 1) - i), col: 'rgba(0,0,0,0)', stroke: dark ? 'rgb(16,20,30)' : 'rgb(238,241,246)', dark })); }
  else if (st === 'diag') { const size = 72, xs = rowX(n, size, 960, 1.05), k = ease(u / .6); chars.forEach((ch, i) => tch(c, ch, xs[i] + 420 * (1 - k), 880 + (xs[i] - 960) * -.14, size, { a: A, rot: .13, dark })); }
  else if (st === 'split') { const h = Math.ceil(n / 2), c1 = chars.slice(0, h), c2 = chars.slice(h), size = 104, x1 = rowX(c1.length, size, 520, 1), x2 = rowX(c2.length, size, 1400, 1); c1.forEach((ch, i) => tch(c, ch, x1[i], 250, size, { a: A * clamp(u / .5 * 4 - i), dark })); c2.forEach((ch, i) => tch(c, ch, x2[i], 800, size, { a: A * clamp((u - .3) / .5 * 4 - i), dark })); }
  else if (st === 'reflect') { const size = 62, xs = rowX(n, size, 960, 1.1); chars.forEach((ch, i) => { const ai = A * clamp(u / .7 * (n + 1) - i); tch(c, ch, xs[i], 880, size, { a: ai, dark }); tch(c, ch, xs[i] + 4 * Math.sin(t * 8 + i), 952, size, { a: ai * .3, rot: Math.PI, dark }); }); }
  else if (st === 'type') { const size = 52, adv = size * 1.1, k = Math.min(n, Math.floor(u / .12)); chars.slice(0, k).forEach((ch, i) => tch(c, ch, 260 + i * adv, 930, size, { a: A, dark })); if (Math.floor(t * 4) % 2 === 0) { c.save(); c.fillStyle = dark ? 'rgb(16,20,30)' : 'rgb(238,241,246)'; c.fillRect(260 + k * adv - 22, 904, 4, 50); c.restore(); } }
  else if (st === 'fall') { const size = 76, xs = rowX(n, size, 960, 1.08); chars.forEach((ch, i) => { const kk = clamp((u - i * .1) / .24), y = 920 - 520 * Math.pow(1 - kk, 2); tch(c, ch, xs[i], y, size, { a: A * (kk > 0 ? 1 : 0), dark }); if (kk > 0 && kk < 1) pline(c, [[xs[i], y - 110], [xs[i], y - 30]], { w: 2, a: .8, col: '214,222,234', seed: 970 + i, passes: 1, j: .2 }); }); }
  else if (st === 'spread') { const size = 50, k = ease(u / Math.max(life, .5)), xs = rowX(n, size, 960, 1.1 + 1.6 * k); chars.forEach((ch, i) => tch(c, ch, xs[i], 940, size, { a: A * (1 - .5 * k), dark })); }
  else if (st === 'shatter') { const size = 84, xs = rowX(n, size, 960, 1.2); chars.forEach((ch, i) => { const k = Math.max(0, u - life * .45); tch(c, ch, xs[i] + (i - n / 2) * 40 * k, 900 + 60 * k * k * (1 + i * .2), size, { a: A * Math.max(0, 1 - k * 1.2), rot: k * 1.5 * (i % 2 ? 1 : -1), dark }); }); }
  else if (st === 'bignum') { const size = 150, xs = rowX(n, size, 960, .95); chars.forEach((ch, i) => { const kk = ease((u - i * .1) / .25); tch(c, ch, xs[i], 860, size * (1.25 - .25 * kk), { a: A * kk * (.85 + .15 * P), col: 'rgb(170,50,60)', dark }); }); }
  else if (st === 'tiny') { const size = 40, xs = rowX(n, size, 960, 1.6); chars.forEach((ch, i) => tch(c, ch, xs[i], 940, size, { a: A * ease(u / 1), col: 'rgb(190,70,76)', dark })); }
}

function lyricAt(t) { const L = DATA.lyrics; for (let i = 0; i < L.length; i++) if (L[i][0] <= t && t < L[i][1] + .35) return i; return -1; }
function drawGuides(c) {
  c.save(); c.setLineDash([10, 8]); c.lineWidth = 2;
  c.strokeStyle = 'rgba(255,210,60,.9)'; c.strokeRect(ACT.x0, ACT.y0, ACT.x1 - ACT.x0, ACT.y1 - ACT.y0);
  c.strokeStyle = 'rgba(60,220,255,.95)'; c.strokeRect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0);
  c.setLineDash([]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(W / 3, 0); c.lineTo(W / 3, H); c.moveTo(W * 2 / 3, 0); c.lineTo(W * 2 / 3, H); c.moveTo(0, H / 3); c.lineTo(W, H / 3); c.moveTo(0, H * 2 / 3); c.lineTo(W, H * 2 / 3); c.stroke();
  c.font = '22px sans-serif'; c.fillStyle = 'rgba(255,210,60,.95)'; c.fillText('action-safe 90%', ACT.x0 + 8, ACT.y0 + 24); c.fillStyle = 'rgba(60,220,255,.95)'; c.fillText('title-safe 80%', SAFE.x0 + 8, SAFE.y0 + 24);
  c.restore();
}
