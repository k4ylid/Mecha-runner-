// P3 — Wax & Pixel: true low-res pixel art with ordered-dither lighting
const LW = 94, LH = 204, PX = 4;
const FONT = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], '?': ['##.', '..#', '.#.', '...', '.#.'],
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'], '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['.##', '#..', '###', '#.#', '###'], '7': ['###', '..#', '.#.', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '##.'], ':': ['.', '#', '.', '#', '.'], ' ': ['..', '..', '..', '..', '..'],
  '!': ['#', '#', '#', '.', '#'], '+': ['...', '.#.', '###', '.#.', '...'], '<': ['..#', '.#.', '#..', '.#.', '..#'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'], '-': ['...', '...', '###', '...', '...'], '/': ['..#', '..#', '.#.', '#..', '#..'], '·': ['.', '.', '#', '.', '.'],
};
function ptextW(str, s = 1) { return [...str].reduce((a, ch) => a + ((FONT[ch] || FONT[' '])[0].length + 1) * s, -s); }
function ptext(g, str, x, y, col, s = 1, center = false) {
  if (center) x = Math.round(x - ptextW(str, s) / 2);
  g.fillStyle = col;
  for (const ch of str) {
    const gl = FONT[ch] || FONT[' '];
    gl.forEach((row, ry) => [...row].forEach((c, rx) => { if (c === '#') g.fillRect(x + rx * s, y + ry * s, s, s); }));
    x += (gl[0].length + 1) * s;
  }
}
function sprite(g, rows, x, y, pal) {
  rows.forEach((row, ry) => [...row].forEach((c, rx) => { if (pal[c]) { g.fillStyle = pal[c]; g.fillRect(x + rx, y + ry, 1, 1); } }));
}
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function ditherLight(g, lights, darkCol = [11, 11, 20]) {
  const id = g.getImageData(0, 0, LW, LH), d = id.data;
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    let L = 0.2; for (const l of lights) { const dd = Math.hypot(x - l.x, (y - l.y) * 0.9); L += Math.max(0, 1 - dd / l.r) * (l.k ?? 1); }
    const lvl = Math.min(2, Math.floor(Math.min(L, 1) * 2.6 + BAYER[y % 4][x % 4] / 16));
    const i = (y * LW + x) * 4;
    if (lvl === 0) { d[i] = darkCol[0]; d[i + 1] = darkCol[1]; d[i + 2] = darkCol[2]; }
    else if (lvl === 1) { d[i] = d[i] * 0.42 + 4; d[i + 1] = d[i + 1] * 0.4 + 4; d[i + 2] = d[i + 2] * 0.5 + 10; }
  }
  g.putImageData(id, 0, 0);
}
function pxFlame(g, x, y) { sprite(g, ['.Y.', 'YWY', 'OYO', '.O.'], x - 1, y - 3, { Y: '#ffd23e', W: '#fff7c8', O: '#ff6a1a' }); }
function lowres(ctx, w, h, fn) {
  const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d');
  fn(g); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, w, h); ctx.restore();
}
function scanlines(ctx, w, h) { ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 4) ctx.fillRect(0, y + 3, w, 1); }

