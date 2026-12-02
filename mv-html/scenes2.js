// ===== 補完全曲所需場景（與 scenes.js 同一套確定性寫法）=====
const WA = () => kf(G.t, [[0, 0], [252, 0], [258, .2], [300, .85], [312, 1]]);   // 黑裙→白裙（執念→解脫）
function bolt(x0, y0, x1, y1, seed, dep = 5) {
  const r = R(seed), segs = [];
  (function rec(ax, ay, bx, by, off, d, w) {
    if (d === 0) { segs.push([ax, ay, bx, by, w]); return; }
    const mx = (ax + bx) / 2 + (r() - .5) * off * 2, my = (ay + by) / 2 + (r() - .5) * off * .5;
    rec(ax, ay, mx, my, off / 2, d - 1, w); rec(mx, my, bx, by, off / 2, d - 1, w);
    if (d >= 3 && r() < .35) rec(mx, my, mx + (r() - .5) * 240, my + 120 + r() * 140, off / 2, d - 2, Math.max(1, w - 1));
  })(x0, y0, x1, y1, Math.abs(y1 - y0) * .22, dep, 3);
  return segs;
}
function bubblesDraw(c, a) {
  for (let i = 0; i < 24; i++) {
    const q = R(300 + i), life = 7 + q() * 5, ph = (G.t + q() * life) % life, u = ph / life, x = q() * W + Math.sin(G.t * .6 + i) * 40, y = 1000 - u * 760, r = 18 + 50 * q();
    const al = a * (u < .92 ? 1 : Math.max(0, 1 - (u - .92) / .08 * 2)), rr = u > .93 ? r * (1 + (u - .93) * 10) : r;
    pline(c, curvePts(t => [x + Math.cos(t * TAU) * rr, y + Math.sin(t * TAU) * rr], 24), { w: 1.3, a: .6 * al, col: '230,238,248', seed: 310 + i, j: .5, passes: 1 });
    pline(c, curvePts(t => [x + Math.cos(.7 + t * 1.1) * rr * .7, y + Math.sin(.7 + t * 1.1) * rr * .7], 8), { w: 2.2, a: .7 * al, col: '255,255,255', seed: 330 + i, j: .2, passes: 1 });
  }
}
function flame(c, x, y, s, a) {
  for (let i = 0; i < 40; i++) {
    const q = R(900 + i), life = .9 + q() * .8, ph = ((G.t + q() * 3) % life) / life, px = x + (q() - .5) * s * .6 * (1 - ph * .5) + Math.sin(G.t * 5 + i) * s * .08 * ph, py = y - ph * s * (.8 + q() * .6);
    lens(c, px, py, s * .5 * (1 - ph * .6), s * .16 * (1 - ph), -Math.PI / 2 + Math.sin(G.t * 4 + i) * .3, ph < .4 ? 'rgba(236,210,160,.9)' : 'rgba(170,90,70,.8)', a * (1 - ph) * .9);
  }
}
function flowerSky(c, x, y, r, g, col) {
  for (let k = 0; k < 7; k++) { const a = G.t * .1 + k * TAU / 7; lens(c, x + Math.cos(a) * r * .5 * g, y + Math.sin(a) * r * .5 * g, r * g, r * .34 * g, a, col, .9); }
  c.beginPath(); c.arc(x, y, r * .12 * g, 0, TAU); c.fillStyle = 'rgba(250,240,230,.95)'; c.fill();
}
function whiteWash(c, a) { c.fillStyle = `rgba(236,240,246,${a})`; c.fillRect(0, 0, W, H); }
function starfield(c, a, lines) {
  const r = R(3), pts = [];
  for (let i = 0; i < 150; i++) { const x = r() * W, y = r() * 700, b = .3 + .7 * r() * (.6 + .4 * Math.sin(G.t * (1 + r() * 2) + i)); pts.push([x, y]); c.beginPath(); c.arc(x, y, .8 + r() * 1.6, 0, TAU); c.fillStyle = `rgba(236,240,248,${b * a})`; c.fill(); }
  if (lines) for (let i = 0; i < 24; i++) { const k = ease((G.u - i * .1) / .6); if (k > 0) pline(c, [pts[i], [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]], { w: 1, a: .45 * a, col: '210,222,240', seed: 1000 + i, passes: 1, j: .5 }); }
}

SCENES.walkWater = (c, P) => {
  const ph = (G.u * .16) % 1, L = nave(c, { phase: ph, n: 7 }), gy = L.hz + 215, h = 440, white = P.white ?? WA();
  fog(c, .3, L.hz - 260, L.hz + 140, 9, 0);
  for (let i = 0; i < 3; i++) { const x = ((i * 700 + 300 - G.t * 70) % 2100 + 2100) % 2100 - 100; lotus(c, x, L.hz + 150 + i * 60, 44 + i * 10, .8, { white: .7 }); }
  const bob = Math.sin(G.t * 3) * 3;
  reflect(c, gy, () => figBack(c, 960, gy + bob, h, { wind: .35, white }), .22);
  for (let i = 0; i < 6; i++) ripple(c, 960 + (i % 2 ? 1 : -1) * (30 + i * 16), gy + 10, 40 + ((G.t * 18 + i * 22) % 150), .4 * (1 - ((G.t * 18 + i * 22) % 150) / 150), .26);
  figBack(c, 960, gy + bob, h, { wind: .35, white });
  butterfly(c, 1260 + Math.sin(G.t * .8) * 70, gy - 360 + Math.sin(G.t * 1.2) * 40, 48, { speed: 8, ang: .15, white: white > .6 });
  if (P.bub) bubblesDraw(c, ease((G.t - P.bub) / 1.5));
  fog(c, .22, L.hz + 20, H, 18, 1); vignette(c, .7);
};

