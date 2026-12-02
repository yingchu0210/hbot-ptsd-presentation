// ===== 美術元件：哥德長廊、人物、消散/碎裂/扭曲、蝴蝶、銀針、月亮、烏鴉、蓮花 =====
const INK = '18,22,30';
const SKIN = [214, 210, 208];
function dressCol(white) { return mixc([84, 98, 124], [238, 241, 246], clamp(white)); }

// ---------- 哥德尖拱長廊（單點透視，逆光）
function archPath(c, x, y, hw, spring, apex, bottom) {
  c.moveTo(x - hw, bottom); c.lineTo(x - hw, y - spring);
  c.quadraticCurveTo(x - hw * .93, y - spring - apex * .74, x, y - spring - apex);
  c.quadraticCurveTo(x + hw * .93, y - spring - apex * .74, x + hw, y - spring);
  c.lineTo(x + hw, bottom); c.closePath();
}
function archPts(x, y, hw, spring, apex, bottom) {
  return [[x - hw, bottom], [x - hw, y - spring], ...quad([x - hw, y - spring], [x - hw * .93, y - spring - apex * .74], [x, y - spring - apex]), ...quad([x, y - spring - apex], [x + hw * .93, y - spring - apex * .74], [x + hw, y - spring]), [x + hw, bottom]];
}
function nave(c, o = {}) {
  const vx = o.vx ?? 960, vy = o.vy ?? 520, n = o.n ?? 7, ph = o.phase ?? 0, dark = o.dark ?? 0, warm = o.warm ?? 0;
  const hz = vy + 90;
  const g = c.createRadialGradient(vx, vy - 60, 10, vx, vy - 60, 1050);
  g.addColorStop(0, mixc([238, 241, 247], [240, 214, 214], warm)); g.addColorStop(.25, mixc([176, 190, 208], [170, 140, 146], warm)); g.addColorStop(.62, mixc([92, 108, 130], [80, 62, 72], warm)); g.addColorStop(1, mixc([30, 38, 54], [26, 20, 28], warm));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // 遠端牆：玫瑰窗
  const sf = 1 / (1 + .6 * (n - 1 - ph));
  const rx = vx, ry = vy - 330 * sf, rr = 150 * sf;
  c.save(); glow(c, rx, ry, rr * 2.6, '250,252,255', .9);
  pline(c, curvePts(a => [rx + Math.cos(a * TAU) * rr, ry + Math.sin(a * TAU) * rr], 40), { w: 2, a: .6, seed: 11 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pline(c, [[rx, ry], [rx + Math.cos(a) * rr, ry + Math.sin(a) * rr]], { w: 1.2, a: .45, seed: 12 + i }); }
  c.restore();
  // 水面（淹水的中殿）
  const wg = c.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, mixc([176, 190, 208], [150, 120, 128], warm)); wg.addColorStop(.35, 'rgb(96,112,134)'); wg.addColorStop(1, 'rgb(28,34,48)');
  c.fillStyle = wg; c.fillRect(0, hz, W, H - hz);
  glow(c, vx, hz + 30, 520, '236,242,250', .45);
  const r = R(5);
  for (let i = 0; i < 70; i++) {                // 水面鉛筆橫紋（越近越長）
    const q = r(), y = hz + (H - hz) * Math.pow(q, 1.7), len = 20 + (y - hz) * .5 * (r() + .3), x = ((r() * (W + 400) + G.t * (6 + q * 22)) % (W + 400)) - 200;
    pline(c, [[x - len, y], [x + len, y + (r() - .5) * 2]], { w: 1.2 + q, a: .22 + q * .2, seed: 40 + i, j: .8, passes: 1 });
  }
  // 拱框（遠→近）
  for (let k = n - 1; k >= 0; k--) {
    const z = k - ph, s = 1 / (1 + .6 * Math.max(z, -.85)), t01 = ease((s - .16) / .95);
    const col = mixc(warm ? [140, 108, 116] : [128, 142, 162], [14, 18, 28], clamp(t01 * (1 + dark * .25)));
    const W0 = 720, hw = W0 * s, spring = 110 * s, apex = 560 * s, y = vy;
    const path = cc => { cc.rect(-80, -80, W + 160, H + 160); archPath(cc, vx, y, hw, spring, apex, H + 80); };
    c.fillStyle = col; c.beginPath(); path(c); c.fill('evenodd');
    if (t01 > .12) hatch(c, path, { angle: -1.05 + k * .05, gap: 8 + (1 - t01) * 12, a: .16 + t01 * .22, w: 1, col: '6,8,14', seed: 20 + k, rule: 'evenodd' });
    const pts = archPts(vx, y, hw, spring, apex, H + 60);
    pline(c, pts, { w: 1.2 + t01 * 2.2, a: .55 + t01 * .3, col: '8,10,16', seed: 30 + k, j: 1.6 + t01 * 2 });
    // 柱列的直線與肋拱
    if (t01 > .25) for (let m = 0; m < 3; m++) { const xo = hw * (1 + .035 * (m + 1)); pline(c, [[vx - xo, H + 40], [vx - xo, y - spring - 20 * s]], { w: .9, a: .22, seed: 60 + k * 3 + m, j: 1 }); pline(c, [[vx + xo, H + 40], [vx + xo, y - spring - 20 * s]], { w: .9, a: .22, seed: 70 + k * 3 + m, j: 1 }); }
  }
  // 逆光光束
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const x0 = vx - 260 + i * 130 + Math.sin(G.t * .3 + i) * 20, gg = c.createLinearGradient(x0, 0, x0 - 260, H);
    gg.addColorStop(0, 'rgba(236,242,250,.0)'); gg.addColorStop(.25, `rgba(236,242,250,${.10 - i * .008})`); gg.addColorStop(1, 'rgba(236,242,250,0)');
    c.fillStyle = gg; c.beginPath(); c.moveTo(x0 - 40, 0); c.lineTo(x0 + 40, 0); c.lineTo(x0 - 300, H); c.lineTo(x0 - 520, H); c.fill();
  }
  c.restore();
  return { hz, vx, vy };
}