function p3Game(ctx, w, h) {
  lowres(ctx, w, h, (g) => {
    for (let y = 0; y < LH; y += 8) for (let x = 10; x < 84; x += 8) {
      g.fillStyle = ((x / 8 + y / 8) | 0) % 2 ? '#34334c' : '#2c2b40'; g.fillRect(x, y, 8, 8);
      g.fillStyle = '#25243a'; g.fillRect(x, y + 7, 8, 1); g.fillRect(x + 7, y, 1, 8);
    }
    for (let y = 0; y < LH; y++) { g.fillStyle = '#3a304c'; g.fillRect(0, y, 10, 1); g.fillRect(84, y, 10, 1); }
    for (let y = 0; y < LH; y += 6) for (const x0 of [0, 84]) {
      g.fillStyle = '#4e4266'; g.fillRect(x0 + ((y / 6) % 2 ? 0 : 4), y, 5, 5);
      g.fillStyle = '#5f5279'; g.fillRect(x0 + ((y / 6) % 2 ? 5 : 0), y + 1, 4, 4);
    }
    g.fillStyle = '#1c1a2b'; g.fillRect(10, 0, 1, LH); g.fillRect(83, 0, 1, LH);
    // lane marks
    for (let y = 2; y < LH; y += 8) { g.fillStyle = '#3d3c58'; g.fillRect(34, y, 1, 3); g.fillRect(59, y, 1, 3); }
    // vent grate on right wall (draft source)
    g.fillStyle = '#111018'; g.fillRect(84, 96, 5, 12); g.fillStyle = '#6d6a80'; for (let i = 0; i < 4; i++) g.fillRect(84, 97 + i * 3, 5, 1);
    // barrel lane 0
    sprite(g, ['.bbbbb.', 'bBBBBBb', 'bkkkkkb', 'bBBBBBb', 'bBBBBBb', 'bkkkkkb', 'bBBBBBb', '.bbbbb.'], 18, 62, { b: '#5a341c', B: '#a0683a', k: '#3a2414' });
    // cobweb lane 2
    sprite(g, ['W...W...W', '.W..W..W.', '..W.W.W..', 'WWWWWWWWW', '..W.W.W..', '.W..W..W.', 'W...W...W'], 67, 36, { W: '#b9b9cc' });
    // wax drops lane 1
    for (const yy of [120, 130]) sprite(g, ['.w.', 'www', '.w.'], 46, yy, { w: '#f6e2a6' });
    // torch sconces
    const torch = (x, y) => sprite(g, ['mmm', '.m.', '.m.'], x, y, { m: '#8a6a3a' });
    torch(4, 42); torch(87, 128); torch(4, 182);
    // player
    sprite(g, [
      '....W....', '..hhWhh..', '.hhhhhhh.', '.hhhhhhh.', '.CCCCCCC.', 'CCcCCCcCC', 'CCcCCCcCC', '.CCCCCCC.', '.CC...CC.', '.BB...BB.',
    ], 43, 152, { W: '#f2e6c8', h: '#3a2414', C: '#3d6fa8', c: '#2b4f7a', B: '#221a14' });
    ditherLight(g, [{ x: 47, y: 146, r: 68 }, { x: 5, y: 178, r: 34, k: 0.9 }]);
    pxFlame(g, 47, 151); pxFlame(g, 5, 180);
    // draft telegraph (always visible)
    for (let i = 0; i < 6; i++) { const y = 98 + i * 2; const x0 = 32 + (i * 7) % 13; g.fillStyle = i % 2 ? '#dff3ff' : '#8fb8e0'; g.fillRect(x0, y, 10 + (i * 5) % 9, 1); g.fillRect(x0 + 26, y, 8, 1); }
    ptext(g, '<', 26, 99, '#dff3ff'); ptext(g, '<', 30, 99, '#8fb8e0');
    // dim unlit torches as silhouettes
    g.fillStyle = '#6b5a3a'; g.fillRect(5, 40, 1, 2); g.fillRect(88, 126, 1, 2);
    // HUD
    ptext(g, '248M', 4, 5, '#fff1c8', 2); ptext(g, 'BEST 530', 4, 17, '#8f86a8');
    g.fillStyle = '#fff1c8'; g.fillRect(83, 5, 2, 7); g.fillRect(87, 5, 2, 7);
    // flame hearts
    for (let i = 0; i < 3; i++) sprite(g, ['.Y.', 'YYY', 'OYO', '.O.'], 62 + i * 5, 6, i < 2 ? { Y: '#ffd23e', O: '#ff6a1a' } : { Y: '#3b3a52', O: '#3b3a52' });
    ptext(g, 'X3', 62, 13, '#ffb02e');
    ptext(g, '< SWIPE >', LW / 2, 194, '#6d6a80', 1, true);
  });
  scanlines(ctx, w, h);
}