SCENES.fogLightning = (c, P) => {
  nave(c, { phase: .2, n: 7, dark: 1.2 }); c.fillStyle = 'rgba(10,14,24,.3)'; c.fillRect(0, 0, W, H); fog(c, .5, 150, 800, 10, 0);
  const ev = [.5, 1.7, 2.5], white = P.white ?? WA(); let fl = 0;
  const gy = 960; reflect(c, gy, () => figBack(c, 960, gy, 560, { wind: .5, white }), .2); figBack(c, 960, gy, 560, { wind: .5, white });
  for (const [i, e] of ev.entries()) { const dt = G.u - e; if (dt >= 0 && dt < .45) { const k = (1 - dt / .45) * (Math.floor(dt * 24) % 3 === 1 ? .5 : 1), sx = 520 + i * 330; for (const [ax, ay, bx, by, w] of bolt(sx, -10, sx + 120 - i * 90, 560, 40 + i)) pline(c, [[ax, ay], [bx, by]], { w: w + 2, a: k, col: '244,248,255', seed: 1100, j: .2, passes: 1 }); fl = Math.max(fl, k); } }
  if (fl > 0) { c.fillStyle = `rgba(236,242,250,${fl * .35})`; c.fillRect(0, 0, W, H); }
  fog(c, .25, 600, H, 15, 1); vignette(c, .8);
};

SCENES.dissolveStand = (c, P) => {
  nave(c, { phase: .1, n: 6 }); whiteWash(c, P.light ?? .25); fog(c, .45, 300, 800, 10, 0);
  const white = P.white ?? WA(), [fl, fc] = layer('fig', 900, 1000), gy = 960, d = kf(G.u, [[0, 0], [.5, .05], [G.dur - .2, .95]]);
  (P.front ? figFront : figBack)(layerCtxShift(fc, 450 - 960, 980 - gy), 960, gy, 640, { white, wind: .3 }); fc.setTransform(1, 0, 0, 1, 0, 0);
  dissolveDraw(c, fl, 510, gy - 980, d, { wx: P.wx ?? 1, wy: -.4, dist: 600, ts: 12, seed: 5 });
  feathers(c, 960, gy - 400, d, { n: 70, spread: 220, spreadY: 520, wx: 1, wy: -.4, seed: 8, whiteP: .4 + white * .5 });
  fog(c, .25, 650, H, 14, 1); vignette(c, .75);
};

SCENES.lookUp = (c, P) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(24,30,44)'); g.addColorStop(1, 'rgb(88,102,126)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(960, 540); c.rotate((P.rot || 0) * (G.u / G.dur - .5)); c.translate(-960, -540);
  starfield(c, P.moon === false ? 1.2 : .6, P.moon === false);
  if (P.moon !== false) moon(c, 960, 300, 240, { blood: P.blood || 0 });
  if (P.needles) for (let i = 0; i < 18; i++) { const q = R(1200 + i), x = 100 + q() * 1720, y = ((q() * 1000 + G.t * (60 + q() * 90)) % 1300) - 150; thread(c, x, -30, x, y - 80, { sag: 0, sway: 6, a: .4, seed: 1210 + i }); needle(c, x, y - 80, x + 3, y + 40, { w: 2.4, seed: 1220 + i }); }
  c.restore();
  const arch = cc => { cc.rect(-60, -60, W + 120, H + 120); archPath(cc, 960, 1100, 1020, 760, 520, 1200); };
  c.beginPath(); arch(c); c.fillStyle = 'rgb(14,18,28)'; c.fill('evenodd'); hatch(c, arch, { angle: -.9, gap: 8, a: .28, col: '150,162,184', seed: 1230, rule: 'evenodd' });
  pline(c, archPts(960, 1100, 1020, 760, 520, 1200), { w: 3, a: .9, col: '6,8,14', seed: 1231, j: 1.6 });
  for (let k = 1; k < 4; k++) pline(c, archPts(960, 1100, 1020 - k * 150, 760 - k * 40, 520 - k * 90, 1200), { w: 1.4, a: .45, col: '120,134,160', seed: 1240 + k, j: 1.2 });
  fog(c, .3, 500, H, 10, 2);
  const gy = 1030 + kf(G.u, [[0, 0], [G.dur, -40]]); figBack(c, 960, gy, 190, { wind: .35, up: 1, white: P.white ?? WA() });
  vignette(c, .85);
};

SCENES.crowdAlone = (c, P) => {
  nave(c, { phase: .3, n: 7, dark: 1.4 }); c.fillStyle = 'rgba(10,14,24,.35)'; c.fillRect(0, 0, W, H); fog(c, .35, 300, 800, 10, 0);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) { const q = R(1300 + row * 20 + i), x = 70 + i * 160 + (row % 2) * 70 + q() * 30, gy = 700 + row * 70, hh = 200 + row * 40; c.save(); c.globalAlpha = .75; figBack(c, x, gy, hh, { wind: .05, white: 0, ph: i, rimA: 0 }); c.restore(); }
  fog(c, .28, 520, 940, 14, 1);
  const px = 560 + kf(G.u, [[0, 0], [G.dur, 520]]); figFront(c, px, 1040, 640, { white: P.white ?? WA(), eyes: false });
  vignette(c, .8);
};