// ---------- 人物：黑色及肩中長髮、灰藍長裙、纖細輪廓
function fillPoly(c, pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); }
function hairStrand(c, x0, y0, x1, y1, bend, w, a, seed) { pline(c, quad([x0, y0], [(x0 + x1) / 2 + bend * .3, (y0 + y1) / 2 - bend], [x1, y1], 14), { w, a, col: '10,12,18', seed, j: .6, passes: 1 }); }
function figBack(c, x, gy, h, o = {}) {
  const t = G.t, white = o.white || 0, wind = o.wind ?? .3, sw = Math.sin(t * 1.3 + (o.ph || 0)) * .012 + wind * .03;
  const P = (px, py) => [x + px * h, gy + py * h];
  const L = [P(-.075, -.80), ...cubic(P(-.075, -.80), P(-.07, -.70), P(-.055, -.62), P(-.054, -.58), 10), ...cubic(P(-.054, -.58), P(-.075, -.36), P(-.17 + sw, -.12), P(-.215 + sw * 1.6, 0), 14)];
  const hem = []; for (let i = 0; i <= 12; i++) { const u = i / 12; hem.push(P(-.215 + sw * 1.6 + u * (.43 - sw * 1.6 + sw * 1.6), Math.sin(u * 19 + t * 2) * .008 + (i % 2 ? .006 : 0))); }
  const Rr = [...cubic(P(.215 + sw * 1.8, 0), P(.17 + sw, -.12), P(.075, -.36), P(.054, -.58), 14), ...cubic(P(.054, -.58), P(.055, -.62), P(.07, -.70), P(.075, -.80), 10)];
  const body = [...L, ...hem, ...Rr];
  const dc = dressCol(white);
  fillPoly(c, body, dc);
  const bodyPath = cc => { cc.beginPath(); body.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.closePath(); };
  if (white < .8) hatch(c, bodyPath, { angle: -1.15, gap: 6, a: .26 * (1 - white), w: 1, col: '14,18,28', seed: 90, bbox: [x - h * .3, gy - h, x + h * .3, gy] });
  else hatch(c, bodyPath, { angle: -1.15, gap: 9, a: .12, w: 1, col: '90,100,120', seed: 91, bbox: [x - h * .3, gy - h, x + h * .3, gy] });
  for (let i = -3; i <= 3; i++) {                                   // 裙褶
    const e = i / 3; pline(c, cubic(P(e * .05, -.58), P(e * .07, -.4), P(e * .13 + sw, -.18), P(e * .2 + sw * 1.4, -.005), 12), { w: 1.2, a: .38, col: white > .6 ? '90,100,120' : '10,14,22', seed: 100 + i, j: .8, passes: 1 });
  }
  pline(c, body.concat([body[0]]), { w: 1.8, a: .8, seed: 110, j: 1.1, col: white > .6 ? '60,70,90' : INK });
  // 手臂
  for (const sg of [-1, 1]) {
    const ar = [P(sg * .068, -.795), P(sg * .074, -.64), P(sg * .082 + sw * sg, -.43)];
    pline(c, ar, { w: h * .036, a: 1, col: dc.replace('rgb(', '').replace(')', ''), seed: 120, j: 0, passes: 1 }); pline(c, ar, { w: 1.3, a: .6, seed: 121 });
    c.beginPath(); c.arc(...P(sg * .082 + sw * sg, -.415), h * .013, 0, TAU); c.fillStyle = `rgb(${SKIN})`; c.fill();
  }
  // 頸、頭、髮（及肩中長髮）
  fillPoly(c, [P(-.016, -.83), P(.016, -.83), P(.018, -.795), P(-.018, -.795)], `rgb(${SKIN})`);
  const hp = [...cubic(P(-.05, -.905), P(-.045, -.975), P(.045, -.975), P(.05, -.905), 10)];
  for (let i = 0; i <= 10; i++) { const u = i / 10; hp.push(P(.056 + .016 * Math.sin(u * 3) + wind * .02 * u, -.9 + u * .14 + Math.sin(t * 2.5 + u * 5) * .004)); }
  for (let i = 0; i <= 8; i++) { const u = i / 8; hp.push(P(.07 - u * .14 + wind * .03 * (1 - u), -.755 + Math.sin(u * 14 + t * 2.2) * .009 + (i % 2 ? .02 : 0))); }
  for (let i = 10; i >= 0; i--) { const u = i / 10; hp.push(P(-.056 - .016 * Math.sin(u * 3) + wind * .015 * u, -.9 + u * .14 + Math.sin(t * 2.5 + u * 5 + 1) * .004)); }
  fillPoly(c, hp, `rgb(${INK})`);
  pline(c, hp.concat([hp[0]]), { w: 1.5, a: .8, seed: 130, j: .8, col: '6,8,12' });
  for (let i = 0; i < 4; i++) pline(c, quad(P(-.03 + i * .02, -.95), P(-.045 + i * .03, -.88), P(-.05 + i * .033, -.78)), { w: 1, a: .3, col: '200,210,225', seed: 140 + i, j: .4, passes: 1 });
  const rr = R(150);                                                   // 飄散髮絲
  for (let i = 0; i < 4; i++) { const sx = (rr() - .5) * .1, ln = .06 + rr() * .1; hairStrand(c, x + sx * h, gy - .765 * h, x + (sx + ln * (wind + .3) + .04) * h, gy - (.8 - rr() * .08) * h, (rr() - .5) * h * .08 + Math.sin(t * 2 + i) * 6, 1.1, .6, 160 + i); }
}
function figKneel(c, x, gy, h, o = {}) {              // 跪地掩面（取自參考圖2的姿態）
  const t = G.t, white = o.white || 0, wind = o.wind ?? .5, P = (px, py) => [x + px * h, gy + py * h];
  const dc = dressCol(white);
  const body = [P(-.07, -.40), P(.05, -.44), ...quad(P(.05, -.44), P(.13, -.30), P(.12, -.17), 8), ...cubic(P(.12, -.17), P(.2, -.1), P(.3, -.05), P(.36, 0), 10),
  ...curvePts(u => P(.36 - u * .7, Math.sin(u * 17 + t * 2) * .006), 12), ...cubic(P(-.34, 0), P(-.28, -.05), P(-.16, -.09), P(-.1, -.16), 10), ...quad(P(-.1, -.16), P(-.09, -.3), P(-.07, -.40), 8)];
  fillPoly(c, body, dc);
  const bp = cc => { cc.beginPath(); body.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.closePath(); };
  hatch(c, bp, { angle: -1.0, gap: 6, a: .3 * (1 - white * .8), w: 1, col: '14,18,28', seed: 190, bbox: [x - h * .4, gy - h * .5, x + h * .4, gy] });
  for (let i = 0; i < 7; i++) pline(c, quad(P(.0 + i * .02, -.3), P(.05 + i * .06, -.14), P(-.16 + i * .08, -.004)), { w: 1.1, a: .4, col: '10,14,22', seed: 200 + i, j: .8, passes: 1 });
  pline(c, body.concat([body[0]]), { w: 1.8, a: .85, seed: 210, j: 1.2 });
  // 手臂與雙手掩面
  const arm = [P(.0, -.36), P(-.03, -.43), P(-.095, -.49)];
  pline(c, arm, { w: h * .03, a: 1, col: dc.slice(4, -1), seed: 212, j: 0, passes: 1 }); pline(c, arm, { w: 1.3, a: .7, seed: 213 });
  c.beginPath(); c.ellipse(...P(-.1, -.5), h * .034, h * .044, -.3, 0, TAU); c.fillStyle = `rgb(${SKIN})`; c.fill(); c.strokeStyle = 'rgba(20,24,34,.7)'; c.lineWidth = 1.4; c.stroke();
  // 頭（低垂）與頭髮：向右飄散
  c.beginPath(); c.ellipse(...P(-.07, -.51), h * .042, h * .05, -.2, 0, TAU); c.fillStyle = `rgb(${INK})`; c.fill();
  for (let i = 0; i < 4; i++) {
    const bx = -.05 + i * .012, by = -.545 + i * .008, ex = .05 + i * .035 + wind * .1 + Math.sin(t * 1.6 + i) * .015, ey = -.5 - i * .025 + Math.sin(t * 2 + i) * .015;
    const p0 = P(bx, by), p1 = P(.0 + i * .03, -.60 - i * .015 + Math.sin(t + i) * .008), p2 = P(ex, ey), p3 = P(bx + .02, by + .03), p4 = P((bx + ex) / 2 + .01, (by + ey) / 2 + .045);
    c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo(...p1, ...p2); c.quadraticCurveTo(...p4, ...p3); c.closePath(); c.fillStyle = `rgba(${INK},.96)`; c.fill();
    pline(c, quad(p0, p1, p2, 14), { w: 1, a: .5, col: '190,200,216', seed: 220 + i, j: .5, passes: 1 });
  }
  const rr = R(230);
  for (let i = 0; i < 12; i++) { const sx = -.05 + rr() * .06, sy = -.55 + rr() * .08, ln = .06 + rr() * .14; hairStrand(c, x + sx * h, gy + sy * h, x + (sx + ln + wind * .12) * h, gy + (sy - .01 - rr() * .06) * h, -(rr() * .04) * h + Math.sin(t * 2 + i) * 6, 1, .55, 240 + i); }
}
function figFront(c, x, gy, h, o = {}) {             // 鏡中人（正面）
  const t = G.t, white = o.white || 0, P = (px, py) => [x + px * h, gy + py * h], dc = dressCol(white), sw = Math.sin(t * 1.4) * .01;
  const body = [P(-.07, -.80), ...cubic(P(-.07, -.80), P(-.075, -.70), P(-.06, -.62), P(-.055, -.58), 8), ...cubic(P(-.055, -.58), P(-.08, -.36), P(-.17 + sw, -.12), P(-.22 + sw, 0), 12), P(.22 + sw, 0), ...cubic(P(.22 + sw, 0), P(.17 + sw, -.12), P(.08, -.36), P(.055, -.58), 12), ...cubic(P(.055, -.58), P(.06, -.62), P(.075, -.70), P(.07, -.80), 8)];
  fillPoly(c, body, dc);
  const bp = cc => { cc.beginPath(); body.forEach((p, i) => i ? cc.lineTo(p[0], p[1]) : cc.moveTo(p[0], p[1])); cc.closePath(); };
  hatch(c, bp, { angle: -1.1, gap: 7, a: .2 * (1 - white * .8), w: 1, col: '14,18,28', seed: 260, bbox: [x - h * .3, gy - h, x + h * .3, gy] });
  pline(c, body.concat([body[0]]), { w: 1.7, a: .8, seed: 261, col: white > .6 ? '60,70,90' : INK });
  const arm = [P(-.07, -.795), P(-.12 - (o.reach || 0) * .08, -.6), P(-.125 - (o.reach || 0) * .22, -.46 - (o.reach || 0) * .25)];
  pline(c, arm, { w: h * .027, a: 1, col: dc.slice(4, -1), seed: 262, j: 0, passes: 1 }); pline(c, arm, { w: 1.2, a: .6, seed: 263 });
  const arm2 = [P(.07, -.795), P(.105, -.64), P(.11, -.44)];
  pline(c, arm2, { w: h * .027, a: 1, col: dc.slice(4, -1), seed: 264, j: 0, passes: 1 }); pline(c, arm2, { w: 1.2, a: .6, seed: 265 });
  fillPoly(c, [P(-.016, -.83), P(.016, -.83), P(.018, -.795), P(-.018, -.795)], `rgb(${SKIN})`);
  c.beginPath(); c.ellipse(...P(0, -.885), h * .04, h * .05, 0, 0, TAU); c.fillStyle = `rgb(${SKIN})`; c.fill(); pline(c, curvePts(a => [x + Math.cos(a * TAU) * h * .04, gy - .885 * h + Math.sin(a * TAU) * h * .05], 20), { w: 1.2, a: .6, seed: 266 });
  const cap = [...cubic(P(-.052, -.875), P(-.062, -.99), P(.062, -.99), P(.052, -.875), 10), P(.036, -.915), P(.0, -.93), P(-.036, -.915)];
  fillPoly(c, cap, `rgb(${INK})`);
  fillPoly(c, [P(-.05, -.9), P(-.04, -.9), P(-.036, -.8), P(-.052, -.75 + Math.sin(t * 2) * .006), P(-.075, -.76), P(-.062, -.85)], `rgb(${INK})`);
  fillPoly(c, [P(.05, -.9), P(.04, -.9), P(.036, -.8), P(.052, -.75 + Math.sin(t * 2 + 1) * .006), P(.075, -.76), P(.062, -.85)], `rgb(${INK})`);
  pline(c, [P(-.02, -.885), P(-.01, -.88)], { w: 1.3, a: .8, seed: 267 }); pline(c, [P(.01, -.88), P(.02, -.885)], { w: 1.3, a: .8, seed: 268 });
}

