// Wax & Pixel: native 130x282 pixel art (1 px = 3 dp), ramp-based lighting with ordered dither.
const PXW = 130, PXH = 282, PXS = 9; // device px per art pixel
const RAMPS = {
  stone: ['#0e0c16', '#1a1726', '#28233a', '#3a3350', '#4f4669', '#695e86', '#8a7fa6', '#b3a9c9'],
  wood: ['#0e0c16', '#24150f', '#3b2216', '#5a3520', '#7f4f2c', '#a8703c', '#cf9a55', '#eecb86'],
  wax: ['#0e0c16', '#3b2a22', '#7a5f48', '#bfa887', '#e8d8b8', '#fff6e0'],
  cloak: ['#0e0c16', '#132238', '#1d3a5e', '#2c5a8a', '#4a86b8', '#7fb6de'],
  moss: ['#0e0c16', '#1c2a1c', '#2c4428', '#45663a', '#6a8f4a'],
  red: ['#0e0c16', '#2a0f16', '#4a1622', '#76202c', '#a83238', '#d65a4a'],
};
const R_ = (r, i) => RAMPS[r][i];
const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const PFONT = {
  'A': '.#.#.#####.##.#',
  'B': '##.#.###.#.###.',
  'C': '.###..#..#...##',
  'D': '##.#.##.##.###.',
  'E': '####..##.#..###',
  'F': '####..##.#..#..',
  'G': '.###..#.##.#.##',
  'H': '#.##.#####.##.#',
  'I': '###.#..#..#.###',
  'K': '#.##.###.#.##.#',
  'L': '#..#..#..#..###',
  'M': '#...###.###.#.##...##...#',
  'N': '#..###.##.###..##..#',
  'O': '.#.#.##.##.#.#.',
  'P': '##.#.###.#..#..',
  'R': '##.#.###.#.##.#',
  'S': '.###...#...###.',
  'T': '###.#..#..#..#.',
  'U': '#.##.##.##.####',
  'V': '#.##.##.#.#..#.',
  'W': '#...##...##.#.##.#.#.#.#.',
  'X': '#.##.#.#.#.##.#',
  'Y': '#.##.#.#..#..#.',
  '0': '####.##.##.####',
  '1': '.#.##..#..#.###',
  '2': '###..#####..###',
  '3': '##...#.#...###.',
  '4': '#.##.####..#..#',
  '5': '####..##...###.',
  '6': '.###..####.####',
  '7': '###..#.#..#..#.',
  '8': '####.#####.####',
  '9': '####.####..###.',
  ':': '....#.....#....',
  '+': '....#.###.#....',
  '-': '......###......',
  ' ': '...............',
  '<': '..#.#.#...#...#',
  '>': '#...#...#.#.#..',
  '?': '##...#.#.....#.',
  '/': '..#..#.#.#..#..',
  '!': '.#..#..#.....#.',
  '.': '.............#.',
  '&': '.#.#.#.#.#.#.##',
  '·': '......#........',
};
function ptxt(g, s, x, y, col, sc = 1, shadow = null) {
  const draw = (ox, oy, c) => { let cx = ox; for (const ch of s) { const pad = PFONT[ch] ?? PFONT[' '], gw = pad.length / 5;
    for (let i = 0; i < pad.length; i++) if (pad[i] === '#') { g.fillStyle = c; g.fillRect(cx + (i % gw) * sc, oy + Math.floor(i / gw) * sc, sc, sc); } cx += (gw + 1) * sc; } };
  if (shadow) draw(x + sc, y + sc, shadow); draw(x, y, col);
}
const ptw = (s, sc = 1) => [...s].reduce((a, ch) => a + ((PFONT[ch] ?? PFONT[' ']).length / 5 + 1) * sc, 0) - sc;
function spr(g, rows, x, y, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } } }); }