SCENES.clockBreak = (c, P) => {
  c.drawImage(staticBG('clockbg', cc => { cc.filter = 'blur(6px)'; nave(cc, { phase: .4, n: 6, dark: 1.8 }); }), 0, 0); c.fillStyle = 'rgba(8,10,18,.45)'; c.fillRect(0, 0, W, H);
  const cx = 960, cy = 500, Rr = P.r || 300, crack = G.t - 76.7, burst = G.t - 79.4;
  glow(c, cx, cy, Rr * 1.6, '200,214,236', .4);
  c.beginPath(); c.arc(cx, cy, Rr, 0, TAU); c.fillStyle = 'rgb(196,204,216)'; c.fill();
  hatch(c, cc => cc.arc(cx, cy, Rr, 0, TAU), { angle: -.7, gap: 8, a: .15, col: '30,40,60', seed: 1400, bbox: [cx - Rr, cy - Rr, cx + Rr, cy + Rr] });
  pline(c, curvePts(a => [cx + Math.cos(a * TAU) * Rr, cy + Math.sin(a * TAU) * Rr], 60), { w: 5, a: .9, col: '10,12,18', seed: 1401, j: 1.4 }); pline(c, curvePts(a => [cx + Math.cos(a * TAU) * (Rr - 22), cy + Math.sin(a * TAU) * (Rr - 22)], 60), { w: 1.6, a: .6, col: '10,12,18', seed: 1402, j: 1 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - Math.PI / 2; pline(c, [[cx + Math.cos(a) * (Rr - 60), cy + Math.sin(a) * (Rr - 60)], [cx + Math.cos(a) * (Rr - 26), cy + Math.sin(a) * (Rr - 26)]], { w: i % 3 ? 3 : 6, a: .9, col: '10,12,18', seed: 1410 + i, j: .5, passes: 1 }); }
  const ha = crack < 0 ? (G.t * .3) : 0, jit = crack > 0 ? Math.sin(G.t * 60) * .04 * Math.max(0, 1 - crack) : 0;
  pline(c, [[cx, cy], [cx + Math.cos(ha - 1.2 + jit) * Rr * .55, cy + Math.sin(ha - 1.2 + jit) * Rr * .55]], { w: 9, a: 1, col: '10,12,18', seed: 1420, passes: 1, j: .4 });
  pline(c, [[cx, cy], [cx + Math.cos(ha * 12 - 1.57 + jit) * Rr * .8, cy + Math.sin(ha * 12 - 1.57 + jit) * Rr * .8]], { w: 5, a: 1, col: '10,12,18', seed: 1421, passes: 1, j: .4 });
  const sa = crack < 0 ? G.t * 6 : -Math.PI / 2; pline(c, [[cx, cy], [cx + Math.cos(sa) * Rr * .9, cy + Math.sin(sa) * Rr * .9]], { w: 2, a: .9, col: '140,50,58', seed: 1422, passes: 1, j: .3 });
  if (crack > 0) {
    const k = ease(crack / .6), r = R(90);
    for (let i = 0; i < 12; i++) { const a = r() * TAU, len = (100 + r() * 300) * k, pts = [[cx, cy]]; for (let s = 1; s <= 6; s++) pts.push([cx + Math.cos(a + (r() - .5) * .35) * len * s / 6, cy + Math.sin(a + (r() - .5) * .35) * len * s / 6]); pline(c, pts, { w: 1.6, a: .95, col: '12,14,22', seed: 1430 + i, j: .8, passes: 1 }); }
    if (burst > 0) for (let i = 0; i < 40; i++) { const q = R(1500 + i), a = q() * TAU, dist = (80 + q() * 520) * Math.pow(Math.min(burst, 4), .7), x = cx + Math.cos(a) * dist, y = cy + Math.sin(a) * dist + burst * burst * 20 * q(); lens(c, x, y, 30 + q() * 40, 12, a + burst * 2, 'rgba(196,204,216,.9)', Math.max(0, 1 - burst / 4)); }
  }
  if (burst > -.2) for (let i = 0; i < 26; i++) { const q = R(1600 + i), k = Math.max(0, burst + .2) * (.4 + q() * .5), a = q() * TAU, x = cx + Math.cos(a) * 520 * k + Math.sin(G.t * 2 + i) * 30, y = cy + Math.sin(a) * 380 * k - k * 120; butterfly(c, x, y, 20 + 30 * q() * Math.min(1, k * 2), { speed: 8 + q() * 4, ph: i, ang: a + 1.5, a: clamp(k * 3) }); }
  fog(c, .25, 600, H, 12, 1); vignette(c, .8);
};

SCENES.eyeDive = (c, P) => {
  c.drawImage(staticBG('eyebg', cc => { cc.filter = 'blur(10px)'; nave(cc, { phase: .6, n: 6, dark: 1.8 }); }), 0, 0); c.fillStyle = 'rgba(10,14,24,.4)'; c.fillRect(0, 0, W, H);
  const cx = 960, cy = 520, w = 560, k = ease(G.u / G.dur), zoom = 1 + k * 1.5;
  c.save(); c.translate(cx, cy); c.scale(zoom, zoom); c.translate(-cx, -cy);
  const top = curvePts(t => [cx - w + 2 * w * t, cy - 200 * (1 - (2 * t - 1) ** 2)], 30), bot = curvePts(t => [cx + w - 2 * w * t, cy + 150 * (1 - (1 - 2 * t) ** 2)], 30);
  fillPoly(c, [...top, ...bot], 'rgb(214,216,222)'); c.save(); c.beginPath(); top.concat(bot).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.clip();
  c.beginPath(); c.arc(cx, cy, 160, 0, TAU); c.fillStyle = 'rgb(84,102,130)'; c.fill(); hatch(c, cc => cc.arc(cx, cy, 160, 0, TAU), { angle: .5, gap: 6, a: .3, col: '10,14,24', seed: 1700, bbox: [cx - 160, cy - 160, cx + 160, cy + 160] });
  c.beginPath(); c.arc(cx, cy, 64 * (1 + .1 * Math.sin(G.t * 6)), 0, TAU); c.fillStyle = 'rgb(6,8,12)'; c.fill(); c.beginPath(); c.arc(cx - 50, cy - 56, 18, 0, TAU); c.fillStyle = 'rgba(240,244,250,.95)'; c.fill(); c.restore();
  pline(c, top.concat(bot, [top[0]]), { w: 4, a: .9, col: '8,10,16', seed: 1701, j: 1.6 });
  for (let i = 2; i < 29; i += 2) { const [x, y] = top[i]; pline(c, [[x, y], [x + (i - 15) * 3, y - 38]], { w: 1.6, a: .8, col: '8,10,16', seed: 1710 + i, j: .6, passes: 1 }); }
  const bk = ease((G.u - .3) / (G.dur - .6)); butterfly(c, lerp(cx - 480, cx, bk), lerp(cy - 380, cy, bk * bk), lerp(150, 8, bk), { speed: 11, a: bk < .96 ? 1 : 0 });
  c.restore(); vignette(c, .85);
};

SCENES.lips = (c, P) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(46,40,52)'); g.addColorStop(1, 'rgb(112,96,106)'); c.fillStyle = g; c.fillRect(0, 0, W, H); fog(c, .4, 100, 900, 8, 0);
  const cx = 960, cy = 520, s = 1 + .04 * Math.sin(G.t * 2);
  const up = catmull([[-380, 20], [-190, -40], [-50, -105], [0, -72], [50, -105], [190, -40], [380, 20]], 8), lo = catmull([[380, 20], [230, 120], [0, 170], [-230, 120], [-380, 20]], 8), pts = [...up, ...lo].map(([x, y]) => [cx + x * s, cy + y * s]);
  fillPoly(c, pts, 'rgb(150,48,58)'); hatch(c, cc => { cc.beginPath(); pts.forEach((p, i) => i ? cc.lineTo(...p) : cc.moveTo(...p)); }, { angle: -1.2, gap: 6, a: .35, col: '40,8,14', seed: 1800, bbox: [cx - 400, cy - 120, cx + 400, cy + 180] });
  pline(c, pts.concat([pts[0]]), { w: 3, a: .9, col: '30,6,10', seed: 1801, j: 1.2 }); pline(c, catmull([[-380, 20], [-120, 40], [0, 24], [120, 40], [380, 20]], 8).map(([x, y]) => [cx + x * s, cy + y * s]), { w: 2.4, a: .9, col: '30,6,10', seed: 1802, j: .8, passes: 1 });
  pline(c, catmull([[-120, 70], [0, 95], [120, 70]], 8).map(([x, y]) => [cx + x * s, cy + y * s]), { w: 3, a: .6, col: '240,214,214', seed: 1803, passes: 1, j: .3 });
  for (let i = 0; i < 8; i++) { const q = R(1810 + i), ph = (G.t * .25 + q()) % 1; butterfly(c, 300 + q() * 1300, 900 - ph * 800, 20 + q() * 18, { speed: 8, ph: i, a: Math.sin(ph * Math.PI) * .8 }); }
  vignette(c, .8);
};