// ---------- 消散：整張人物圖切成瓦片，順風向剝離成炭筆碎片與羽毛
let _occ;
function dissolveDraw(c, src, dx, dy, d, o = {}) {
  const ts = o.ts || 14, sw = src.width, sh = src.height, cols = Math.ceil(sw / ts), rows = Math.ceil(sh / ts);
  if (d <= 0.001) { c.drawImage(src, dx, dy); return; }
  if (!_occ) { _occ = document.createElement('canvas'); }
  _occ.width = cols; _occ.height = rows; const oc = _occ.getContext('2d', { willReadFrequently: true }); oc.clearRect(0, 0, cols, rows); oc.drawImage(src, 0, 0, sw, sh, 0, 0, cols, rows);
  const od = oc.getImageData(0, 0, cols, rows).data, wx = o.wx ?? 1, wy = o.wy ?? -.25, wl = Math.hypot(wx, wy), ux = wx / wl, uy = wy / wl, D = o.dist || 520;
  const r = R(o.seed || 9);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const rn = r(), rn2 = r(), rn3 = r(), occ = od[(j * cols + i) * 4 + 3] / 255; if (occ < .03) continue;
    const sweep = clamp(((i / cols - .5) * ux + (j / rows - .5) * uy) * .9 + .5), delay = (1 - sweep) * .55 + rn * .3, q = clamp((d - delay) / .45);
    if (q <= 0) { c.drawImage(src, i * ts, j * ts, ts, ts, dx + i * ts, dy + j * ts, ts, ts); continue; }
    if (q >= 1) continue;
    const dist = q * q * (D * .5 + D * rn2), px = dx + i * ts + ts / 2 + ux * dist + (rn - .5) * 40 * q, py = dy + j * ts + ts / 2 + uy * dist - q * 60 * rn2 + Math.sin(q * 6 + rn * 9) * 22 * q;
    c.save(); c.globalAlpha = Math.pow(1 - q, 1.3);
    c.translate(px, py); c.rotate(Math.atan2(uy, ux) * q * .6 + (rn3 - .5) * q * 3); c.scale(1 + q * 2.6, 1 - q * .35);
    c.drawImage(src, i * ts, j * ts, ts, ts, -ts / 2, -ts / 2, ts, ts); c.restore();
  }
  c.globalAlpha = 1;
}
function lens(c, x, y, len, wid, ang, fill, a) {
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a; c.beginPath(); c.moveTo(-len / 2, 0); c.quadraticCurveTo(0, -wid, len / 2, 0); c.quadraticCurveTo(0, wid * .5, -len / 2, 0); c.fillStyle = fill; c.fill(); c.restore();
}
function feathers(c, ox, oy, d, o = {}) {              // 飛散的羽毛狀碎片
  const n = o.n || 70, r = R(o.seed || 17), wx = o.wx ?? 1, wy = o.wy ?? -.25, wl = Math.hypot(wx, wy), ang = Math.atan2(wy, wx);
  for (let i = 0; i < n; i++) {
    const sx = ox + (r() - .5) * (o.spread || 260), sy = oy + (r() - .5) * (o.spreadY || 520), dl = r() * .5, q = clamp((d - dl) / .5), sp = 200 + r() * 700, len = 26 + r() * 70, wid = 3 + r() * 7, tw = (r() - .5) * 1.6, white = r() < (o.whiteP ?? .22);
    if (q <= 0) continue;
    const x = sx + wx / wl * sp * q * q + Math.sin(q * 5 + i) * 18, y = sy + wy / wl * sp * q * q - q * 80 * r() + Math.sin(q * 3 + i * 2) * 30;
    lens(c, x, y, len * (1 + q), wid, ang + tw * q + Math.sin(G.t * 2 + i) * .1, white ? 'rgba(236,240,246,.9)' : `rgba(${INK},.88)`, Math.sin(Math.PI * clamp(q)) * .95 * (o.a ?? 1));
  }
}
function warpDraw(c, src, dx, dy, amp, freq = .02, ph = 0) {      // 扭曲：逐行位移
  const sh = src.height, sw = src.width, st = 3;
  for (let y = 0; y < sh; y += st) { const off = Math.sin(y * freq + G.t * 5 + ph) * amp * (0.5 + 0.5 * Math.sin(y * .011 + ph * 2)) + (Math.floor(y / 40 + G.boil) % 5 === 0 ? amp * .7 : 0); c.drawImage(src, 0, y, sw, st, dx + off, dy + y, sw, st); }
}
function shards(c, src, dx, dy, d, o = {}) {              // 碎裂：三角碎片位移旋轉
  const cols = o.cols || 9, rows = o.rows || 12, sw = src.width, sh = src.height, cw = sw / cols, ch = sh / rows, r = R(o.seed || 31), cx = o.cx ?? sw / 2, cy = o.cy ?? sh / 3;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (let t = 0; t < 2; t++) {
    const x0 = i * cw, y0 = j * ch, tri = t ? [[x0 + cw, y0], [x0 + cw, y0 + ch], [x0, y0 + ch]] : [[x0, y0], [x0 + cw, y0], [x0, y0 + ch]];
    const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, dist = Math.hypot(mx - cx, my - cy), q = clamp((d - dist / (sw * 1.6) * .6) / .5), rn = r(), rn2 = r();
    c.save(); c.translate(dx + mx, dy + my);
    const ang = Math.atan2(my - cy, mx - cx);
    c.translate(Math.cos(ang) * q * (80 + 260 * rn), Math.sin(ang) * q * (80 + 260 * rn) + q * q * 220 * rn2); c.rotate((rn2 - .5) * q * 2.2); c.globalAlpha = 1 - q * .85;
    c.beginPath(); c.moveTo(tri[0][0] - mx, tri[0][1] - my); c.lineTo(tri[1][0] - mx, tri[1][1] - my); c.lineTo(tri[2][0] - mx, tri[2][1] - my); c.closePath(); c.clip();
    c.drawImage(src, -mx, -my); c.restore();
  }
}

