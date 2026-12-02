// ===== 場景：每個場景只依賴 G（時間狀態）→ 任意影格皆可確定性重現 =====
function reflect(c, gy, fn, a = .28) {            // 水面倒影
  c.save(); c.beginPath(); c.rect(0, gy, W, H - gy); c.clip(); c.translate(0, 2 * gy); c.scale(1, -1); c.globalAlpha = a; fn(); c.restore();
}
function treeRec(c, x, y, ang, len, dep, r, w) {
  if (dep === 0 || len < 8) return; const x2 = x + len * Math.sin(ang), y2 = y - len * Math.cos(ang);
  pline(c, [[x, y], [x2, y2]], { w, a: .95, col: '8,10,14', seed: 500 + dep, j: 1.2, passes: 1 });
  for (let i = 0; i < 2; i++) treeRec(c, x2, y2, ang + (r() - .5) * 1.3, len * (.66 + r() * .16), dep - 1, r, Math.max(1, w * .7));
}

const SCENES = {};
SCENES.naveWide = (c, P) => {
  const ph = (G.u * .09) % 1, L = nave(c, { phase: ph, n: 7 }), gy = L.hz + 200, h = 430;
  fog(c, .32, L.hz - 260, L.hz + 140, 9, 0);
  const sx = 960 + kf(G.u, [[0, 0], [14, -60]]);
  reflect(c, gy, () => figBack(c, sx, gy, h, { wind: .25, white: P.white || 0 }), .22);
  for (let i = 0; i < 5; i++) ripple(c, sx + (i - 2) * 38, gy + 8 + i % 2 * 5, 40 + ((G.t * 14 + i * 26) % 130), .35 * (1 - ((G.t * 14 + i * 26) % 130) / 130), .28);
  lotus(c, 560, L.hz + 235, 52, .75, { white: .6 }); lotus(c, 1390, L.hz + 262, 62, 1, { white: .7 }); lotus(c, 1630, L.hz + 205, 36, .5, { white: .5 });
  figBack(c, sx, gy, h, { wind: .25, white: P.white || 0 });
  const bx = sx + 300 + Math.sin(G.t * .8) * 60, by = gy - 330 + Math.sin(G.t * 1.2) * 40;
  butterfly(c, bx, by, 46, { speed: 8, ang: .15, seed: 1 });
  fog(c, .22, L.hz + 20, H, 18, 1);
  vignette(c, .75);
};

SCENES.kneelDissolve = (c, P) => {
  c.drawImage(staticBG('kneelbg', cc => { cc.filter = 'blur(9px)'; nave(cc, { phase: .35, n: 6, dark: .6 }); }), 0, 0);
  c.fillStyle = 'rgba(12,16,26,.34)'; c.fillRect(0, 0, W, H);
  glow(c, 760, 470, 520, '236,242,250', .55);
  fog(c, .28, 300, 800, 12, 2);
  const d = P.d ?? (P.calm ? kf(G.u, [[0, 0], [G.dur, .12]]) : kf(G.u, [[0, 0], [.8, .03], [1.6, .3], [G.dur, .85]])), cx = 780, gy = 840;
  const [fl, fc] = layer('fig', 1300, 900);
  figKneel(layerCtxShift(fc, 650 - cx, 900 - 60 - gy), cx, gy, 1150, { wind: .6, white: P.white ?? WA() });
  fc.setTransform(1, 0, 0, 1, 0, 0);
  const ox = cx - 650, oy = gy - 840;
  // 緞帶（絲線）
  const rp = curvePts(u => [cx + 40 - u * 760 + Math.sin(u * 7 + G.t) * 50, gy - 230 + Math.sin(u * 5 + G.t * 1.3) * 70 - u * 40], 40);
  ribbon(c, rp, 26, 'rgba(120,134,158,.5)', .8);
  ribbon(c, curvePts(u => [cx + 80 + u * 900, gy - 250 + Math.sin(u * 6 + G.t * 1.1) * 60 + u * 80], 40), 20, 'rgba(120,134,158,.45)', .8);
  dissolveDraw(c, fl, ox, oy, d, { wx: 1, wy: -.3, dist: 640, ts: 10, seed: 9 });
  feathers(c, cx + 80, gy - 330, d, { n: 80, spread: 320, spreadY: 380, wx: 1, wy: -.28, seed: 17 });
  fog(c, .2, 500, H, 20, 0);
  vignette(c, .8);
};
function layerCtxShift(fc, dx, dy) { fc.setTransform(1, 0, 0, 1, dx + 0, dy + 0); return fc; }