function renderPixel(opts = {}) {
  const showHud = opts.hud !== false;
  const c = makeCanvas(PXW, PXH), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const H = (x, y) => hash2(x, y);
  // ---- floor tiles (11px, 3 per lane) ----
  for (let ty = -1; ty < 27; ty++) for (let tx = 0; tx < 9; tx++) {
    const x0 = 16 + tx * 11, y0 = ty * 11 + 4, h = H(tx, ty), base = h < 0.22 ? 3 : h > 0.8 ? 5 : 4;
    g.fillStyle = R_('stone', base); g.fillRect(x0, y0, 11, 11);
    g.fillStyle = R_('stone', Math.min(7, base + 1)); g.fillRect(x0 + 1, y0 + 1, 9, 1); g.fillRect(x0 + 1, y0 + 1, 1, 9);
    g.fillStyle = R_('stone', base - 1); g.fillRect(x0 + 1, y0 + 9, 10, 1); g.fillRect(x0 + 9, y0 + 1, 1, 9);
    g.fillStyle = R_('stone', 1); g.fillRect(x0, y0, 11, 1); g.fillRect(x0, y0, 1, 11);
    if (H(tx + 50, ty) > 0.55) { g.fillStyle = R_('stone', base - 1); for (let k = 0; k < 6; k++) g.fillRect(x0 + 2 + Math.floor(H(tx * 3 + k, ty) * 7), y0 + 2 + Math.floor(H(tx, ty * 5 + k) * 7), 1, 1); }
    if (h > 0.6 && h < 0.72) { g.fillStyle = R_('stone', 2); for (let k = 0; k < 5; k++) g.fillRect(x0 + 3 + k, y0 + 3 + ((k * 7) % 3), 1, 1); }
    if (h > 0.9 || (tx === 0 && h > 0.5) || (tx === 8 && h < 0.4)) { g.fillStyle = R_('moss', 3); g.fillRect(x0 + 1, y0 + 6, 3, 2); g.fillStyle = R_('moss', 2); g.fillRect(x0 + 2, y0 + 8, 3, 1); g.fillRect(x0 + 1, y0 + 5, 1, 1); }
  }
  // lane gutters (read the 3 lanes at a glance)
  g.fillStyle = R_('stone', 1); g.fillRect(48, 0, 2, PXH); g.fillRect(81, 0, 2, PXH);
  // ---- walls: cap + inner face ----
  const wall = (x0, w, face, faceX) => {
    for (let y = 0; y < PXH; y += 6) for (let x = x0 - ((y / 6) % 2) * 3; x < x0 + w; x += 6) {
      const h = H(x, y), b = h < 0.3 ? 3 : 4; g.fillStyle = R_('stone', b); g.fillRect(Math.max(x0, x), y, Math.min(5, x0 + w - Math.max(x0, x)), 5);
      g.fillStyle = R_('stone', b + 1); g.fillRect(Math.max(x0, x), y, Math.min(5, x0 + w - Math.max(x0, x)), 1);
    }
    g.fillStyle = R_('stone', 1);
    for (let y = 0; y < PXH; y++) { if (y % 6 === 5) g.fillRect(x0, y, w, 1); }
    for (let y = 0; y < PXH; y += 4) { g.fillStyle = R_('stone', (y / 4) % 2 ? 2 : 3); g.fillRect(faceX, y, 5, 3); g.fillStyle = R_('stone', 1); g.fillRect(faceX, y + 3, 5, 1); }
  };
  wall(0, 11, true, 11); wall(119, 11, true, 114);
  g.fillStyle = R_('stone', 6); g.fillRect(10, 0, 1, PXH); g.fillRect(119, 0, 1, PXH);
  g.fillStyle = R_('stone', 0); g.fillRect(16, 0, 1, PXH); g.fillRect(113, 0, 1, PXH);
  // ---- shadows (pre-light darkening mask) ----
  const shadowMask = new Uint8Array(PXW * PXH);
  const blob = (cx, cy, rx, ry, k = 1) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) { const i = (cy + y) * PXW + cx + x; if (i >= 0 && i < shadowMask.length) shadowMask[i] = Math.max(shadowMask[i], k); } };
  // ---- props ----
  const barrel = (cx, cy) => { blob(cx + 1, cy + 6, 8, 4, 2);
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y); if (d > 7.3) continue;
      let i = d > 6.3 ? 2 : (d > 4.6 && d < 5.6) ? 3 : (x * 3 + y * 7 + 99) % 5 === 0 ? 4 : 6; if (x < -2 && y < -2 && d < 6.3) i = Math.min(7, i + 1);
      g.fillStyle = (d > 6.3 || (d > 4.6 && d < 5.6)) ? R_('stone', i + 1) : R_('wood', i); g.fillRect(cx + x, cy + y, 1, 1); } };
  const crate = (x0, y0) => { blob(x0 + 8, y0 + 15, 9, 3, 2);
    g.fillStyle = R_('wood', 2); g.fillRect(x0, y0, 16, 16); g.fillStyle = R_('wood', 5); g.fillRect(x0 + 1, y0 + 1, 14, 14);
    g.fillStyle = R_('wood', 4); for (let k = 0; k < 4; k++) g.fillRect(x0 + 1, y0 + 4 + k * 3, 14, 1);
    g.fillStyle = R_('wood', 3); for (let k = 0; k < 14; k++) { g.fillRect(x0 + 1 + k, y0 + 1 + k, 1, 1); g.fillRect(x0 + 2 + k, y0 + 1 + k, 1, 1); }
    g.fillStyle = R_('wood', 6); g.fillRect(x0 + 1, y0 + 1, 14, 1); g.fillRect(x0 + 1, y0 + 1, 1, 14); };
  const web = (x0, y0) => { g.fillStyle = R_('stone', 7);
    for (const [dx, dy] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) for (let k = 0; k < 10; k++) g.fillRect(x0 + dx * k, y0 + dy * k * 0.9, 1, 1);
    for (const r of [4, 7, 10]) for (let a = 0; a <= Math.PI; a += 0.35) g.fillRect(Math.round(x0 + Math.cos(a) * r), Math.round(y0 + Math.sin(a) * r * 0.9), 1, 1); };
  barrel(32, 72); barrel(40, 84); crate(90, 34); web(65, 96);
  // vent on right wall face (draft source)
  g.fillStyle = R_('stone', 0); g.fillRect(113, 124, 6, 16); g.fillStyle = R_('stone', 5); for (let k = 0; k < 5; k++) g.fillRect(114, 125 + k * 3, 5, 1);
  // torches (sconces) on the wall faces
  const torches = [{ x: 13, y: 248, lit: true }, { x: 115, y: 188, lit: true }, { x: 13, y: 112, lit: false }, { x: 115, y: 52, lit: false }];
  for (const t of torches) { const d = t.x < 60 ? 1 : -1; g.fillStyle = R_('wood', 3); g.fillRect(t.x, t.y + 4, 1, 3); g.fillRect(t.x + d, t.y + 5, 1, 1);
    g.fillStyle = R_('wood', 6); g.fillRect(t.x - 1 + d, t.y + 3, 3, 1); g.fillStyle = R_('wax', t.lit ? 5 : 3); g.fillRect(t.x + d - 0, t.y, 2, 3); }
  // player: hooded runner from behind, candle raised
  const P = { x: 58, y: 206 };
  blob(P.x + 7, P.y + 20, 8, 2, 2);
  spr(g, [
    '...........ww...', '...........ww...', '..........BbbB..', '.....ooo....s...', '....odhhdo..C...',
    '...odhhhhdo.C...', '...odhCChdoCc...', '..odcchhccdcc...', '.odccccccccco...', '.odcCccccccdo...',
    'odccCcccccccdo..', 'odccdcccccdcdo..', 'odccdcccccdcdo..', '.odcdcccccdcdo..', '.odcddccccdcdo..',
    '..odddcccddddo..', '...odd....ddo...', '...okk....kko...', '....kk....kk....', '....o......o....',
], P.x, P.y, { o: R_('cloak', 1), d: R_('cloak', 2), c: R_('cloak', 3), C: R_('cloak', 4), h: R_('cloak', 5), s: R_('wax', 3), w: R_('wax', 4), b: R_('wood', 6), B: R_('wood', 4), k: R_('wood', 1) });
  // ---- lighting: ramp shift with ordered dither ----
  const lookup = new Map(); for (const [name, ramp] of Object.entries(RAMPS)) ramp.forEach((h, i) => { const [r, gg, b] = hex(h); const key = (r << 16) | (gg << 8) | b; if (!lookup.has(key) || i > 0) lookup.set(key, [name, i]); });
  const lights = [{ x: P.x + 10, y: P.y - 2, r: 96, k: 1 }, ...torches.filter(t => t.lit).map(t => ({ x: t.x, y: t.y, r: 44, k: 0.95 }))];
  const id = g.getImageData(0, 0, PXW, PXH), d = id.data;
  for (let y = 0; y < PXH; y++) for (let x = 0; x < PXW; x++) {
    let L = 0; for (const l of lights) L += Math.pow(clamp(1 - Math.hypot(x - l.x, (y - l.y) * 1.05) / l.r), 1.15) * l.k;
    const shift = clamp(Math.floor(2.45 - 3.9 * L + BAYER4[y & 3][x & 3] / 16 + shadowMask[y * PXW + x]), 0, 4);
    const k = (y * PXW + x) * 4, key = (d[k] << 16) | (d[k + 1] << 8) | d[k + 2], e = lookup.get(key); if (!e) continue;
    const [r, gg, b] = hex(RAMPS[e[0]][Math.max(0, e[1] - shift)]); d[k] = r; d[k + 1] = gg; d[k + 2] = b;
  }
  g.putImageData(id, 0, 0);
  // ---- emissive (never darkened) ----
  const fl = (x, y) => spr(g, ['.y.', 'yWy', 'oYo', '.o.'], x, y, { y: '#ffc444', W: '#fff1a8', Y: '#ffc444', o: '#ff8a2a' });
  fl(P.x + 11, P.y - 4); fl(P.x + 10, P.y - 4);
  g.fillStyle = '#fff1a8'; g.fillRect(P.x + 11, P.y - 3, 2, 1);
  for (const t of torches) if (t.lit) { const d2 = t.x < 60 ? 1 : -1; spr(g, ['.y.', 'yWy', '.o.'], t.x + d2 - 1, t.y - 3, { y: '#ffc444', W: '#fff1a8', o: '#ff8a2a' }); }
  for (const t of torches) if (!t.lit) { g.fillStyle = '#ffc444'; const bx = t.x - 4 + (t.x < 60 ? 1 : -1), by = t.y - 4, bw = 9, bh = 13;
    for (const [cx2, cy2, sx2, sy2] of [[bx, by, 1, 1], [bx + bw - 1, by, -1, 1], [bx, by + bh - 1, 1, -1], [bx + bw - 1, by + bh - 1, -1, -1]]) { g.fillRect(cx2, cy2, 1, 1); g.fillRect(cx2 + sx2, cy2, 1, 1); g.fillRect(cx2, cy2 + sy2, 1, 1); } }
  for (const yy of [158, 174]) spr(g, ['..y..', '.yWy.', 'yyyyo', 'yyyoo', '.ooo.'], 63, yy, { y: '#ffc444', W: '#fff6e0', o: '#ff8a2a' });
  // draft: wind streaks from the vent across lanes 3 and 2 (cold colours, always visible)
  srand(21); const wind = ['#e8f6ff', '#9fd0f0', '#5a8ec8'];
  for (let i = 0; i < 18; i++) { const y = 124 + Math.floor(rnd() * 16), x = 40 + Math.floor(rnd() * 66), len = 4 + Math.floor(rnd() * 12); g.fillStyle = wind[Math.floor(rnd() * 3)]; g.fillRect(x, y, len, 1); }
  for (const [x, y] of [[46, 127], [38, 135], [58, 139]]) { g.fillStyle = '#9fd0f0'; g.fillRect(x, y, 2, 1); g.fillStyle = '#e8f6ff'; g.fillRect(x + 1, y - 1, 1, 1); }
  if (showHud) {
  // ---- HUD on the same grid (shell positions: left x=7, centre, right; top y=15) ----
  const sh = '#0e0c16';
  ptxt(g, '248', 7, 17, '#fff6e0', 2, sh); ptxt(g, 'M', 7 + ptw('248', 2) + 3, 22, '#b3a9c9', 1, sh);
  ptxt(g, 'BEST 530', 7, 30, '#b3a9c9', 1, sh);
  // flame meter: 8 segments, centred
  const segs = 8, sw = 5, mw = segs * (sw + 1) - 1 + 7, mx = Math.round((PXW - mw) / 2);
  spr(g, ['.y.', 'yWy', 'oyo', '.o.'], mx, 18, { y: '#ffc444', W: '#fff1a8', o: '#ff8a2a' });
  g.fillStyle = sh; g.fillRect(mx + 6, 18, segs * (sw + 1) + 1, 6);
  for (let k = 0; k < segs; k++) { g.fillStyle = k < 5 ? (k < 2 ? '#ff4a1a' : k < 4 ? '#ff8a2a' : '#ffc444') : '#28233a'; g.fillRect(mx + 7 + k * (sw + 1), 19, sw, 4); }
  ptxt(g, 'X3 CHAIN', Math.round((PXW - ptw('X3 CHAIN')) / 2), 27, '#ffc444', 1, sh);
  // pause: 16x16 pixel button
  g.fillStyle = sh; g.fillRect(107, 15, 16, 16); g.fillStyle = '#3a3350'; g.fillRect(108, 16, 14, 14); g.fillStyle = '#4f4669'; g.fillRect(108, 16, 14, 1);
  g.fillStyle = '#fff6e0'; g.fillRect(112, 19, 2, 8); g.fillRect(116, 19, 2, 8);
  // in-world popup near the torch just lit
  ptxt(g, '+1', 100, 178, '#ffc444', 1, sh);
  // hint box (bottom, above gesture area)
  const hint = '< SWIPE >  CHANGE LANE', hw = ptw(hint) + 10, hx = Math.round((PXW - hw) / 2);
  g.fillStyle = sh; g.fillRect(hx - 1, 258, hw + 2, 13); g.fillStyle = '#1a1726'; g.fillRect(hx, 259, hw, 11); g.fillStyle = '#3a3350'; g.fillRect(hx, 259, hw, 1);
  ptxt(g, hint, hx + 5, 262, '#b3a9c9');
  ptxt(g, '<', hx + 5, 262, '#ffc444'); ptxt(g, '>', hx + 5 + ptw('< SWIPE '), 262, '#ffc444');
  }
  // upscale nearest-neighbour to device pixels
  const out = makeCanvas(), og = out.getContext('2d'); og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, PXW, PXH, 0, 0, PXW * PXS, PXH * PXS);
  return out;
}