// ---------- 蝴蝶（黑＝痛苦與記憶；白＝釋懷與重生）
const UPW = catmull([[.05, -.05], [.3, -.45], [.8, -1.0], [1.3, -1.12], [1.55, -.7], [1.3, -.1], [.6, .12]]);
const LOW = catmull([[.05, 0], [.65, .12], [1.1, .5], [1.0, 1.0], [.6, 1.0], [.25, .5]]);
function catmull(pts, n = 6) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) { const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]]; for (let k = 0; k < n; k++) { const s = k / n; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s ** 3))); } }
  out.push(pts[pts.length - 1]); return out;
}
function butterfly(c, x, y, size, o = {}) {
  const t = o.t ?? G.t, white = o.white, a = o.a ?? 1, flap = .3 + .7 * Math.abs(Math.cos(t * (o.speed || 8) + (o.ph || 0))), ang = o.ang || 0, ca = Math.cos(ang), sa = Math.sin(ang);
  c.save(); c.globalAlpha = a;
  for (const side of [1, -1]) for (const shape of [UPW, LOW]) {
    const pts = shape.map(([px, py]) => { const ux = px * flap * side * size, uy = py * size; return [x + ux * ca - uy * sa, y + ux * sa + uy * ca]; });
    fillPoly(c, pts, white ? 'rgb(240,243,247)' : 'rgb(16,18,24)');
    pline(c, pts.concat([pts[0]]), { w: Math.max(1, size / 40), a: .85, col: white ? '70,80,100' : '5,6,9', seed: 300 + (o.seed || 0), j: .7, passes: 1 });
    if (shape === UPW) for (let i = 1; i < 5; i++) { const q = pts[(i * 5) % pts.length]; pline(c, [[x, y], q], { w: .8, a: white ? .35 : .3, col: white ? '110,120,140' : '170,180,200', seed: 310 + i, j: .4, passes: 1 }); }
  }
  c.beginPath(); c.ellipse(x, y + size * .08, size * .05, size * .46, ang, 0, TAU); c.fillStyle = white ? 'rgb(70,80,100)' : 'rgb(6,7,10)'; c.fill();
  c.restore();
}