SCENES.chorusNeedles = (c, P) => {
  if (P.v === 1) return SCENES.needleMacro(c, { seed: P.seed || 1 }); if (P.v === 2) return SCENES.orbit(c, { rings: true }); if (P.v === 3) return SCENES.lookUp(c, { needles: true, rot: .1, moon: true }); if (P.v === 4) return SCENES.pierce(c, { kind: 'dress' }); if (P.v === 5) return SCENES.profileFace(c, { bf: 6, open: 1 });
  nave(c, { phase: (G.u * .05) % 1, n: 7, dark: 1.8 });
  c.fillStyle = 'rgba(8,10,18,.38)'; c.fillRect(0, 0, W, H);
  fog(c, .25, 200, 700, 10, 0);
  const r = R(33), pk = G.p;
  for (let i = 0; i < 46; i++) {                    // 自穹頂垂下的銀針
    const x = 140 + r() * 1640, len = 150 + r() * 330, top = -20, drop = (r() * .35 + ease(G.u / 1.2 + r() * .3) * .65), by = top + 120 + (600 - 120) * drop * (.5 + r() * .5), sway = Math.sin(G.t * 1.1 + i) * 8 + pk * 5 * (r() - .5);
    const tipy = by + len * .5;
    thread(c, x, -30, x + sway, by - len * .5, { sag: 0, sway: 5, a: .55, ph: i, seed: 600 + i });
    needle(c, x + sway, by - len * .5, x + sway * 1.3, tipy, { w: 2.2 + r() * 2, seed: 700 + i, a: .6 + r() * .4 });
  }
  const gy = 900; reflect(c, gy, () => figKneel(c, 960, gy - 20, 640, { wind: .2 }), .2);
  figKneel(c, 960, gy - 20, 640, { wind: .2 });
  for (let i = 0; i < 6; i++) ripple(c, 960 + (i - 3) * 80, gy + 10, 30 + ((G.t * 20 + i * 40) % 110), .3, .25);
  fog(c, .22, 650, H, 16, 1);
  vignette(c, .85);
};

SCENES.mirrorRoom = (c, P) => {
  nave(c, { phase: .5, n: 6, dark: 1.8 }); c.fillStyle = 'rgba(8,10,18,.5)'; c.fillRect(0, 0, W, H);
  const mx = 1080, by = 900, hw = 300, spring = 470, apex = 320;
  const outer = cc => { archPath(cc, mx, by, hw + 44, spring + 10, apex + 30, by + 30); }, inner = cc => archPath(cc, mx, by, hw, spring, apex, by + 30);
  c.beginPath(); outer(c); c.fillStyle = 'rgb(20,24,34)'; c.fill(); hatch(c, outer, { angle: -.9, gap: 7, a: .25, col: '150,160,180', seed: 800, bbox: [mx - 360, 40, mx + 360, by] });
  pline(c, archPts(mx, by, hw + 44, spring + 10, apex + 30, by + 30), { w: 3, a: .9, col: '8,10,16', seed: 801, j: 1.8 });
  c.save(); c.beginPath(); inner(c); c.clip();
  const g = c.createLinearGradient(0, 40, 0, by); g.addColorStop(0, 'rgb(170,184,204)'); g.addColorStop(1, 'rgb(92,106,128)'); c.fillStyle = g; c.fillRect(mx - 340, 0, 680, H);
  glow(c, mx, 420, 380, '240,245,252', .6); fog(c, .3, 100, 800, 8, 2);
  const rch = kf(G.u, [[0, 0], [G.dur * .6, 1]]);
  figFront(c, mx, by - 20, 650, { white: 1, reach: rch });
  butterfly(c, mx + 140, 300 + Math.sin(G.t) * 20, 44, { white: true, speed: 7, seed: 2 });
  // 裂痕
  const cr = P.red ? ease((G.t - 244.8) / 1.8) : ease(G.u / (G.dur * .8)), r = R(90), ox = mx - 20, oy = 520;
  for (let i = 0; i < 13; i++) { const a = r() * TAU, len = (120 + r() * 360) * cr, pts = [[ox, oy]]; for (let k = 1; k <= 6; k++) pts.push([ox + Math.cos(a + (r() - .5) * .35) * len * k / 6, oy + Math.sin(a + (r() - .5) * .35) * len * k / 6]); pline(c, pts, { w: 1.4, a: .9, col: '250,252,255', seed: 810 + i, j: .8, passes: 1 }); pline(c, pts.map(p => [p[0] + 1.5, p[1] + 1.5]), { w: 1, a: .6, col: '20,24,34', seed: 830 + i, j: .8, passes: 1 }); }
  c.restore();
  pline(c, archPts(mx, by, hw, spring, apex, by + 30), { w: 2.4, a: .9, col: '8,10,16', seed: 840, j: 1.4 });
  const fx = 470; figBack(c, fx, 990, 780, { wind: .3, white: P.red ? kf(G.t, [[246, 0], [252.6, .5]]) : 0 });
  if (P.red) { const tip = kf(G.t, [[237.5, -80], [244.8, 500]]); thread(c, 1080, -60, 1080, tip - 420, { sag: 0, sway: 3, a: .9, col: '170,60,70', seed: 2900 }); needle(c, 1080, tip - 420, 1080, tip, { w: 5, seed: 2901, col: 'rgb(190,70,80)' }); }
  for (let i = 0; i < 4; i++) { const x = 1550 + i * 70, y0 = 160 + i * 40; thread(c, x, -20, x + 8, y0, { sag: 0, a: .5, seed: 850 + i }); needle(c, x + 8, y0, x + 12, y0 + 240, { w: 2.4, seed: 860 + i, a: .75 }); }
  fog(c, .2, 700, H, 14, 0); vignette(c, .85);
};

