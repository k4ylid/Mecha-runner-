// Ember Noir: top-down. Player runs up the screen through a dark manor hall.
const EMBER = {
  wallL: 44, wallR: 346,
  player: { x: 196, y: 694 }, candle: { x: 211, y: 652 },
  sconces: [{ x: 52, y: 738, side: 'L', lit: true }, { x: 338, y: 606, side: 'R', lit: true }, { x: 52, y: 430, side: 'L', lit: false }, { x: 338, y: 196, side: 'R', lit: false }],
  table: [204, 150, 92, 150], // x,y,w,h
  chairs: [[180, 170, 0], [180, 232, 0], [300, 170, Math.PI], [300, 232, Math.PI], [250, 312, -Math.PI / 2]],
  toppled: [112, 300, 0.9], trunk: [262, 724, 64, 40], shelf: [44, 500, 22, 120],
  rug: [92, 452, 206, 168],
};

function renderEmber(opts = {}) {
  const E = EMBER, out = makeCanvas(), g = ctxOf(out);
  // ---- floor ----
  const plankW = (E.wallR - E.wallL) / 10;
  srand(42); const segs = []; for (let p = 0; p < 10; p++) { const arr = []; let y = -rnd() * 240; while (y < LH) { arr.push(y); y += 170 + rnd() * 160; } segs.push(arr); }
  paint(out, E.wallL, 0, E.wallR - E.wallL, LH, (x, y) => {
    const lx = x - E.wallL, p = Math.min(9, Math.floor(lx / plankW)), u = lx - p * plankW;
    let si = 0; const sp = segs[p]; while (si < sp.length - 1 && y > sp[si + 1]) si++;
    const seed = p * 7 + si * 3.1, tone = 0.86 + hash2(p, si) * 0.28;
    let c = woodColor(x, y, seed, [122, 80, 46], [66, 40, 22], [160, 112, 68]);
    c = mul3(c, tone);
    const edge = Math.min(u, plankW - u), jd = Math.abs(y - sp[si]), jd2 = si + 1 < sp.length ? Math.abs(y - sp[si + 1]) : 99;
    if (edge < 0.7 || Math.min(jd, jd2) < 0.6) return [24, 14, 8];
    c = mul3(c, 0.78 + 0.22 * smooth(0, 2.2, Math.min(edge, jd, jd2)));
    const wear = fbm(x * 0.012, y * 0.012, 3); c = mul3(c, 1 + wear * 0.12);
    const dust = smooth(40, 0, Math.min(x - E.wallL, E.wallR - x)); c = mix3(c, [96, 86, 78], dust * 0.35);
    return c;
  });
  // ---- walls (stone cap + inner face) ----
  const stone = (x, y, side) => {
    const bw = 26, bh = 18, row = Math.floor(y / bh), off = row % 2 ? bw / 2 : 0, col = Math.floor((x + off) / bw);
    const bx = (x + off) - col * bw, by = y - row * bh, h = hash2(col + side * 99, row);
    if (bx < 1.4 || by < 1.4) return [30, 28, 30];
    let v = 0.72 + h * 0.28 + fbm(x * 0.15, y * 0.15, 3) * 0.16;
    if (bx < 3.5 || by < 3.5) v *= 1.12; if (bx > bw - 3 || by > bh - 3) v *= 0.82;
    return [88 * v, 84 * v, 90 * v];
  };
  paint(out, 0, 0, 30, LH, (x, y) => stone(x, y, 0));
  paint(out, 360, 0, 30, LH, (x, y) => stone(x, y, 1));
  const face = (x, y, side, d) => { const b = stone(x * 0.6 + 400, y, side + 3); const k = 0.42 + 0.35 * d; return [b[0] * k, b[1] * k, b[2] * k * 1.04]; };
  paint(out, 30, 0, 14, LH, (x, y) => face(x, y, 0, (x - 30) / 14));
  paint(out, 346, 0, 14, LH, (x, y) => face(x, y, 1, (360 - x) / 14));
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(44, 0, 2, LH); g.fillRect(344, 0, 2, LH);
  g.fillStyle = 'rgba(255,240,220,.18)'; g.fillRect(29, 0, 1.2, LH); g.fillRect(359.8, 0, 1.2, LH);
  // window in left wall (moonlight source)
  g.fillStyle = '#0b1020'; g.fillRect(0, 82, 44, 96);
  const wg = g.createLinearGradient(0, 82, 44, 178); wg.addColorStop(0, '#3a5488'); wg.addColorStop(1, '#1a2748');
  g.fillStyle = wg; g.fillRect(6, 88, 34, 84);
  g.strokeStyle = '#151515'; g.lineWidth = 3; g.strokeRect(6, 88, 34, 84); g.beginPath(); g.moveTo(23, 88); g.lineTo(23, 172); g.moveTo(6, 130); g.lineTo(40, 130); g.stroke();
  // broken window right wall (draft source)
  g.fillStyle = '#0a0e18'; g.fillRect(346, 322, 44, 72);
  g.fillStyle = '#233457'; g.beginPath(); g.moveTo(352, 328); g.lineTo(384, 328); g.lineTo(384, 346); g.lineTo(372, 352); g.lineTo(362, 340); g.lineTo(352, 356); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(352, 388); g.lineTo(368, 372); g.lineTo(376, 382); g.lineTo(384, 366); g.lineTo(384, 388); g.closePath(); g.fill();
  g.strokeStyle = '#151515'; g.lineWidth = 3; g.strokeRect(352, 328, 32, 60);
  // ---- rug ----
  const [rx, ry, rw, rh] = E.rug;
  paint(out, rx - 2, ry - 10, rw + 4, rh + 20, (x, y) => {
    const u = x - rx, v = y - ry;
    if (v < 0 || v > rh) { if (u < 3 || u > rw - 3) return null; if (Math.floor(u * 1.5) % 2 === 0 && (v > -8 && v < rh + 8)) return mul3([200, 180, 140], 0.75 + hash2(Math.floor(u * 1.5), 1) * 0.2); return null; }
    if (u < 0 || u > rw) return null;
    const weave = 0.85 + 0.15 * Math.sin(x * 9) * Math.sin(y * 9) + fbm(x * 0.4, y * 0.4, 2) * 0.12;
    const b = Math.min(u, v, rw - u, rh - v);
    let c = [110, 22, 30];
    if (b < 6) c = [70, 14, 20]; else if (b < 12) c = [176, 128, 54]; else if (b < 15) c = [70, 14, 20];
    else if (b < 26) { const t = ((u + v) % 16 + 16) % 16 < 8; c = t ? [138, 30, 38] : [56, 16, 30]; if (Math.abs(((u - v) % 16 + 16) % 16 - 8) < 1.6) c = [176, 128, 54]; }
    else if (b < 29) c = [176, 128, 54];
    const cx = Math.abs(u - rw / 2), cy = Math.abs(v - rh / 2), dm = cx / 64 + cy / 52;
    if (dm < 1 && dm > 0.9) c = [190, 140, 60]; else if (dm < 0.9 && dm > 0.6) c = [36, 40, 74]; else if (dm < 0.6 && dm > 0.52) c = [190, 140, 60]; else if (dm < 0.52) c = [128, 26, 34];
    const fade = 0.9 + fbm(x * 0.05, y * 0.05) * 0.2;
    return mul3(c, weave * fade);
  });
  // ---- furniture ----
  const woodRect = (x, y, w, h, seed, horiz = false, k = 1) => paint(out, x, y, w, h, (px, py) => mul3(woodColor(px, py, seed, [104, 62, 34], [52, 30, 16], [140, 92, 54], horiz), k * (0.75 + 0.25 * smooth(0, 3, Math.min(px - x, py - y, x + w - px, y + h - py)))));
  const [tx, ty, tw, th] = E.table;
  woodRect(tx, ty, tw, th, 9);
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.strokeRect(tx + 0.75, ty + 0.75, tw - 1.5, th - 1.5);
  paint(out, tx + 30, ty + 6, 32, th - 12, (x, y) => { const v = 0.86 + 0.1 * Math.sin(x * 3) * 0.3 + fbm(x * 0.2, y * 0.05, 2) * 0.08; return [226 * v, 218 * v, 200 * v]; });
  for (const [px, py] of [[tx + 16, ty + 40], [tx + 76, ty + 40], [tx + 16, ty + 104], [tx + 76, ty + 104]]) {
    g.fillStyle = '#cfc6b4'; g.beginPath(); g.arc(px, py, 9, 0, TAU); g.fill(); g.strokeStyle = '#8f8676'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, 6, 0, TAU); g.stroke(); }
  g.fillStyle = '#8a6a2a'; g.beginPath(); g.arc(tx + 46, ty + 75, 10, 0, TAU); g.fill(); // candelabra base (unlit)
  for (const a of [0, 2.09, 4.19]) { g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(tx + 46 + Math.cos(a) * 9, ty + 75 + Math.sin(a) * 9, 3, 0, TAU); g.fill(); }
  const chair = (x, y, rot, seed) => { g.save(); g.translate(x, y); g.rotate(rot);
    const c = makeCanvas(), cg = ctxOf(c); // painted seat via temp canvas for rotation
    paint(c, 0, 0, 26, 26, (px, py) => mul3(woodColor(px, py, seed, [96, 56, 30], [48, 28, 14], [130, 84, 48]), 0.8 + 0.2 * smooth(0, 2.5, Math.min(px, py, 26 - px, 26 - py))));
    g.drawImage(c, 0, 0, 26 * S, 26 * S, -13, -13, 26, 26);
    g.fillStyle = '#3a2210'; g.fillRect(-15, -13, 5, 26); g.fillStyle = 'rgba(255,220,180,.15)'; g.fillRect(-15, -13, 5, 1);
    g.restore(); };
  E.chairs.forEach(([x, y, r], i) => chair(x, y, r, 20 + i));
  chair(E.toppled[0], E.toppled[1], E.toppled[2], 31);
  const [kx, ky, kw, kh] = E.trunk; woodRect(kx, ky, kw, kh, 44, true, 0.8);
  g.fillStyle = '#2b1a0d'; g.fillRect(kx, ky + 12, kw, 4); g.fillRect(kx, ky + kh - 16, kw, 4);
  g.fillStyle = '#9a7a3a'; g.fillRect(kx + kw / 2 - 4, ky + kh / 2 - 5, 8, 10);
  const [sx, sy, sw, sh] = E.shelf; woodRect(sx, sy, sw, sh, 55, false, 0.7);
  srand(9); for (let y = sy + 4; y < sy + sh - 6; y += 6 + rnd() * 3) { const cols = ['#6a1f22', '#2e4a3a', '#3a3a6a', '#7a5a2a', '#4a2a4a']; g.fillStyle = cols[(rnd() * 5) | 0]; g.fillRect(sx + 3, y, sw - 8 - rnd() * 4, 4.5); }
  // ---- sconces (wall mounted) ----
  const sconceArt = (s) => { const d = s.side === 'L' ? 1 : -1, wx = s.side === 'L' ? 44 : 346;
    g.fillStyle = '#2a2116'; g.fillRect(wx - (d > 0 ? 7 : 0), s.y - 12, 7, 24);
    g.strokeStyle = '#7a5e2c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(wx, s.y); g.quadraticCurveTo(wx + d * 4, s.y + 6, s.x, s.y); g.stroke();
    const bg = g.createRadialGradient(s.x - 2, s.y - 2, 1, s.x, s.y, 8); bg.addColorStop(0, '#e2b964'); bg.addColorStop(1, '#6b4f1e');
    g.fillStyle = bg; g.beginPath(); g.arc(s.x, s.y, 7.5, 0, TAU); g.fill();
    g.fillStyle = s.lit ? '#fff3d6' : '#d9ccb0'; g.beginPath(); g.arc(s.x, s.y, 4, 0, TAU); g.fill();
    if (!s.lit) { g.fillStyle = '#1a1410'; g.beginPath(); g.arc(s.x, s.y, 1.2, 0, TAU); g.fill(); } };
  E.sconces.forEach(sconceArt);
  // ---- wax drops (pickups) ----
  const drops = [[196, 588], [196, 556], [196, 524]];
  // ---- player (top-down hooded figure) ----
  const { x: px, y: py } = E.player;
  g.save(); g.translate(px, py);
  // cloak: broad shoulders, tapering behind; lit from the candle (upper right)
  const cl = g.createRadialGradient(10, -10, 2, 0, 4, 34); cl.addColorStop(0, '#6f9fb0'); cl.addColorStop(0.55, '#355a6b'); cl.addColorStop(1, '#1a2c37');
  g.fillStyle = cl; g.beginPath(); g.moveTo(-22, -6); g.bezierCurveTo(-22, -18, -10, -20, 0, -20); g.bezierCurveTo(10, -20, 22, -18, 22, -6);
  g.bezierCurveTo(22, 10, 12, 26, 0, 34); g.bezierCurveTo(-12, 26, -22, 10, -22, -6); g.fill();
  g.strokeStyle = 'rgba(10,20,26,.45)'; g.lineWidth = 1.1; for (const k of [-10, -3, 4, 11]) { g.beginPath(); g.moveTo(k * 0.7, 4); g.quadraticCurveTo(k * 1.05, 16, k * 0.45, 30); g.stroke(); }
  // left arm tucked, right arm forward to the chamberstick
  g.strokeStyle = '#2f5060'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, -12); g.quadraticCurveTo(17, -26, 15, -37); g.stroke();
  g.strokeStyle = 'rgba(150,200,215,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(15, -14); g.quadraticCurveTo(19.5, -26, 18, -36); g.stroke();
  // hood: rounded front, peak trailing behind
  const hd = g.createRadialGradient(4, -12, 1, 0, -4, 16); hd.addColorStop(0, '#8ab6c4'); hd.addColorStop(0.5, '#3c6474'); hd.addColorStop(1, '#1c303b');
  g.fillStyle = hd; g.beginPath(); g.moveTo(0, -17); g.bezierCurveTo(9, -17, 12, -9, 11, -2); g.bezierCurveTo(10, 6, 4, 10, 0, 16); g.bezierCurveTo(-4, 10, -10, 6, -11, -2); g.bezierCurveTo(-12, -9, -9, -17, 0, -17); g.fill();
  g.strokeStyle = 'rgba(10,20,26,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(1, 2, 0, 14); g.stroke();
  g.fillStyle = '#d7a982'; g.beginPath(); g.arc(15, -37, 3.6, 0, TAU); g.fill();
  g.restore();
  const { x: cx, y: cy } = E.candle;
  const db = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9); db.addColorStop(0, '#f0c870'); db.addColorStop(1, '#7a5520');
  g.fillStyle = db; g.beginPath(); g.arc(cx, cy, 8.5, 0, TAU); g.fill();
  g.fillStyle = '#f3e7cc'; g.beginPath(); g.arc(cx, cy, 4.4, 0, TAU); g.fill();

  // ---- lighting ----
  const rectPoly = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const occ = [rectPoly(...E.table), rectPoly(...E.trunk), rectPoly(...E.shelf), rectPoly(E.toppled[0] - 12, E.toppled[1] - 12, 24, 24),
    ...E.chairs.map(([x, y]) => rectPoly(x - 13, y - 13, 26, 26)),
    Object.assign([[px - 20, py - 8], [px + 20, py - 8], [px + 18, py + 18], [px, py + 30], [px - 18, py + 18]], { self: false })];
  const moon = { x: -900, y: -700, rgb: [120, 150, 230], soft: 2.5, shadowA: 0.95,
    draw: (lg) => { lg.save(); lg.beginPath(); lg.moveTo(44, 84); lg.lineTo(44, 176); lg.lineTo(320, 420); lg.lineTo(330, 250); lg.closePath();
      const gr = lg.createLinearGradient(44, 130, 300, 340); gr.addColorStop(0, 'rgba(130,160,240,.95)'); gr.addColorStop(1, 'rgba(120,150,230,0)');
      lg.fillStyle = gr; lg.filter = `blur(${8}px)`; lg.fill(); lg.restore(); } };
  const lights = [
    { x: cx, y: cy - 6, r: 330, rgb: [255, 176, 96], i: 1.15, fall: 1.7, soft: 3 },
    { x: 56, y: 738, r: 200, rgb: [255, 160, 80], i: 0.95, fall: 1.9 },
    { x: 334, y: 606, r: 200, rgb: [255, 160, 80], i: 0.95, fall: 1.9 },
    moon,
    { x: 368, y: 358, r: 190, rgb: [110, 140, 210], i: 0.55, fall: 1.6, shadows: false },
  ];
  const L = lightMap(lights, 'rgb(40,38,54)', occ);
  applyLight(out, L);
  // ---- emissive ----
  const em = makeCanvas(), eg = ctxOf(em);
  flame(eg, cx, cy - 2, 3.8, { h: 15, lean: 3 });
  for (const s of E.sconces) if (s.lit) flame(eg, s.x, s.y - 1, 3.4, { h: 13 });
  for (const [x, y] of drops) { eg.strokeStyle = 'rgba(255,200,120,.55)'; eg.lineWidth = 1.2; eg.beginPath(); eg.arc(x, y - 1, 9, 0, TAU); eg.stroke(); eg.fillStyle = '#ffcf7a'; eg.beginPath(); eg.moveTo(x, y - 7); eg.quadraticCurveTo(x + 5.5, y + 1, x, y + 5); eg.quadraticCurveTo(x - 5.5, y + 1, x, y - 7); eg.fill();
    eg.fillStyle = '#fff4d8'; eg.beginPath(); eg.arc(x - 1.2, y, 1.3, 0, TAU); eg.fill(); }
  // draft wisps (cold, emissive so they read in the dark)
  srand(77); eg.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y0 = 330 + rnd() * 56, len = 150 + rnd() * 140, amp = 3 + rnd() * 6, ph = rnd() * TAU, wdt = 0.6 + rnd() * 1.6;
    let prev = null;
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const x = 348 - t * len, y = y0 + Math.sin(t * 9 + ph) * amp * (0.4 + t) + t * 18;
      if (prev) { eg.strokeStyle = `rgba(200,225,255,${0.55 * Math.sin(Math.PI * Math.min(1, t * 1.25)) })`; eg.lineWidth = wdt * (1 - t * 0.6); eg.beginPath(); eg.moveTo(...prev); eg.lineTo(x, y); eg.stroke(); }
      prev = [x, y];
    }
  }
  for (const [x, y, r] of [[226, 352, 8], [172, 372, 6], [262, 392, 5]]) { eg.strokeStyle = 'rgba(200,225,255,.5)'; eg.lineWidth = 1.2; eg.beginPath();
    for (let t = 0; t < 4.2 * Math.PI; t += 0.2) { const rr = r * (1 - t / (4.6 * Math.PI)); eg.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); } eg.stroke(); }
  for (let i = 0; i < 40; i++) { const x = 140 + rnd() * 200, y = 330 + rnd() * 80; eg.fillStyle = `rgba(210,230,255,${0.2 + rnd() * 0.4})`; eg.fillRect(x, y, 1 + rnd() * 2.5, 0.8); }
  // dust motes in candle light
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 110; const x = cx + Math.cos(a) * r, y = cy - 20 + Math.sin(a) * r;
    eg.fillStyle = `rgba(255,214,160,${0.12 + rnd() * 0.3})`; eg.beginPath(); eg.arc(x, y, 0.4 + rnd() * 0.8, 0, TAU); eg.fill(); }
  eg.save(); eg.translate(px, py); eg.lineCap = 'round'; eg.lineWidth = 1.6;
  const rim = eg.createLinearGradient(22, -18, 0, 20); rim.addColorStop(0, 'rgba(255,196,130,.7)'); rim.addColorStop(1, 'rgba(255,196,130,0)');
  eg.strokeStyle = rim; eg.beginPath(); eg.moveTo(4, -20); eg.bezierCurveTo(12, -20, 22, -18, 22, -6); eg.bezierCurveTo(22, 6, 17, 16, 10, 25); eg.stroke(); eg.restore();
  bloom(out, em, [3, 12, 36], [0.9, 0.6, 0.45]);
  vignette(g, 0.5, '4,3,8', 0.42);
  grain(out, 0.035);
  return out;
}