SCENES.waterReflect = (c, P) => {
  const L = nave(c, { phase: .6, n: 7 }), gy = L.hz + 215; fog(c, .3, L.hz - 260, L.hz + 140, 9, 0);
  reflect(c, gy, () => { c.translate(Math.sin(G.t * 1.5) * 4, 0); figBack(c, 960, gy, 440, { white: 1, wind: .6 }); }, .55);
  for (let i = 0; i < 8; i++) ripple(c, 960, gy + 10, 40 + ((G.t * 14 + i * 20) % 170), .5 * (1 - ((G.t * 14 + i * 20) % 170) / 170), .24);
  figBack(c, 960, gy, 440, { white: 0, wind: .3 });
  lotus(c, 560, L.hz + 250, 56, .8, { white: .7 }); lotus(c, 1400, L.hz + 270, 62, 1, { white: .8 }); fog(c, .22, L.hz + 20, H, 18, 1); vignette(c, .75);
};

SCENES.profileFace = (c, P) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(40,46,60)'); g.addColorStop(1, 'rgb(104,116,136)'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(c, 1300, 420, 700, '236,242,250', .5); fog(c, .4, 100, 900, 9, 0);
  const sz = 760, ox = 760, oy = 150, Q = p => [ox + p[0] * sz, oy + p[1] * sz];
  const hair = [[.45, 0], [.2, -.05], [-.2, .05], [-.42, .5], [-.38, 1.0], [-.15, 1.12], [.05, .8], [.2, .3]].map(Q); fillPoly(c, hair, 'rgb(18,22,30)'); pline(c, hair.concat([hair[0]]), { w: 1.6, a: .8, col: '6,8,12', seed: 1900, j: 1 });
  const face = PROF1.map(Q); fillPoly(c, face, 'rgb(214,210,208)'); hatch(c, cc => { cc.beginPath(); face.forEach((p, i) => i ? cc.lineTo(...p) : cc.moveTo(...p)); }, { angle: -1, gap: 7, a: .2, col: '40,48,64', seed: 1901, bbox: [ox, oy, ox + sz, oy + sz * 1.4] });
  pline(c, face.concat([face[0]]), { w: 2.4, a: .9, col: '16,20,30', seed: 1902, j: 1.1 });
  const open = P.eyeOpenAt ? ease((G.t - P.eyeOpenAt) / .5) : (P.open ?? 0), [ex, ey] = Q([.66, .40]);
  pline(c, [[ex - 34, ey], [ex, ey - 12 * open - 4], [ex + 30, ey + 2]], { w: 3, a: .95, col: '10,12,18', seed: 1903, j: .4 }); if (open > 0) { c.beginPath(); c.arc(ex, ey, 9 * open, 0, TAU); c.fillStyle = 'rgb(20,24,34)'; c.fill(); }
  if (P.tear) for (let i = 0; i < 2; i++) { const u = ((G.u * .4 + i * .5) % 1); lens(c, ex + 10 + u * 20, ey + 20 + u * 220, 40, 9, Math.PI / 2, 'rgba(214,226,244,.85)', 1 - u); }
  const n = P.bf ?? Math.floor(ease(G.u / G.dur) * 22); for (let i = 0; i < n; i++) { const q = R(1950 + i), t0 = q(), ph = clamp(G.u * .5 - t0 * .3); butterfly(c, ex + (q() - .3) * 420 + Math.sin(G.t * 2 + i) * 25, ey + (q() - .5) * 500, 22 + 32 * q(), { speed: 8 + q() * 5, ph: i, ang: (q() - .5) * 1.5, a: .9, white: P.white }); }
  vignette(c, .8);
};
const PROF1 = catmull([[.35, 0], [.62, .04], [.78, .2], [.80, .38], [.84, .50], [.99, .66], [.87, .71], [.86, .77], [.91, .81], [.85, .86], [.89, .92], [.80, .98], [.82, 1.08], [.70, 1.16], [.52, 1.22], [.5, 1.5], [.46, 1.9], [-.2, 1.9], [0, 1.2], [-.05, .6], [.05, .2]], 4);

