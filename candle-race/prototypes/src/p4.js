// P4 — Manor Ghost Run: first-person pseudo-3D corridor
const VP = { x: 188, y: 300 }, FAR = { x0: 160, x1: 216, y0: 266, y1: 338 }, NEAR = { x0: -60, x1: 436, y0: -60, y1: 900 };
const tz = (z) => 1 - 1 / (1 + z / 1.6);
function wallPt(side, z, hf) { // hf: 0 floor .. 1 ceiling
  const t = tz(z);
  const x = side === 'L' ? lerp(NEAR.x0, FAR.x0, t) : lerp(NEAR.x1, FAR.x1, t);
  const yb = lerp(NEAR.y1, FAR.y1, t), yt = lerp(NEAR.y0, FAR.y0, t);
  return { x, y: yb - hf * (yb - yt), s: lerp(1, (FAR.x1 - FAR.x0) / (NEAR.x1 - NEAR.x0), t) };
}
function floorPt(xf, z) { // xf 0..1 across floor
  const t = tz(z);
  return { x: lerp(lerp(NEAR.x0, NEAR.x1, xf), lerp(FAR.x0, FAR.x1, xf), t), y: lerp(NEAR.y1, FAR.y1, t), s: lerp(1, (FAR.x1 - FAR.x0) / (NEAR.x1 - NEAR.x0), t) };
}
function quad(ctx, pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }

function p4Corridor(ctx, w, h) {
  ctx.fillStyle = '#0b0807'; ctx.fillRect(0, 0, w, h);
  // ceiling
  quad(ctx, [{ x: NEAR.x0, y: NEAR.y0 }, { x: NEAR.x1, y: NEAR.y0 }, { x: FAR.x1, y: FAR.y0 }, { x: FAR.x0, y: FAR.y0 }], '#1a1210');
  // floor with boards
  const fg = ctx.createLinearGradient(0, h, 0, FAR.y1); fg.addColorStop(0, '#5a3a22'); fg.addColorStop(1, '#22160e');
  quad(ctx, [{ x: NEAR.x0, y: NEAR.y1 }, { x: NEAR.x1, y: NEAR.y1 }, { x: FAR.x1, y: FAR.y1 }, { x: FAR.x0, y: FAR.y1 }], fg);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 10; i++) { const a = floorPt(i / 10, 0), b = floorPt(i / 10, 60); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // runner carpet
  const cg = ctx.createLinearGradient(0, h, 0, FAR.y1); cg.addColorStop(0, '#6b1620'); cg.addColorStop(1, '#250709');
  quad(ctx, [floorPt(0.3, 0), floorPt(0.7, 0), floorPt(0.7, 80), floorPt(0.3, 80)], cg);
  ctx.strokeStyle = 'rgba(214,166,74,.5)'; ctx.lineWidth = 2;
  for (const xf of [0.32, 0.68]) { const a = floorPt(xf, 0), b = floorPt(xf, 80); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // walls
  for (const side of ['L', 'R']) {
    const n0 = side === 'L' ? NEAR.x0 : NEAR.x1, f0 = side === 'L' ? FAR.x0 : FAR.x1;
    const wg = ctx.createLinearGradient(n0, 0, f0, 0); wg.addColorStop(0, '#2b3a2e'); wg.addColorStop(1, '#0f1511');
    quad(ctx, [{ x: n0, y: NEAR.y0 }, { x: f0, y: FAR.y0 }, { x: f0, y: FAR.y1 }, { x: n0, y: NEAR.y1 }], wg);
    // wainscot
    const wn = ctx.createLinearGradient(n0, 0, f0, 0); wn.addColorStop(0, '#4a2e1a'); wn.addColorStop(1, '#170e08');
    quad(ctx, [wallPt(side, 0, 0.36), wallPt(side, 80, 0.36), wallPt(side, 80, 0), wallPt(side, 0, 0)], wn);
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 2;
    for (let z = 0.4; z < 30; z *= 1.55) { const a = wallPt(side, z, 0.33), b = wallPt(side, z, 0.03); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    // wallpaper stripes
    ctx.strokeStyle = 'rgba(160,190,150,.07)'; ctx.lineWidth = 1;
    for (let z = 0.2; z < 30; z *= 1.25) { const a = wallPt(side, z, 0.98), b = wallPt(side, z, 0.38); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  // far end: double door
  ctx.fillStyle = '#060404'; ctx.fillRect(FAR.x0, FAR.y0, FAR.x1 - FAR.x0, FAR.y1 - FAR.y0);
  ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 2; ctx.strokeRect(FAR.x0 + 10, FAR.y0 + 16, FAR.x1 - FAR.x0 - 20, FAR.y1 - FAR.y0 - 16);
  // open door on right wall (draft source)
  const d0 = wallPt('R', 1.5, 0.72), d1 = wallPt('R', 2.3, 0.66), d2 = wallPt('R', 2.3, 0), d3 = wallPt('R', 1.5, 0);
  quad(ctx, [d0, d1, d2, d3], '#020101');
  quad(ctx, [d3, d0, { x: d0.x - 52, y: d0.y + 18 }, { x: d3.x - 52, y: d3.y - 14 }], '#3a2416'); // door leaf swung in
}

function p4Game(ctx, w, h) {
  p4Corridor(ctx, w, h);
  // sconces in perspective
  const sconce = (side, z) => { const p = wallPt(side, z, 0.58), s = p.s * 3.2, d = side === 'L' ? 1 : -1;
    ctx.fillStyle = '#7d6230'; ctx.fillRect(p.x - (d > 0 ? 0 : 4 * s), p.y - 9 * s, 4 * s, 18 * s);
    ctx.fillRect(p.x, p.y + 2 * s, d * 14 * s, 3 * s);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(p.x + d * 12 * s - 3 * s, p.y - 12 * s, 6 * s, 14 * s); return { x: p.x + d * 12 * s, y: p.y - 12 * s, s }; };
  const sNear = sconce('L', 0.75); const sMid = sconce('R', 3.4); const sFar = sconce('L', 7);
  // ghost runner
  const gp = floorPt(0.45, 4.2), gs = gp.s * 3.6;
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#7fd6ff';
  ctx.beginPath(); ctx.arc(gp.x, gp.y - 52 * gs, 7 * gs, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(gp.x - 9 * gs, gp.y - 44 * gs); ctx.lineTo(gp.x + 9 * gs, gp.y - 44 * gs); ctx.lineTo(gp.x + 12 * gs, gp.y - 12 * gs); ctx.lineTo(gp.x - 12 * gs, gp.y - 12 * gs); ctx.fill();
  ctx.fillRect(gp.x - 8 * gs, gp.y - 12 * gs, 5 * gs, 12 * gs); ctx.fillRect(gp.x + 4 * gs, gp.y - 14 * gs, 5 * gs, 10 * gs);
  ctx.restore();
  // hand + chamberstick
  const fx = 248, fy = 600;
  ctx.save();
  ctx.fillStyle = '#1b1210'; ctx.beginPath(); ctx.moveTo(w + 10, h); ctx.lineTo(w + 10, 700); ctx.quadraticCurveTo(330, 735, 300, 790); ctx.lineTo(320, h); ctx.fill(); // sleeve
  const bg = ctx.createLinearGradient(170, 0, 330, 0); bg.addColorStop(0, '#6e5020'); bg.addColorStop(0.4, '#e0b45a'); bg.addColorStop(1, '#6e5020');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(fx, 752, 82, 22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a6526'; ctx.beginPath(); ctx.ellipse(fx, 744, 70, 15, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c99a42'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(fx + 92, 758, 16, 0, TAU); ctx.stroke(); // handle ring
  candle(ctx, fx, 610, 40, 136, { curl: 0 });
  const sk = ctx.createLinearGradient(280, 0, 340, 0); sk.addColorStop(0, '#d49a6c'); sk.addColorStop(1, '#8a5a3a');
  ctx.fillStyle = sk; for (let i = 0; i < 4; i++) { rr(ctx, 300 + i * 4, 734 + i * 13, 44, 14, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(342, 790, 34, 40, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
  darkness(ctx, w, h, [{ x: fx, y: fy, r: 420, core: 0.12, mid: 0.85 }, { x: gp.x, y: gp.y - 30 * gs, r: 50, core: 0.2 }], 0.96);
  // fog toward the end
  glow(ctx, VP.x, VP.y, 70, '120,200,255', 0.10);
  glow(ctx, gp.x, gp.y - 30 * gs, 40, '120,210,255', 0.45);
  flame(ctx, gp.x + 9 * gs, gp.y - 46 * gs, 1.4, { h: 6, cols: ['#3fb8ff', '#7fd6ff', '#cdf0ff', '#fff'], glowRgb: '120,210,255', blue: false });
  glow(ctx, fx, fy, 260, '255,140,60', 0.22);
  flame(ctx, fx, fy, 10, { h: 46, lean: -9, glowR: 8, glowA: 0.5 });
  // draft particles streaming out of the door, across the corridor
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const z = 1.6 + R() * 0.7, hf = 0.08 + R() * 0.5; const a = wallPt('R', z, hf); const len = 60 + R() * 120;
    const g = ctx.createLinearGradient(a.x, 0, a.x - len, 0); g.addColorStop(0, 'rgba(190,220,255,0)'); g.addColorStop(0.25, 'rgba(190,220,255,.55)'); g.addColorStop(1, 'rgba(190,220,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 0.8 + R() * 1.6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - len, a.y + (R() - 0.5) * 8); ctx.stroke();
  }
  ctx.restore();
  // swipe-to-light timing ring on the near sconce
  ctx.save(); ctx.strokeStyle = 'rgba(255,200,110,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sNear.x, sNear.y, 30, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sNear.x, sNear.y, 30, -Math.PI / 2, -Math.PI / 2 + TAU * 0.72); ctx.stroke();
  ctx.restore();
  rr(ctx, sNear.x + 38, sNear.y - 14, 86, 28, 14); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
  ctx.font = '800 12px Inter'; ctx.fillStyle = '#ffc46b'; ctx.textAlign = 'center'; ctx.fillText('← SWIPE', sNear.x + 81, sNear.y + 4.5);
  // ghost label
  rr(ctx, gp.x - 40, gp.y - 92 * gs - 10, 80, 22, 11); ctx.fillStyle = 'rgba(30,90,130,.6)'; ctx.fill();
  ctx.font = '700 11px Inter'; ctx.fillStyle = '#bfeaff'; ctx.fillText('BEST  −1.2 s', gp.x, gp.y - 92 * gs + 5);
  // HUD
  ctx.font = '600 26px "JetBrains Mono"'; ctx.fillStyle = '#fff'; ctx.fillText('0:42.18', w / 2, 64);
  ctx.font = '700 11px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText('ROOM 3 / 8  ·  SPLIT +0.4', w / 2, 86); ctx.letterSpacing = '0px';
  pauseBtn(ctx, w - 38, 58);
  // flame strength arc (bottom-left)
  ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(52, h - 64, 26, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
  ctx.strokeStyle = '#ff9a2e'; ctx.beginPath(); ctx.arc(52, h - 64, 26, Math.PI * 0.75, Math.PI * 1.8); ctx.stroke();
  flame(ctx, 52, h - 60, 4, { h: 15, glow: false });
}

function p4Ad(ctx, w, h) {
  resultsScreen(ctx, w, h, {
    bg: (c) => { p4Corridor(c, w, h); c.fillStyle = 'rgba(6,4,4,.86)'; c.fillRect(0, 0, w, h); },
    head: 'Snuffed in Room 3', headFont: '700 32px Caladea', fg: '#f2ece4', muted: 'rgba(242,236,228,.55)', headY: 110,
    sub: 'Your ghost was 1.2 s ahead',
    hero: (c) => {
      const rows = [['YOU', 0.62, '#ff9a2e'], ['BEST GHOST', 0.71, '#7fd6ff'], ['FRIEND · MIRA', 0.8, '#b38cff']];
      rows.forEach(([n, v, col], i) => { const y = 180 + i * 46;
        c.textAlign = 'left'; c.font = '700 11px Inter'; c.letterSpacing = '1.5px'; c.fillStyle = 'rgba(242,236,228,.6)'; c.fillText(n, 36, y); c.letterSpacing = '0px';
        rr(c, 36, y + 10, w - 72, 10, 5); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
        rr(c, 36, y + 10, (w - 72) * v, 10, 5); c.fillStyle = col; c.fill(); });
      c.textAlign = 'center'; c.font = '500 12px Inter'; c.fillStyle = 'rgba(242,236,228,.5)'; c.fillText('progress through the manor', w / 2, 330);
    },
    statsY: 395, stats: [['0:42.18', 'TIME'], ['3 / 8', 'ROOMS'], ['14', 'SCONCES']],
    cardY: 446, card: ['#ffb347', '#d9581c'], cardGlow: 'rgba(255,120,40,.45)', cardFg: '#1d0b02',
    cardTitle: 'Relight at last sconce', cardSub: 'Short ad · keeps your run & splits',
    second: 'Restart Room 1', third: 'Ghost board', line: 'rgba(242,236,228,.25)',
    extra: (c) => { adTag(c, w / 2, 712, 'INTERSTITIAL · BETWEEN ROOMS, MAX 1 / 4 MIN', 'center'); },
  });
}

const P4 = {
  n: 4, name: 'Manor Ghost Run', titleFont: '700 46px Caladea',
  tag: 'First-person corridor sprint. Race your own ghost through a haunted manor.',
  theme: { fg: '#efe9e2', muted: 'rgba(239,233,226,.6)', accent: '#7fd6ff', rule: 'rgba(255,255,255,.12)', chipBg: 'rgba(255,255,255,.04)' },
  bg: (c) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e1416'); g.addColorStop(1, '#050606'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(c, 1200, 400, 600, '120,210,255', 0.05); },
  rows: [
    ['Look', 'Pseudo-3D gothic manor. Your own hand and candle fill the frame; heavy fog swallows the corridor.'],
    ['Controls', 'Swipe ←/→ to dodge door drafts. Swipe toward a sconce as you pass it to light it, timed by a ring.'],
    ['Signature rule', 'Ghost racing: your best run, or a friend\'s, runs ahead holding a pale blue candle. Split times per room.'],
    ['The "race"', 'A real race. Time trials against ghosts, room by room, 8 rooms per manor.'],
    ['Ads', 'Rewarded "Relight at last sconce". Interstitial between rooms, max 1 every 4 min.'],
    ['Risk', 'Highest art and engineering cost. Async ghosts need a backend (or local-only ghosts for v1).'],
  ],
  chips: [['BUILD', 'LARGE'], ['AUDIENCE', 'TEEN / ADULT']],
  game: p4Game, ad: p4Ad,
};