SCENES.bloodMoon = (c, P) => {
  const bl = P.blood ?? kf(G.t, [[0, 0], [190.0, 0], [190.8, 1], [252, 1]]);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc([40, 46, 62], [46, 38, 50], bl)); g.addColorStop(.55, mixc([110, 122, 142], [112, 86, 96], bl)); g.addColorStop(1, 'rgb(28,24,32)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  fog(c, .5, 120, 700, 9, 0); fog(c, .3, 300, 900, 15, 1);
  moon(c, 1010, 360 + Math.sin(G.t * .3) * 4, 285, { blood: bl });
  fog(c, .28, 160, 640, 12, 2);
  const r = R(61); for (let i = 0; i < 3; i++) treeRec(c, 300 + i * 600 + 50, 930, (r() - .5) * .2, 170 + r() * 60, 7, r, 8);
  if (G.t >= 186.6) for (let i = 0; i < 44; i++) { const q = R(3000 + i), t0 = 186.8 + q() * 3, g2 = ease((G.t - t0) / 1.4); if (g2 > 0) flowerSky(c, 80 + q() * 1760, 80 + q() * 520, 18 + 34 * q(), g2 * (.85 + .15 * Math.sin(G.t * 2 + i)), i % 3 ? 'rgba(236,230,236,.92)' : 'rgba(210,190,200,.9)'); }
  if (G.t >= 190.2) {
    branch(c, cubic([1920, 560], [1600, 600], [1250, 520], [760, 640], 30), 20);
    branch(c, cubic([1380, 560], [1330, 480], [1380, 420], [1330, 360], 14), 9); branch(c, cubic([1000, 600], [960, 540], [900, 520], [850, 470], 14), 8);
    crow(c, 1380, 553, 230, { seed: 1, ph: 0 }); crow(c, 1030, 612, 170, { flip: true, seed: 2, ph: 1 }); crow(c, 1640, 585, 130, { seed: 3, ph: 2 });
    const fl = (G.t * .25) % 1, bx = 340 + fl * 1100, by = 210 + Math.sin(fl * 9) * 40;
    c.save(); c.translate(bx, by); c.beginPath(); c.moveTo(-32, 0); c.quadraticCurveTo(-14, -18 * Math.sin(G.t * 9), 0, 0); c.quadraticCurveTo(14, -18 * Math.sin(G.t * 9), 32, 0); c.strokeStyle = 'rgb(10,12,16)'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  const hg = [[0, H], [0, 900], ...curvePts(u => [u * W, 920 + Math.sin(u * 7) * 22 + Math.sin(u * 19) * 8], 60), [W, H]];
  fillPoly(c, hg, 'rgb(14,15,20)'); pline(c, hg.slice(2, -1), { w: 2, a: .8, seed: 880, j: 1.4 });
  if (G.t >= 195.3 && G.t < 219) {                  // 影子們自地面甦醒，圍著火焰
    const fa = kf(G.t, [[195.3, 0], [199, 1], [214, 1], [219, 0]]);
    for (let i = 0; i < 14; i++) { const q = R(3100 + i), a = i * TAU / 14 + .2, x = 960 + Math.cos(a) * 620, gy = 960 + Math.sin(a) * 44, up = ease((G.t - 195.4 - q() * 5) / 1.5), bob = G.t > 204 ? G.p * 5 : 0; if (up > .02) { c.save(); c.globalAlpha = .9 * fa; figBack(c, x, gy + (1 - up) * 90 - bob, 150 + 90 * Math.sin(a) * .5 + 40, { wind: .1, white: 0, ph: i, rimA: 0 }); c.restore(); } }
    flame(c, 960, 960, 260, fa); glow(c, 960, 840, 380, '230,180,130', .35 * fa);
  }
  const wx = P.walk === false ? 420 : kf(G.t, [[176.5, 200], [190.2, 760], [195.3, 760], [196, 420]]);
  figBack(c, wx, 990, 290, { wind: .6, white: .12 });
  const rr = R(70); for (let i = 0; i < 46; i++) { const sx = rr() * W, sp = 40 + rr() * 60, x = (sx - G.t * sp * .6 + W * 4) % W, y = (rr() * H + G.t * sp) % H; lens(c, x, y, 14 + rr() * 22, 3 + rr() * 4, 1 + Math.sin(G.t + i) * .6, i % 4 ? `rgba(${INK},.8)` : 'rgba(210,214,222,.8)', .3 + rr() * .6); }
  fog(c, .25, 760, H, 16, 0); vignette(c, .8);
};

SCENES.lotusFinale = (c, P) => {
  const L = nave(c, { phase: (G.u * .06) % 1, n: 6, dark: -1 });
  c.fillStyle = 'rgba(232,238,246,.58)'; c.fillRect(0, 0, W, H);
  fog(c, .7, 100, 640, 8, 0); fog(c, .55, 400, 900, 13, 1);
  glow(c, 960, 380, 700, '255,255,255', .8);
  const gy = L.hz + 215, d = ease((G.u - 2) / (G.dur - 4)) * .55 + .0;
  const open = clamp(.55 + G.u * .05);
  lotus(c, 430, L.hz + 120, 46, open, { white: 1 }); lotus(c, 1500, L.hz + 130, 54, open, { white: 1 }); lotus(c, 640, L.hz + 215, 66, open, { white: 1 }); lotus(c, 1290, L.hz + 225, 74, open, { white: .9 }); lotus(c, 1760, L.hz + 240, 60, open, { white: 1 });
  for (let i = 0; i < 7; i++) ripple(c, 960 + (i - 3) * 90, gy + 6, 40 + ((G.t * 16 + i * 30) % 160), .55 * (1 - ((G.t * 16 + i * 30) % 160) / 160), .25);
  const [fl, fc] = layer('fig', 800, 900); figBack(layerCtxShift(fc, 400 - 960, 840 - gy), 960, gy, 420, { wind: .4, white: 1 }); fc.setTransform(1, 0, 0, 1, 0, 0);
  reflect(c, gy, () => figBack(c, 960, gy, 420, { wind: .4, white: 1 }), .22);
  dissolveDraw(c, fl, 560, gy - 840, d, { wx: .5, wy: -1, dist: 460, ts: 12, seed: 14 });
  feathers(c, 960, gy - 300, d, { n: 60, spread: 160, spreadY: 300, wx: .5, wy: -1, seed: 19, whiteP: 1 });
  const rb = R(25);
  for (let i = 0; i < 26; i++) { const ph = (G.t * (.04 + rb() * .05) + rb()) % 1, x = 300 + rb() * 1320 + Math.sin(G.t * .8 + i) * 50, y = 900 - ph * 1000; butterfly(c, x, y, 16 + rb() * 22, { white: true, speed: 7 + rb() * 4, ph: i, ang: Math.sin(G.t + i) * .3, a: clamp(Math.sin(ph * Math.PI) * 1.4), seed: i }); }
  for (let i = 0; i < 9; i++) { const q = R(40 + i), x = 200 + q() * 1500, y = L.hz + 40 + q() * 420, rr = 18 + q() * 40; pline(c, curvePts(a => [x + Math.cos(a * TAU) * rr, y + Math.sin(a * TAU) * rr * .7], 30), { w: 1.2, a: .5, col: '110,126,150', seed: 900 + i, j: .6, passes: 1 }); }
  vignette(c, .35);
};