SCENES.runes = (c, P) => {
  c.drawImage(staticBG('runebg', cc => { cc.filter = 'blur(8px)'; nave(cc, { phase: .2, n: 6, dark: 1.6 }); }), 0, 0); c.fillStyle = 'rgba(10,12,22,.35)'; c.fillRect(0, 0, W, H);
  const gy = 930; figBack(c, 960, gy, 520, { wind: .3, white: 0 });
  const chars = [...CHORUS], k = ease(G.u / 2);
  for (const [rad, sp, size, al] of [[470, .25, 44, 1], [330, -.35, 34, .8]]) for (let i = 0; i < 40; i++) { const a = G.t * sp + i * TAU / 40, x = 960 + Math.cos(a) * rad * 1.6, y = 540 + Math.sin(a) * rad * .45; tch(c, chars[i % chars.length], x, y, size, { a: al * k * (.4 + .6 * (Math.sin(a) * .5 + .5)), rot: a * .15, col: 'rgb(214,222,236)' }); }
  for (let i = 0; i < 9; i++) { const q = R(2000 + i); thread(c, 200 + q() * 1500, 0, 960 + (q() - .5) * 300, 600, { sag: 40, sway: 20, a: .3 * k, ph: i, seed: 2010 + i }); }
  fog(c, .25, 650, H, 14, 1); vignette(c, .8);
};

SCENES.threadsBind = (c, P) => {
  c.drawImage(staticBG('bindbg', cc => { cc.filter = 'blur(8px)'; nave(cc, { phase: .5, n: 6, dark: 1.8, warm: .4 }); }), 0, 0); c.fillStyle = 'rgba(14,8,14,.4)'; c.fillRect(0, 0, W, H);
  const gy = 880; figKneel(c, 960, gy, 900, { wind: .1 });
  const k = ease(G.u / 2.5);
  for (let i = 0; i < 16; i++) { const q = R(2100 + i), a0 = q() * TAU, rad = 150 + q() * 330, pts = curvePts(t => { const a = a0 + t * (2.5 + q()) + G.t * .5; return [960 + Math.cos(a) * rad * (.5 + t * .6) * 1.5, 560 + Math.sin(a) * rad * (.5 + t * .6) * .6 + (t - .5) * 200]; }, 40); const n = Math.floor(pts.length * k); if (n > 2) { pline(c, pts.slice(0, n), { w: 1.6, a: .8, col: '150,40,52', seed: 2110 + i, j: .5, passes: 1 }); const d = ((G.t * .5 + q()) % 1) * (n - 1), p = pts[Math.floor(d)]; c.beginPath(); c.arc(p[0], p[1], 4, 0, TAU); c.fillStyle = 'rgba(200,90,96,.9)'; c.fill(); } }
  fog(c, .2, 650, H, 14, 1); vignette(c, .85);
};