// ---------- 銀針與絲線（謊言、承諾、執念）
function needle(c, x0, y0, x1, y1, o = {}) {
  const a = o.a ?? 1, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = o.w || 3;
  c.save(); c.globalAlpha = a;
  c.beginPath(); c.moveTo(x0 + nx * w, y0 + ny * w); c.lineTo(x1, y1); c.lineTo(x0 - nx * w, y0 - ny * w); c.closePath(); c.fillStyle = o.col || 'rgb(214,222,234)'; c.fill();
  pline(c, [[x0 + nx * w, y0 + ny * w], [x1, y1], [x0 - nx * w, y0 - ny * w], [x0 + nx * w, y0 + ny * w]], { w: 1.2, a: .8, col: '30,38,54', seed: o.seed || 400, j: .5, passes: 1 });
  pline(c, [[x0 + nx * w * .3, y0 + ny * w * .3], [x0 + dx * .8 + nx * w * .1, y0 + dy * .8 + ny * w * .1]], { w: 1.4, a: .9, col: '255,255,255', seed: 401, j: .2, passes: 1 });
  c.beginPath(); c.ellipse(x0 + dx / L * w * 3, y0 + dy / L * w * 3, w * .5, w * 1.6, Math.atan2(dy, dx) + Math.PI / 2, 0, TAU); c.strokeStyle = 'rgba(30,38,54,.8)'; c.lineWidth = 1.2; c.stroke();
  c.restore();
}
function thread(c, x0, y0, x1, y1, o = {}) {
  const sag = o.sag ?? 40, ph = o.ph || 0, pts = curvePts(t => [lerp(x0, x1, t) + Math.sin(t * 5 + G.t * 1.2 + ph) * (o.sway ?? 10) * Math.sin(t * Math.PI), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag], 22);
  pline(c, pts, { w: o.w || 1.3, a: o.a ?? .7, col: o.col || '40,48,66', seed: o.seed || 410, j: .6, passes: 1 });
}
function ribbon(c, pts, w0, fill, a) {                 // 飄帶（如參考圖的絲線）
  const L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], p0 = pts[Math.max(i - 1, 0)], dx = q[0] - p0[0], dy = q[1] - p0[1], l = Math.hypot(dx, dy) || 1, wv = w0 * Math.sin(Math.PI * i / (pts.length - 1)) * (.6 + .4 * Math.sin(i * .5 + G.t * 2)); L.push([p[0] - dy / l * wv, p[1] + dx / l * wv]); Rr.push([p[0] + dy / l * wv, p[1] - dx / l * wv]); }
  const poly = [...L, ...Rr.reverse()]; c.save(); c.globalAlpha = a; fillPoly(c, poly, fill); c.restore();
  pline(c, L, { w: 1, a: .6 * a, seed: 420, j: .6, passes: 1 }); pline(c, Rr, { w: 1, a: .6 * a, seed: 421, j: .6, passes: 1 });
}

