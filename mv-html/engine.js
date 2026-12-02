// ===== 基礎工具：確定性亂數、補間、鉛筆線、排線、紙紋、霧 =====
const TAU = Math.PI * 2;
const W = 1920, H = 1080;               // 邏輯座標（輸出解析度由 ?scale= 決定）
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function R(seed) { return mulberry((Math.floor(seed * 1000) * 2654435761) >>> 0); }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
function kf(t, pts) {                    // 分段線性關鍵影格 [[t,v],...]
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0); }
  return pts[pts.length - 1][1];
}
const mixc = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
const G = { t: 0, u: 0, dur: 1, p: 0, boil: 0, shot: null };   // 每格狀態

// ---------- 鉛筆線：多道、帶抖動，抖動以 8fps 量化（手繪「boil」）
function pline(c, pts, o = {}) {
  const { w = 1.6, a = 0.85, col = '20,24,34', j = 1.3, passes = 2, seed = 1 } = o;
  const r = R(seed * 131 + G.boil * 7);
  for (let p = 0; p < passes; p++) {
    c.beginPath();
    for (let i = 0; i < pts.length; i++) { const x = pts[i][0] + (r() - .5) * j * 2, y = pts[i][1] + (r() - .5) * j * 2; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = `rgba(${col},${a * (p ? .5 : 1)})`; c.lineWidth = w * (p ? .65 : 1); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
}
function curvePts(fn, n = 24) { const o = []; for (let i = 0; i <= n; i++) o.push(fn(i / n)); return o; }
function quad(p0, p1, p2, n = 18) { return curvePts(t => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]], n); }
function cubic(p0, p1, p2, p3, n = 22) { return curvePts(t => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }, n); }

// ---------- 排線：在 clip 路徑內畫平行鉛筆線
function hatch(c, pathFn, o = {}) {
  const { angle = -0.9, gap = 9, a = 0.35, w = 1.1, col = '20,24,34', seed = 3, bbox = [0, 0, W, H], rule = 'nonzero' } = o;
  c.save(); c.beginPath(); pathFn(c); c.clip(rule);
  const r = R(seed + G.boil * 0.0 + Math.floor(G.t * 4) * 0.01);
  const [x0, y0, x1, y1] = bbox, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2 + 20;
  c.translate(cx, cy); c.rotate(angle); c.lineCap = 'round';
  c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w;
  c.beginPath();
  for (let y = -L; y < L; y += gap) { const jy = y + (r() - .5) * gap * .35, x_a = -L + r() * 40, x_b = L - r() * 40; c.moveTo(x_a, jy); c.lineTo(x_b, jy + (r() - .5) * 2); }
  c.stroke(); c.restore();
}

// ---------- 離屏畫布池
const _layers = {};
function layer(name, w, h) {
  let l = _layers[name];
  if (!l || l.width !== w || l.height !== h) { l = document.createElement('canvas'); l.width = w; l.height = h; _layers[name] = l; }
  const lc = l.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, w, h); lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-over';
  return [l, lc];
}

// ---------- 紙紋與霧（預先生成，確定性）
let PAPER, FOG = [];
function buildTextures() {
  const r = R(42);
  PAPER = document.createElement('canvas'); PAPER.width = PAPER.height = 512;
  const pc = PAPER.getContext('2d'), id = pc.createImageData(512, 512);
  for (let i = 0; i < 512 * 512; i++) { const v = 128 + (r() - .5) * 46 + (r() < .02 ? -30 : 0); id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v + 2; id.data[i * 4 + 3] = 255; }
  pc.putImageData(id, 0, 0);
  pc.strokeStyle = 'rgba(0,0,0,.05)'; pc.lineWidth = 1;
  for (let i = 0; i < 220; i++) { const x = r() * 512, y = r() * 512, a = r() * TAU, l = 8 + r() * 30; pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); pc.stroke(); }
  for (let k = 0; k < 3; k++) {       // 三層寬幅霧紋理（雲狀值噪聲）
    const w = 960, h = 270, fc = document.createElement('canvas'); fc.width = w; fc.height = h;
    const fx = fc.getContext('2d'), d = fx.createImageData(w, h), rr = R(7 + k);
    const gw = 14 + k * 8, gh = 5 + k * 3, grid = []; for (let i = 0; i <= gw; i++) { grid[i] = []; for (let j = 0; j <= gh; j++) grid[i][j] = rr(); }
    for (let i = 0; i < gw; i++) grid[gw][i % (gh + 1)] = grid[0][i % (gh + 1)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = x / w * gw, gy = y / h * gh, ix = Math.floor(gx), iy = Math.floor(gy), fx_ = ease(gx - ix), fy_ = ease(gy - iy);
      const v = lerp(lerp(grid[ix][iy], grid[(ix + 1)][iy], fx_), lerp(grid[ix][iy + 1], grid[(ix + 1)][iy + 1], fx_), fy_);
      const o = (y * w + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = Math.pow(v, 2.2) * 255 * Math.pow(Math.sin(Math.PI * (y + .5) / h), 1.4);
    }
    fx.putImageData(d, 0, 0); FOG.push(fc);
  }
}
function fog(c, a, y0, y1, speed = 14, k = 0, tint = null) {
  const f = FOG[k % 3], off = (G.t * speed) % W;
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'screen';
  for (let i = -1; i < 2; i++) c.drawImage(f, 0, 0, f.width, f.height, i * W - off + (k * 311) % W, y0, W, y1 - y0);
  c.restore();
}
function paperGrain(c, a = 0.34) {
  const r = R(Math.floor(G.t * 8) * 1.7 + 1);
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a;
  const pat = c.createPattern(PAPER, 'repeat'); c.translate(Math.floor(r() * 512), Math.floor(r() * 512)); c.fillStyle = pat; c.fillRect(-512, -512, W + 1024, H + 1024);
  c.restore();
}
function vignette(c, a = .7) {
  const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.0);
  g.addColorStop(0, 'rgba(8,10,16,0)'); g.addColorStop(1, `rgba(8,10,16,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function glow(c, x, y, r, col = '230,236,245', a = .8) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

// 靜態背景快取：以固定時間狀態(t=0)繪製一次，保持「任一影格皆可重現」的確定性，又避免每個子影格重算模糊
const _static = {};
function staticBG(key, fn) {
  if (!_static[key]) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const sc = cv.getContext('2d'); const sv = Object.assign({}, G); G.t = 0; G.u = 0; G.boil = 0; G.p = 0; fn(sc); Object.assign(G, sv); _static[key] = cv; }
  return _static[key];
}