SCENES.fragment = (c, P) => {
  c.drawImage(staticBG('fragbg', cc => { cc.filter = 'blur(8px)'; nave(cc, { phase: .3, n: 6, dark: 1.6 }); }), 0, 0); c.fillStyle = 'rgba(10,12,22,.4)'; c.fillRect(0, 0, W, H); glow(c, 960, 500, 600, '210,222,240', .35);
  const [fl, fc] = layer('fig', 700, 900); figFront(layerCtxShift(fc, 350 - 960, 880 - 960), 960, 960, 640, { white: 0 }); fc.setTransform(1, 0, 0, 1, 0, 0);
  const d = kf(G.u, [[0, 0], [2, .02], [5.2, .85], [G.dur, 1.2]]), ox = 610, oy = 80, amp = 30 * ease(G.u / 3);
  if (d < .05) warpDraw(c, fl, ox, oy, amp, .03, 1); else { c.save(); c.globalAlpha = 1 - clamp((d - .6) / .5); shards(c, fl, ox, oy, d, { cols: 10, rows: 14, cx: 350, cy: 260, seed: 31 }); c.restore(); }
  feathers(c, 960, 500, clamp(d), { n: 50, spread: 300, spreadY: 520, wx: .3, wy: -1, seed: 41, whiteP: .5 });
  c.save(); c.globalAlpha = .12 + .1 * Math.sin(G.t * 9); warpDraw(c, fl, ox + 12, oy, amp * 2, .05, 3); c.restore();
  fog(c, .22, 650, H, 14, 1); vignette(c, .85);
};

SCENES.pierce = (c, P) => {
  c.drawImage(staticBG('piercebg', cc => { cc.filter = 'blur(8px)'; nave(cc, { phase: .4, n: 6, dark: 1.8 }); }), 0, 0); c.fillStyle = 'rgba(10,12,20,.45)'; c.fillRect(0, 0, W, H);
  const k = ease(G.u / (G.dur * .6)), ty = lerp(-100, 540, k);
  if (P.kind === 'paper') {
    c.save(); c.translate(960, 540); c.rotate(-.04); c.fillStyle = 'rgb(224,220,210)'; c.fillRect(-340, -400, 680, 800); hatch(c, cc => cc.rect(-340, -400, 680, 800), { angle: -1.2, gap: 14, a: .08, col: '60,50,40', seed: 2200, bbox: [-340, -400, 340, 400] });
    pline(c, [[-340, -400], [340, -400], [340, 400], [-340, 400], [-340, -400]], { w: 2, a: .8, col: '40,36,30', seed: 2201, j: 1.5 });
    for (let i = 0; i < 9; i++) { const q = R(2210 + i), pts = []; for (let x = -280; x < 280 - (i % 3) * 90; x += 16) pts.push([x, -300 + i * 56 + Math.sin(x * .09 + i) * 5 * q()]); pline(c, pts, { w: 1.6, a: .55, col: '40,40,56', seed: 2220 + i, passes: 1, j: .8 }); }
    pline(c, curvePts(t => [-220 + t * 300, 320 + Math.sin(t * 9) * 14 - t * 20], 30), { w: 2.4, a: .85, col: '150,40,52', seed: 2230, passes: 1, j: .5 }); c.restore();
    thread(c, 940, -60, 940, ty - 400, { sag: 0, sway: 6, a: .7, col: '150,40,52', seed: 2240 }); needle(c, 940, ty - 400, 940, ty, { w: 4, seed: 2241 });
    if (k > .95) for (let i = 0; i < 10; i++) { const a = i * .63; pline(c, [[940, 560], [940 + Math.cos(a) * 90, 560 + Math.sin(a) * 90]], { w: 1.4, a: .8, col: '40,30,30', seed: 2250 + i, passes: 1, j: .4 }); }
  } else {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(90,104,130)'); g.addColorStop(1, 'rgb(40,50,70)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const q = R(2300 + i), x0 = q() * W; pline(c, cubic([x0, -20], [x0 + 100 * (q() - .5), 300], [x0 - 120 * (q() - .5), 700], [x0 + 200 * (q() - .5), H + 20], 30), { w: 3 + q() * 4, a: .35, col: '14,18,28', seed: 2310 + i, j: 2, passes: 1 }); }
    hatch(c, cc => cc.rect(0, 0, W, H), { angle: -1.1, gap: 7, a: .16, col: '10,14,24', seed: 2320 });
    const hx = 900, hy = 520; for (let i = 0; i < 9; i++) pline(c, quad([hx, hy], [hx + 60 * Math.cos(i * .7) * k, hy + 60 * Math.sin(i * .7) * k], [hx + 150 * Math.cos(i * .7) * k, hy + 150 * Math.sin(i * .7) * k]), { w: 1.4, a: .8 * k, col: '236,240,248', seed: 2330 + i, passes: 1, j: .5 });
    thread(c, hx, -60, hx, ty - 400, { sag: 0, a: .8, col: '170,60,70', seed: 2340 }); needle(c, hx, ty - 400, hx, ty, { w: 4.4, seed: 2341 });
    const hp = [[hx, hy + 60]]; for (let i = 0; i < 20; i++) hp.push([hx + Math.sin(i * .6) * 16 * k, hy + 60 + i * 12 * k]); pline(c, hp, { w: 2, a: .8 * k, col: '170,60,70', seed: 2342, passes: 1 });
  }
  fog(c, .2, 650, H, 14, 1); vignette(c, .85);
};