function p3Ad(ctx, w, h) {
  lowres(ctx, w, h, (g) => {
    g.fillStyle = '#0b0b14'; g.fillRect(0, 0, LW, LH);
    for (let i = 0; i < 40; i++) { g.fillStyle = R() > 0.5 ? '#2c2b40' : '#1c1b2b'; g.fillRect((R() * LW) | 0, (R() * LH) | 0, 1, 1); }
    ptext(g, 'FLAME OUT', LW / 2, 14, '#ff6a1a', 2, true);
    // candle with smoke
    sprite(g, ['..s..', '.s...', '..s..', '...s.', '..s..', '.s...', '..k..', 'wwwww', 'wWwww', 'wWwww', 'wWwww', 'wWwww', 'wWwww', 'wWwww', 'mmmmm', 'MMMMMMM'],
      44, 34, { s: '#8f86a8', k: '#222', w: '#f2e6c8', W: '#fff', m: '#8a6a3a', M: '#5e4626' });
    ptext(g, 'SCORE 248M', LW / 2, 60, '#fff1c8', 1, true); ptext(g, 'BEST  530M', LW / 2, 68, '#8f86a8', 1, true);
    // continue box
    g.fillStyle = '#1c1b2b'; g.fillRect(8, 80, 78, 66); g.fillStyle = '#ffb02e';
    g.fillRect(8, 80, 78, 1); g.fillRect(8, 145, 78, 1); g.fillRect(8, 80, 1, 66); g.fillRect(85, 80, 1, 66);
    ptext(g, 'CONTINUE?', LW / 2, 86, '#fff1c8', 1, true);
    // countdown digit in pixel ring
    g.fillStyle = '#ffb02e';
    for (let a = 0; a < 64; a++) { const t = a / 64 * TAU; if (a < 48) g.fillRect(Math.round(47 + Math.cos(t - Math.PI / 2) * 7) - 1, Math.round(101 + Math.sin(t - Math.PI / 2) * 7), 1, 1); }
    ptext(g, '5', 47, 97, '#ffd23e', 2, true);
    g.fillStyle = '#ffb02e'; g.fillRect(16, 111, 62, 14); g.fillStyle = '#7a3a0a'; g.fillRect(16, 124, 62, 1);
    sprite(g, ['#..', '##.', '###', '##.', '#..'], 21, 116, { '#': '#2a1404' });
    ptext(g, 'WATCH AD', 50, 116, '#2a1404', 1, true);
    ptext(g, 'NO THANKS', LW / 2, 133, '#6d6a80', 1, true);
    ptext(g, 'RETRY', LW / 2, 158, '#fff1c8', 1, true);
    ptext(g, 'DAILY SEED #142', LW / 2, 168, '#8f86a8', 1, true);
    ptext(g, 'RANK 31 / 2088', LW / 2, 176, '#8f86a8', 1, true);
  });
  scanlines(ctx, w, h);
  adTag(ctx, w - 36, 316, 'REWARDED · 5 S COUNTDOWN', 'right');
  adTag(ctx, w / 2, h - 60, 'BANNER · TITLE SCREEN ONLY', 'center');
}

const P3 = {
  n: 3, name: 'Wax & Pixel', titleFont: '700 46px "JetBrains Mono"',
  tag: 'Retro three-lane dungeon dash with real dithered lighting.',
  theme: { fg: '#e9e4f5', muted: 'rgba(233,228,245,.6)', accent: '#ffb02e', rule: 'rgba(255,255,255,.12)', chipBg: 'rgba(255,255,255,.04)' },
  bg: (c) => { c.fillStyle = '#121120'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.025)'; for (let x = 0; x < W; x += 16) c.fillRect(x, 0, 1, H); for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 1); },
  rows: [
    ['Look', '94×204 native pixel art, 16-colour palette, ordered-dither light falloff, faint CRT scanlines.'],
    ['Controls', 'Swipe left/right to switch lanes. Swipe up to cup the flame for a second.'],
    ['Signature rule', 'You see drafts before walls: wind is drawn in white pixels over the darkness, so it stays fair in the dark.'],
    ['The "race"', 'Endless distance plus a Daily Seed: same level for everyone that day, on a global leaderboard.'],
    ['Ads', '5-second "CONTINUE?" rewarded ad. Banner on title screen only. Interstitial every 4th death.'],
    ['Risk', 'Retro is crowded and plays well in reviews but converts less in store; the dither light must look special.'],
  ],
  chips: [['BUILD', 'SMALL'], ['AUDIENCE', 'CORE / RETRO']],
  game: p3Game, ad: p3Ad,
};