// ---------- 月（血月＝怨恨與情緒的最高點；低飽和暗紅）、烏鴉、蓮花
function moon(c, x, y, r, o = {}) {
  const blood = o.blood || 0, col = mixc([232, 236, 244], [150, 42, 50], blood);
  glow(c, x, y, r * 2.4, blood ? '170,70,76' : '230,236,246', blood ? .55 : .5);
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill();
  const rr = R(77); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  for (let i = 0; i < 16; i++) { const cx = x + (rr() - .5) * r * 1.6, cy = y + (rr() - .5) * r * 1.6, cr = r * (.06 + rr() * .16); c.beginPath(); c.arc(cx, cy, cr, 0, TAU); c.fillStyle = blood ? 'rgba(80,16,24,.35)' : 'rgba(120,132,152,.28)'; c.fill(); }
  const sh = c.createRadialGradient(x - r * .3, y - r * .3, r * .2, x, y, r); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, blood ? 'rgba(30,6,10,.55)' : 'rgba(40,50,70,.35)'); c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
  hatch(c, cc => cc.arc(x, y, r, 0, TAU), { angle: -.6, gap: 8, a: .12, col: blood ? '30,6,10' : '40,50,70', seed: 78, bbox: [x - r, y - r, x + r, y + r] });
  pline(c, curvePts(a => [x + Math.cos(a * TAU) * r, y + Math.sin(a * TAU) * r], 60), { w: 2, a: .6, col: blood ? '40,8,12' : '60,70,90', seed: 79, j: 1.4 });
}
function crow(c, x, y, s, o = {}) {              // (x,y)=腳踩樹枝的位置
  const f = o.flip ? -1 : 1, P = (px, py) => [x + px * s * f, y + (py - .5) * s], b = Math.sin(G.t * 1.5 + (o.ph || 0)) * .015;
  const body = [...quad(P(-.55, .25), P(-.6, -.2), P(-.1, -.3 + b), 8), ...quad(P(-.1, -.3 + b), P(.3, -.42), P(.46, -.55), 8), ...quad(P(.46, -.55), P(.62, -.62), P(.7, -.46), 6), P(.98, -.4), P(.68, -.36), ...quad(P(.68, -.36), P(.5, -.12), P(.2, .12), 6), P(.1, .3), P(-.1, .32), ...quad(P(-.1, .32), P(-.45, .42), P(-.95, .62), 8), P(-.92, .72), ...quad(P(-.92, .72), P(-.6, .55), P(-.4, .5), 6), ...quad(P(-.4, .5), P(-.6, .42), P(-.55, .25), 6)];
  fillPoly(c, body, 'rgb(14,16,22)'); pline(c, body.concat([body[0]]), { w: 1.4, a: .8, seed: 440 + (o.seed || 0), j: .7, col: '4,5,8' });
  const wing = [...quad(P(-.2, -.2), P(-.5, -.15), P(-.7, .3), 8), ...quad(P(-.7, .3), P(-.4, .3), P(-.1, .05), 8)];
  fillPoly(c, wing, 'rgb(30,34,44)'); for (let i = 0; i < 8; i++) pline(c, [P(-.2 - i * .05, -.12 + i * .03), P(-.45 - i * .035, .08 + i * .028)], { w: 1, a: .45, col: '150,164,190', seed: 450 + i, j: .3, passes: 1 });
  c.beginPath(); c.arc(...P(.55, -.5), s * .018, 0, TAU); c.fillStyle = 'rgb(210,200,176)'; c.fill();
  pline(c, [P(.0, .3), P(.0, .5)], { w: 2.4, a: .9, col: '4,5,8', seed: 460, j: .2, passes: 1 }); pline(c, [P(.14, .28), P(.14, .5)], { w: 2.4, a: .9, col: '4,5,8', seed: 461, j: .2, passes: 1 });
}
function lotus(c, x, y, s, open = 1, o = {}) {
  const white = o.white ?? .5;
  c.save(); c.translate(x, y);
  c.beginPath(); c.ellipse(0, 6 * s / 40, s * 1.7, s * .42, 0, 0, TAU); c.fillStyle = 'rgba(64,82,84,.92)'; c.fill(); pline(c, curvePts(a => [Math.cos(a * TAU) * s * 1.7, 6 + Math.sin(a * TAU) * s * .42], 30), { w: 1.2, a: .6, col: '10,20,22', seed: 470, j: .6, passes: 1 });
  const n = 11;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1) - .5, ang = k * 2.6 * open, len = s * (1.05 - Math.abs(k) * .5) * (.5 + .5 * open), wid = s * .26 * (.6 + .4 * open);
    c.save(); c.rotate(ang * .8); const tipx = Math.sin(ang) * len * .6, tipy = -len;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-wid, -len * .35, -wid * .7 + tipx * .3, -len * .85, tipx, tipy); c.bezierCurveTo(wid * .7 + tipx * .3, -len * .85, wid, -len * .35, 0, 0);
    c.fillStyle = mixc([232, 226, 232], [246, 244, 248], white); c.fill(); c.strokeStyle = 'rgba(70,64,82,.75)'; c.lineWidth = 1.3; c.stroke();
    c.clip(); for (let h = 0; h < 5; h++) { c.beginPath(); c.moveTo(-wid * .2 + h * wid * .1, 0); c.lineTo(tipx * .8 - wid * .3 + h * wid * .15, tipy * .9); c.strokeStyle = 'rgba(120,108,130,.3)'; c.lineWidth = 1; c.stroke(); }
    c.restore();
  }
  c.restore();
}
function ripple(c, x, y, r, a, k = .3) { pline(c, curvePts(t => [x + Math.cos(t * TAU) * r, y + Math.sin(t * TAU) * r * k], 36), { w: 1.2, a, col: '230,238,248', seed: 480, j: .5, passes: 1 }); }
function branch(c, pts, w) { for (let i = 0; i < 3; i++) pline(c, pts.map(p => [p[0] + (i - 1) * 2, p[1] + (i - 1) * 1.5]), { w: w * (1 - i * .25), a: .95, col: '10,12,18', seed: 490 + i, j: 1.2, passes: 1 }); }