SCENES.coupleDawn = (c, P) => {
  const dw = kf(G.t, [[165, 0], [168, 1], [170, 1]]), L = nave(c, { phase: .5, n: 7, warm: .25 * (1 - dw) });
  whiteWash(c, .18 + .5 * dw); fog(c, .4 + .3 * dw, L.hz - 260, L.hz + 140, 9, 0);
  const gy = L.hz + 235, sep = 55 + 150 * ease((G.t - 166.2) / 3.4), dd = ease((G.t - 166.2) / 3.4) * .95;
  reflect(c, gy, () => { figBack(c, 960 - sep, gy, 420, { white: 0 }); figBack(c, 960 + sep, gy, 390, { white: 1, hairlen: .35 }); }, .22);
  figBack(c, 960 - sep, gy, 420, { white: 0, wind: .2 });
  const [fl, fc] = layer('fig', 700, 800); figBack(layerCtxShift(fc, 350 - (960 + sep), 760 - gy), 960 + sep, gy, 390, { white: 1, hairlen: .35, wind: .2 }); fc.setTransform(1, 0, 0, 1, 0, 0);
  dissolveDraw(c, fl, 960 + sep - 350, gy - 760, dd, { wx: 1, wy: -.6, dist: 520, ts: 10, seed: 12 }); feathers(c, 960 + sep, gy - 250, dd, { n: 40, spread: 160, spreadY: 300, wx: 1, wy: -.6, seed: 13, whiteP: .8 });
  if (G.t < 166.4) pline(c, [[960 - sep + 40, gy - 160], [960 + sep - 40, gy - 150]], { w: 2, a: .7, seed: 2400, passes: 1 });
  const ra = 1 - dd; for (const sg of [-1, 1]) { const cx = 960 + sg * 52 * (1 + dd), cy = 220 + dd * 80 * sg; pline(c, curvePts(t => [cx + Math.cos(t * TAU) * 66, cy + Math.sin(t * TAU) * 66], 40), { w: 6, a: ra, col: '244,226,184', seed: 2410 + sg, passes: 2, j: .8 }); }
  glow(c, 960, 230, 300, '250,236,200', .5 * ra); fog(c, .22, L.hz + 20, H, 18, 1); vignette(c, .6 - .3 * dw);
};

SCENES.needleMacro = (c, P) => {
  c.drawImage(staticBG('macrobg', cc => { cc.filter = 'blur(12px)'; nave(cc, { phase: .4, n: 6, dark: 1.8 }); }), 0, 0); c.fillStyle = 'rgba(8,10,18,.4)'; c.fillRect(0, 0, W, H);
  const sd = P.seed || 0, r = R(sd + 3), ang = (r() - .5) * .7 + Math.sin(G.t) * .05, k = ease(G.u / Math.max(G.dur, 1)), dir = sd % 2 ? -1 : 1, cx = 960 + (k - .5) * 360 * dir, cy = 520, ca = Math.cos(ang), sa = Math.sin(ang), L = 1900;
  for (let i = 0; i < 20; i++) { const q = R(2500 + i + sd * 7); needle(c, q() * W, ((q() * 1200 + G.t * 80 * (.3 + q())) % 1300) - 100, q() * W + 4, ((q() * 1200 + G.t * 80 * (.3 + q())) % 1300) + 60, { w: 2, a: .22, seed: 2510 + i }); }
  const x0 = cx - ca * L / 2 * dir, y0 = cy - sa * L / 2 * dir, x1 = cx + ca * L / 2 * dir, y1 = cy + sa * L / 2 * dir;
  needle(c, x0, y0, x1, y1, { w: 18, seed: 2520, col: P.col || 'rgb(214,222,234)' });
  const ex = x0 + (x1 - x0) * .07, ey = y0 + (y1 - y0) * .07;
  pline(c, curvePts(t => [ex - t * 900 * dir + Math.sin(t * 6 + G.t * 2) * 30 * t, ey + Math.sin(t * 4 + G.t) * 90 * t + t * 160], 40), { w: 4, a: .9, col: '150,40,52', seed: 2530, j: .6, passes: 2 });
  fog(c, .22, 500, H, 14, 1); vignette(c, .85);
};