// Pixel results: same shell geometry (dp/3), drawn on the art grid.
function renderPixelResults() {
  const big = renderPixel({ hud: false }), c = makeCanvas(PXW, PXH), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(big, 0, 0, PXW * PXS, PXH * PXS, 0, 0, PXW, PXH);
  const lookup = new Map(); for (const [name, ramp] of Object.entries(RAMPS)) ramp.forEach((h, i) => { const [r, gg, b] = hex(h); lookup.set((r << 16) | (gg << 8) | b, [name, i]); });
  const id = g.getImageData(0, 0, PXW, PXH), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const e = lookup.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); const [r, gg, b] = e ? hex(RAMPS[e[0]][Math.max(0, Math.min(e[1] - 3, 1))]) : [14, 12, 22]; d[i] = r; d[i + 1] = gg; d[i + 2] = b; }
  g.putImageData(id, 0, 0);
  const ink = '#0e0c16', box = (x, y, w, h, fill, top, bot) => { g.fillStyle = ink; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = fill; g.fillRect(x, y, w, h); if (top) { g.fillStyle = top; g.fillRect(x, y, w, 1); } if (bot) { g.fillStyle = bot; g.fillRect(x, y + h - 2, w, 2); } };
  const ctr = (s, y, col, sc = 1) => ptxt(g, s, Math.round((PXW - ptw(s, sc)) / 2), y, col, sc, ink);
  // chip
  const chip = 'WAX & PIXEL', cw = ptw(chip) + 14; box(Math.round((PXW - cw) / 2), 17, cw, 11, '#1a1726', '#3a3350');
  spr(g, ['.y.', 'yWy', 'oyo'], Math.round((PXW - cw) / 2) + 3, 21, { y: '#ffc444', W: '#fff1a8', o: '#ff8a2a' }); ptxt(g, chip, Math.round((PXW - cw) / 2) + 9, 20, '#b3a9c9');
  ctr('FLAME OUT', 36, '#ff8a2a', 2); ctr('A DRAFT GOT YOU AT 248M', 51, '#b3a9c9');
  // hero: snuffed pixel candle + smoke
  // hero: tall snuffed candle drawn natively (no up-scaled sprites)
  const hx = 65, hb = 110;
  g.fillStyle = '#5a3520'; g.fillRect(hx - 11, hb, 22, 2); g.fillStyle = '#cf9a55'; g.fillRect(hx - 10, hb - 2, 20, 2); g.fillStyle = '#eecb86'; g.fillRect(hx - 8, hb - 2, 12, 1);
  g.fillStyle = '#7f4f2c'; g.fillRect(hx - 12, hb + 2, 24, 1);
  const top = hb - 34; for (let x = -5; x <= 5; x++) { const col = x < -3 ? '#bfa887' : x < 0 ? '#e8d8b8' : x < 3 ? '#fff6e0' : '#bfa887'; g.fillStyle = col; g.fillRect(hx + x, top + (Math.abs(x) > 4 ? 1 : 0), 1, hb - 2 - top); }
  g.fillStyle = '#fff6e0'; g.fillRect(hx - 3, top + 1, 2, 9); g.fillRect(hx + 2, top + 1, 2, 14); g.fillRect(hx + 4, top + 2, 1, 5);
  g.fillStyle = '#24150f'; g.fillRect(hx, top - 3, 1, 3); g.fillStyle = '#ff8a2a'; g.fillRect(hx + 1, top - 4, 1, 1);
  g.fillStyle = '#695e86'; for (const [dx, dy] of [[1, -6], [2, -7], [2, -8], [1, -9], [0, -10], [0, -11], [1, -12]]) g.fillRect(hx + dx, top + dy, 1, 1);
  g.fillStyle = '#4f4669'; for (const [dx, dy] of [[2, -14], [1, -15]]) g.fillRect(hx + dx, top + dy, 1, 1);
  // stats card
  box(7, 117, 116, 28, '#1a1726', '#3a3350');
  [['248', 'METERS'], ['7', 'SCONCES'], ['530', 'BEST']].forEach(([v, l], i) => { const cx = 7 + 116 / 6 * (1 + i * 2);
    ptxt(g, v, Math.round(cx - ptw(v, 2) / 2), 122, '#fff6e0', 2); ptxt(g, l, Math.round(cx - ptw(l) / 2), 136, '#8a7fa6');
    if (i) { g.fillStyle = '#3a3350'; g.fillRect(7 + Math.round(116 / 3 * i), 122, 1, 18); } });
  // progress
  ptxt(g, 'DAILY SEED RANK', 7, 150, '#8a7fa6', 1, ink); ptxt(g, '31/2088', 123 - ptw('31/2088'), 150, '#fff6e0', 1, ink);
  g.fillStyle = ink; g.fillRect(7, 157, 116, 3); g.fillStyle = '#ffc444'; g.fillRect(7, 157, 98, 2);
  // rewarded continue (same slot + gold as every world)
  box(7, 168, 116, 24, '#ffc444', '#fff1a8', '#ff8a2a');
  g.fillStyle = '#e8a030'; g.fillRect(11, 172, 14, 14); spr(g, ['#....', '##...', '###..', '####.', '###..', '##...', '#....'], 16, 175, { '#': '#2a1404' });
  ptxt(g, 'CONTINUE', 30, 173, '#2a1404', 1); ptxt(g, 'SHORT VIDEO  5', 30, 182, '#7a3a0a');
  g.fillStyle = '#2a1404'; g.fillRect(104, 176, 15, 1); g.fillRect(104, 184, 15, 1); g.fillRect(104, 176, 1, 9); g.fillRect(118, 176, 1, 9); ptxt(g, 'AD', 107, 178, '#2a1404');
  // secondary
  box(7, 197, 116, 19, '#28233a', '#3a3350'); ptxt(g, 'RETRY', Math.round((PXW - ptw('RETRY')) / 2), 204, '#fff6e0');
  // tertiary row
  ptxt(g, 'HOME', 7 + 29 - Math.round(ptw('HOME') / 2), 226, '#b3a9c9'); ptxt(g, 'WORLDS', 65 + 29 - Math.round(ptw('WORLDS') / 2), 226, '#b3a9c9');
  // banner slot (320x50 dp)
  g.fillStyle = '#3a3350'; for (let x = 12; x < 118; x += 2) { g.fillRect(x, 257, 1, 1); g.fillRect(x, 273, 1, 1); } for (let y = 257; y < 274; y += 2) { g.fillRect(12, y, 1, 1); g.fillRect(118, y, 1, 1); }
  ptxt(g, 'BANNER - RESULTS ONLY', Math.round((PXW - ptw('BANNER - RESULTS ONLY')) / 2), 263, '#695e86');
  const out = makeCanvas(), og = out.getContext('2d'); og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, PXW, PXH, 0, 0, PXW * PXS, PXH * PXS); return out;
}
