// P7 — Ink & Ember: draw-your-route puzzle run on parchment
const INK = '#2a1d12';
function parchment(ctx, w, h) {
  ctx.fillStyle = '#e8d6ad'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 80;
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r); g.addColorStop(0, 'rgba(150,100,40,0)'); g.addColorStop(0.9, 'rgba(150,100,40,.12)'); g.addColorStop(1, 'rgba(150,100,40,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  noise(ctx, w, h, 0.07); vignette(ctx, w, h, 0.45, '90,55,20');
}
function ink(ctx, pts, wd = 2.2, col = INK, jitter = 1.2) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass ? wd * 0.5 : wd; ctx.globalAlpha = pass ? 0.6 : 0.95; ctx.beginPath();
    pts.forEach(([x, y], i) => { const jx = x + (R() - 0.5) * jitter, jy = y + (R() - 0.5) * jitter; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); });
    ctx.stroke();
  }
  ctx.restore();
}
function hatch(ctx, x, y, w, h, sp = 6, col = 'rgba(42,29,18,.55)') {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 1;
  for (let k = -h; k < w; k += sp) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); }
  ctx.restore(); ink(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], 1.6);
}
function inkSconce(ctx, x, y, d) {
  ink(ctx, [[x, y - 8], [x, y + 8]], 3); ink(ctx, [[x, y], [x + d * 12, y]], 1.8);
  ctx.beginPath(); ctx.arc(x + d * 14, y, 5, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
}
function swirl(ctx, x, y, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 2.2; ctx.beginPath();
  for (let t = 0; t < 14; t += 0.1) { const r = 2 + t * 1.6; const px = x + Math.cos(t) * r, py = y + Math.sin(t) * r * 0.8; t ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}
function inkWorld(ctx, w, h) {
  parchment(ctx, w, h);
  // outer walls with exit gap at top
  ink(ctx, [[160, 120], [26, 120], [26, 770], [350, 770], [350, 120], [216, 120]], 5);
  ink(ctx, [[150, 470], [350, 470]], 4); ink(ctx, [[26, 300], [230, 300]], 4);
  // window on right wall (draft source)
  ctx.fillStyle = '#e8d6ad'; ctx.fillRect(346, 365, 8, 44); ink(ctx, [[344, 365], [356, 365]], 2); ink(ctx, [[344, 409], [356, 409]], 2); ink(ctx, [[350, 368], [350, 406]], 1);
  // furniture
  hatch(ctx, 160, 740, 170, 26, 5); // bookshelf
  for (let i = 0; i < 10; i++) ink(ctx, [[166 + i * 16, 742], [166 + i * 16, 764]], 1);
  ctx.beginPath(); ctx.arc(262, 610, 34, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  for (const [cx, cy] of [[262, 562], [310, 610], [262, 658], [214, 610]]) { ctx.beginPath(); ctx.rect(cx - 9, cy - 9, 18, 18); ctx.lineWidth = 1.6; ctx.stroke(); }
  hatch(ctx, 40, 360, 48, 52, 5); // armchair
  hatch(ctx, 46, 180, 92, 52, 7); // desk
  ctx.beginPath(); ctx.ellipse(268, 210, 52, 30, 0, 0, TAU); ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
  inkSconce(ctx, 26, 620, 1); inkSconce(ctx, 350, 440, -1); inkSconce(ctx, 26, 230, 1); inkSconce(ctx, 350, 680, -1);
}

function p7Game(ctx, w, h) {
  inkWorld(ctx, w, h);
  // player
  const px = 92, py = 706;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py - 4, 8, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px - 12, py + 18); ctx.lineTo(px, py + 2); ctx.lineTo(px + 12, py + 18); ctx.closePath(); ctx.fill();
  darkness(ctx, w, h, [{ x: px + 6, y: py - 14, r: 150, core: 0.3 }, { x: 44, y: 620, r: 110, core: 0.3 }, { x: 332, y: 680, r: 100, core: 0.3 }], 0.8, '44,27,12');
  // watercolour blooms on lit sconces
  for (const [x, y] of [[40, 620], [336, 680]]) { glow(ctx, x, y, 60, '255,150,60', 0.4); flame(ctx, x, y - 2, 3, { h: 11, glowR: 5 }); }
  glow(ctx, px + 8, py - 18, 110, '255,150,60', 0.25);
  flame(ctx, px + 10, py - 14, 3.5, { h: 13, glowR: 5 });
  // route drawn by the finger: ember ink
  const route = [[px + 6, py - 26], [92, 600], [86, 520], [96, 470], [140, 430], [210, 410], [262, 398], [300, 370], [300, 300], [292, 250], [250, 200], [196, 160], [188, 126]];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 12;
  ctx.strokeStyle = 'rgba(255,170,80,.95)'; ctx.lineWidth = 3; ctx.setLineDash([2, 9]);
  ctx.beginPath(); ctx.moveTo(...route[0]);
  for (let i = 1; i < route.length - 1; i++) { const [x0, y0] = route[i], [x1, y1] = route[i + 1]; ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); }
  ctx.lineTo(...route[route.length - 1]); ctx.stroke(); ctx.restore();
  // targets on route: unlit sconces glow faintly
  ctx.save(); ctx.strokeStyle = 'rgba(255,190,110,.75)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5;
  for (const [x, y] of [[332, 440], [40, 230]]) { ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.stroke(); } ctx.restore();
  // touch point
  for (const r of [10, 18, 26]) { ctx.beginPath(); ctx.arc(188, 126, r, 0, TAU); ctx.strokeStyle = `rgba(255,236,200,${0.9 - r / 34})`; ctx.lineWidth = 2; ctx.stroke(); }
  // drafts in silver ink (visible in the dark), with cycle timer
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(215,230,250,.85)';
  for (let i = 0; i < 4; i++) { ctx.lineWidth = 1.6; ctx.beginPath(); const y = 372 + i * 11; ctx.moveTo(344, y);
    ctx.bezierCurveTo(300, y - 10, 260, y + 14, 190 - i * 8, y + 4); ctx.stroke(); }
  ctx.restore();
  swirl(ctx, 176, 392, 'rgba(215,230,250,.9)');
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(215,230,250,.25)'; ctx.beginPath(); ctx.arc(318, 342, 12, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,230,250,.95)'; ctx.beginPath(); ctx.arc(318, 342, 12, -Math.PI / 2, Math.PI * 0.6); ctx.stroke();
  ctx.font = 'italic 700 12px Caladea'; ctx.fillStyle = 'rgba(215,230,250,.9)'; ctx.textAlign = 'right'; ctx.fillText('gust in 1.2s', 300, 346);
  swirl(ctx, 140, 560, 'rgba(215,230,250,.55)');
  // HUD on a parchment strip
  ctx.fillStyle = 'rgba(232,214,173,.96)'; ctx.fillRect(0, 0, w, 104); ink(ctx, [[10, 104], [w - 10, 104]], 2);
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = 'italic 700 28px Caladea'; ctx.fillText('Room IV', 24, 66);
  ctx.font = 'italic 400 15px Caladea'; ctx.fillText('The Library  ·  par 0:14', 24, 88);
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(250 + i * 22, 60); ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
  pauseBtn(ctx, w - 30, 60, INK, 'rgba(42,29,18,.08)');
  ctx.textAlign = 'center'; ctx.font = 'italic 700 17px Caladea'; ctx.fillStyle = '#ffe3b8'; ctx.fillText('Draw your route, then let go', w / 2, h - 18);
}

function p7Ad(ctx, w, h) {
  parchment(ctx, w, h);
  ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = 'italic 700 34px Caladea'; ctx.fillText('The East Wing', w / 2, 96);
  ctx.font = 'italic 400 15px Caladea'; ctx.fillText('6 of 10 rooms lit  ·  14 stars', w / 2, 122);
  const rooms = [
    ['A', 30, 150, 110, 90, 'locked'], ['B', 146, 150, 104, 90, 'locked'], ['C', 256, 150, 90, 90, 'locked'],
    ['D', 30, 246, 160, 100, 'current'], ['E', 196, 246, 150, 100, 'open'],
    ['F', 30, 352, 90, 100, 'done'], ['G', 126, 352, 124, 100, 'done'], ['H', 256, 352, 90, 100, 'open'],
    ['I', 30, 458, 170, 90, 'done'], ['J', 206, 458, 140, 90, 'done'],
  ];
  for (const [n, x, y, rw, rh, st] of rooms) {
    if (st === 'done') { glow(ctx, x + rw / 2, y + rh / 2, Math.max(rw, rh) * 0.6, '255,150,60', 0.35, 'multiply'); ctx.fillStyle = 'rgba(255,170,90,.25)'; ctx.fillRect(x, y, rw, rh); }
    if (st === 'locked') hatch(ctx, x, y, rw, rh, 7, 'rgba(42,29,18,.35)');
    else ink(ctx, [[x, y], [x + rw, y], [x + rw, y + rh], [x, y + rh], [x, y]], st === 'current' ? 3.5 : 2);
    if (st === 'current') { ctx.save(); ctx.strokeStyle = '#d9581c'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeRect(x + 6, y + 6, rw - 12, rh - 12); ctx.restore();
      ctx.fillStyle = '#d9581c'; ctx.font = 'italic 700 15px Caladea'; ctx.fillText('you are here', x + rw / 2, y + rh / 2 + 5); }
    if (st === 'done') for (let i = 0; i < 3; i++) star(ctx, x + rw / 2 - 16 + i * 16, y + rh / 2, 6, i < 2 || n === 'J' ? '#b8741c' : 'rgba(42,29,18,.25)');
    if (st === 'locked') { ctx.fillStyle = '#e8d6ad'; ctx.beginPath(); ctx.arc(x + rw / 2, y + rh / 2, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x + rw / 2 - 6, y + rh / 2 - 2, 12, 9); ctx.beginPath(); ctx.arc(x + rw / 2, y + rh / 2 - 2, 4.5, Math.PI, 0); ctx.stroke(); }
  }
  // secret passage (dashed) from E to C
  ctx.save(); ctx.strokeStyle = '#8a1c1c'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(300, 300); ctx.bezierCurveTo(360, 260, 360, 220, 300, 196); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#8a1c1c'; ctx.font = 'italic 700 20px Caladea'; ctx.fillText('?', 352, 252);
  // rewarded card with wax seal
  const cy = 578; ctx.fillStyle = 'rgba(255,248,230,.75)'; rr(ctx, 28, cy, w - 56, 86, 10); ctx.fill(); ink(ctx, [[28, cy], [w - 28, cy], [w - 28, cy + 86], [28, cy + 86], [28, cy]], 1.6);
  const sx = 74, sy = cy + 43; ctx.beginPath();
  for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, r = 26 + (k % 2 ? 3 : -1); ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = '#9b1c1c'; ctx.fill(); ctx.beginPath(); ctx.arc(sx, sy, 18, 0, TAU); ctx.fillStyle = '#b52626'; ctx.fill();
  playIcon(ctx, sx + 2, sy, 16, '#f6d9b0');
  ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.font = 'italic 700 20px Caladea'; ctx.fillText('Reveal the secret passage', 112, cy + 40);
  ctx.font = '500 12px Inter'; ctx.fillStyle = 'rgba(42,29,18,.7)'; ctx.fillText('Short ad · shortcut straight to Room C', 112, cy + 60);
  adTag(ctx, w - 36, cy - 2, 'REWARDED · OPT-IN', 'right');
  ctx.textAlign = 'center'; ctx.fillStyle = INK; rr(ctx, 28, cy + 104, w - 56, 52, 10); ctx.fill();
  ctx.fillStyle = '#f3e3c0'; ctx.font = 'italic 700 20px Caladea'; ctx.fillText('Enter Room IV', w / 2, cy + 137);
  const y0 = h - 70; rr(ctx, 28, y0, w - 56, 50, 6); ctx.fillStyle = 'rgba(42,29,18,.06)'; ctx.fill();
  ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,47,154,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '600 11px Inter'; ctx.fillStyle = 'rgba(42,29,18,.6)'; ctx.fillText('Banner on the map screen only', w / 2, y0 + 30);
  adTag(ctx, 36, y0 - 2, 'BANNER 320×50');
}

const P7 = {
  n: 7, name: 'Ink & Ember', titleFont: 'italic 700 50px Caladea',
  tag: 'Draw-your-route puzzle run through a hand-inked manor.',
  theme: { fg: '#2a1d12', muted: 'rgba(42,29,18,.62)', accent: '#b4471a', rule: 'rgba(42,29,18,.2)', chipBg: 'rgba(255,250,235,.5)' },
  bg: (c) => { parchment(c, W, H); },
  rows: [
    ['Look', 'Ink and watercolour on parchment. Your candle lights up the drawing; lit sconces leave orange watercolour blooms.'],
    ['Controls', 'Draw a path with your finger and the runner follows it at speed. Redraw mid-run to react.'],
    ['Signature rule', 'Drafts blow on visible timed cycles ("gust in 1.2 s"). You win by planning a route through the gaps that chains every sconce.'],
    ['The "race"', 'Beat each room\'s par time for 3 stars. The manor map opens wing by wing.'],
    ['Ads', 'Rewarded "Reveal secret passage" or a hint. Interstitial between wings. Banner on the map only.'],
    ['Risk', 'Puzzle pacing means fewer runs per session, so fewer ad moments. Offset by longer retention and less churn.'],
  ],
  chips: [['BUILD', 'MEDIUM'], ['AUDIENCE', 'PUZZLE / 12+']],
  game: p7Game, ad: p7Ad,
};