SCENES.orbit = (c, P) => {
  c.drawImage(staticBG('orbitbg', cc => { cc.filter = 'blur(8px)'; nave(cc, { phase: .6, n: 6, dark: 1.8, warm: .3 }); }), 0, 0); c.fillStyle = 'rgba(14,8,14,.4)'; c.fillRect(0, 0, W, H); fog(c, .3, 300, 800, 10, 0);
  const rings = [[600, 120, .7, 760], [450, 90, -1, 560], [300, 60, 1.3, 380]], draw = back => { for (const [rx, ry, sp, yc] of rings) for (let i = 0; i < 28; i++) { const a = G.t * sp + i * TAU / 28, isBack = Math.sin(a) < 0; if (isBack !== back) continue; const x = 960 + rx * Math.cos(a), y = yc + ry * Math.sin(a), tx = -Math.sin(a) * Math.sign(sp), ty = Math.cos(a) * Math.sign(sp) * ry / rx; const l = 70 * (.5 + .5 * (Math.sin(a) * .5 + .5)); needle(c, x - tx * l, y - ty * l, x + tx * l, y + ty * l, { w: 2.6, seed: 2600 + i, a: .5 + .5 * (Math.sin(a) * .5 + .5) }); } };
  draw(true); figBack(c, 960, 980, P.hs || 600, { wind: .2, white: 0 }); draw(false);
  if (P.rings) for (const [rx, ry, , yc] of rings) pline(c, curvePts(t => [960 + rx * Math.cos(t * TAU), yc + ry * Math.sin(t * TAU)], 50), { w: 1.2, a: .3, col: '200,210,226', seed: 2650, passes: 1, j: .6 });
  fog(c, .22, 700, H, 14, 1); vignette(c, .85);
};

SCENES.wind = (c, P) => {
  const L = nave(c, { phase: .7, n: 6, dark: -.5 }); whiteWash(c, .4); fog(c, .5, 100, 800, 40, 0); fog(c, .4, 300, 900, 60, 1);
  const gy = L.hz + 300, white = WA();
  reflect(c, gy, () => figBack(c, 760, gy, 620, { wind: 1.4, white }), .2); figBack(c, 760, gy, 620, { wind: 1.4, white, hairlen: .35 });
  for (let i = 0; i < 60; i++) { const q = R(2700 + i), x = ((q() * W * 1.4 + G.t * (300 + 500 * q())) % (W + 200)) - 100, y = 150 + q() * 700 + Math.sin(G.t * 2 + i) * 30; if (i % 3 === 0) butterfly(c, x, y, 14 + 18 * q(), { white: true, speed: 9, ph: i, ang: .3, a: .9 }); else lens(c, x, y, 30 + 40 * q(), 5, 0, 'rgba(236,240,246,.8)', .6); }
  for (const sg of [-1, 1]) { const dd = ease((G.t - 293.5) / 6), cx = 1250 + sg * 52 * (1 + dd), cy = 300; pline(c, curvePts(t => [cx + Math.cos(t * TAU) * 62, cy + Math.sin(t * TAU) * 62], 40), { w: 5, a: 1 - dd, col: '120,110,90', seed: 2750 + sg, passes: 2, j: 1 }); }
  vignette(c, .5);
};

SCENES.needleSwarm = (c, P) => {
  const L = nave(c, { phase: .3, n: 6, dark: -.5 }); whiteWash(c, .5); fog(c, .5, 100, 800, 12, 0);
  const gy = L.hz + 215; lotus(c, 600, L.hz + 150, 56, 1, { white: 1 }); lotus(c, 1350, L.hz + 170, 66, 1, { white: 1 });
  figBack(c, 960, gy, 420, { wind: .4, white: 1 });
  for (let i = 0; i < 40; i++) { const q = R(2800 + i), ph = (G.u * (.12 + .1 * q()) + q()) % 1, x = 200 + q() * 1520, y = -40 + ph * 1100; if (y < 540) { thread(c, x, -30, x, y - 60, { sag: 0, a: .35, seed: 2810 + i }); needle(c, x, y - 60, x + 3, y + 30, { w: 2.2, seed: 2850 + i, a: .8 }); } else { const k = ease((y - 540) / 140); butterfly(c, x + 30 * Math.sin(G.t * 2 + i), 540 - (y - 540) * 1.1, 10 + 24 * q() * k, { white: true, speed: 9, ph: i, a: k * (1 - ph * .3) }); } }
  fog(c, .2, 650, H, 14, 1); vignette(c, .45);
};

SCENES.finalLight = (c, P) => {
  const L = nave(c, { phase: .5, n: 6, dark: -1 }); whiteWash(c, .62 + .3 * ease((G.t - 329) / 8)); fog(c, .6, 100, 800, 8, 0); glow(c, 960, 480, 900, '255,255,255', .8);
  const gy = L.hz + 215, d = kf(G.t, [[329.2, 0], [330, .06], [336.5, 1.1]]);
  lotus(c, 600, L.hz + 150, 56, 1, { white: 1 }); lotus(c, 1350, L.hz + 170, 66, 1, { white: 1 });
  const [fl, fc] = layer('fig', 800, 900); figBack(layerCtxShift(fc, 400 - 960, 840 - gy), 960, gy, 440, { wind: .3, white: 1 }); fc.setTransform(1, 0, 0, 1, 0, 0);
  dissolveDraw(c, fl, 560, gy - 840, clamp(d), { wx: .3, wy: -1, dist: 700, ts: 10, seed: 15 }); feathers(c, 960, gy - 300, clamp(d), { n: 70, spread: 200, spreadY: 380, wx: .3, wy: -1, seed: 21, whiteP: 1 });
  for (let i = 0; i < 18; i++) { const q = R(2900 + i), k = clamp((d - .1) * 1.2), a = Math.sin(clamp(k) * Math.PI) * .9; butterfly(c, 960 + (q() - .5) * 600 + Math.sin(G.t + i) * 30, gy - 300 - k * 700 * (.4 + q()), 18 + 22 * q(), { white: true, speed: 8, ph: i, a }); }
  vignette(c, .3 * (1 - clamp(d)));
};
