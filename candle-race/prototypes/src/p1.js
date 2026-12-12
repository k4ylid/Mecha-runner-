// P1 — Ember Noir: top-down survival runner
function stoneWall(ctx, x, y, w, h) {
  ctx.fillStyle = '#26252b'; ctx.fillRect(x, y, w, h);
  for (let yy = y, row = 0; yy < y + h; yy += 26, row++) {
    for (let xx = x - (row % 2) * 14; xx < x + w; xx += 28) {
      const s = R() * 16 - 8;
      ctx.fillStyle = `rgb(${46 + s},${45 + s},${52 + s})`;
      rr(ctx, xx + 1.5, yy + 1.5, 25, 23, 3); ctx.fill();
    }
  }
}

function sconceTop(ctx, x, y, side, lit) {
  const d = side === 'L' ? 1 : -1;
  ctx.fillStyle = '#6b5326'; rr(ctx, x - (d > 0 ? 6 : 0), y - 14, 6, 28, 2); ctx.fill(); // wall plate
  ctx.strokeStyle = '#8a6a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * 14, y); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + d * 16, y, 7, 0, TAU); ctx.fillStyle = '#9b7a35'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + d * 16, y, 3.5, 0, TAU); ctx.fillStyle = lit ? '#fff1c8' : '#cbbd9d'; ctx.fill();
}

function p1Game(ctx, w, h) {
  ctx.fillStyle = '#3b2717'; ctx.fillRect(0, 0, w, h);
  const pw = 36;
  for (let x = 44, i = 0; x < 332; x += pw, i++) {
    const s = R() * 16 - 8;
    ctx.fillStyle = `rgb(${88 + s},${58 + s * 0.7},${34 + s * 0.5})`; ctx.fillRect(x, 0, pw, h);
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + pw - 2, 0, 2, h);
    for (let y = (i % 3) * 95; y < h; y += 285) ctx.fillRect(x, y, pw - 2, 2);
    ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      const gx = x + 5 + R() * (pw - 12); ctx.beginPath(); ctx.moveTo(gx, 0);
      for (let y = 0; y < h; y += 30) ctx.lineTo(gx + Math.sin(y * 0.02 + k * 3) * 2.2, y); ctx.stroke();
    }
  }
  // rug
  ctx.fillStyle = '#5c171d'; ctx.fillRect(84, 430, 208, 150);
  ctx.strokeStyle = '#b8893c'; ctx.lineWidth = 3; ctx.strokeRect(94, 440, 188, 130);
  ctx.lineWidth = 1.5; ctx.strokeRect(104, 450, 168, 110);
  ctx.beginPath(); ctx.moveTo(188, 462); ctx.lineTo(250, 505); ctx.lineTo(188, 548); ctx.lineTo(126, 505); ctx.closePath(); ctx.stroke();
  // table + chairs (obstacles)
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#4a2c17'; rr(ctx, 212, 150, 86, 104, 6); ctx.fill();
  ctx.fillStyle = '#3a2211'; rr(ctx, 120, 196, 40, 40, 5); ctx.fill();
  ctx.fillStyle = '#3e2a1a'; rr(ctx, 64, 640, 70, 48, 4); ctx.fill(); // trunk
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,220,170,.12)'; ctx.lineWidth = 1;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(216, 160 + k * 20); ctx.lineTo(294, 160 + k * 20); ctx.stroke(); }
  ctx.fillStyle = '#d8c9a8'; ctx.beginPath(); ctx.ellipse(250, 190, 12, 8, 0, 0, TAU); ctx.fill(); // book/plate
  ctx.fillStyle = '#2b190d'; ctx.fillRect(64, 662, 70, 4);
  stoneWall(ctx, 0, 0, 44, h); stoneWall(ctx, 332, 0, 44, h);
  const sh = ctx.createLinearGradient(44, 0, 64, 0); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.fillRect(44, 0, 20, h);
  const sh2 = ctx.createLinearGradient(332, 0, 312, 0); sh2.addColorStop(0, 'rgba(0,0,0,.55)'); sh2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh2; ctx.fillRect(312, 0, 20, h);
  // crack in wall (draft source)
  ctx.strokeStyle = '#050506'; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(40, 312); ctx.lineTo(34, 322); ctx.lineTo(42, 332); ctx.lineTo(36, 344); ctx.lineTo(43, 356); ctx.stroke();
  // sconces
  sconceTop(ctx, 44, 770, 'L', true); sconceTop(ctx, 332, 600, 'R', true);
  sconceTop(ctx, 44, 470, 'L', false); sconceTop(ctx, 332, 120, 'R', false);
  // player
  const px = 190, py = 664;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(px - 6, py + 18, 24, 14, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3c2f4d'; ctx.beginPath(); ctx.ellipse(px, py, 22, 15, 0, 0, TAU); ctx.fill(); // shoulders/cloak
  ctx.fillStyle = '#2d2338'; ctx.beginPath(); ctx.ellipse(px, py + 10, 20, 12, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#3c2f4d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px + 14, py - 4); ctx.lineTo(px + 16, py - 34); ctx.stroke(); // arm forward
  ctx.fillStyle = '#2a1d14'; ctx.beginPath(); ctx.arc(px, py - 2, 10, 0, TAU); ctx.fill(); // head (hair)
  ctx.fillStyle = '#d6a77d'; ctx.beginPath(); ctx.arc(px + 16, py - 36, 4, 0, TAU); ctx.fill(); // hand
  ctx.fillStyle = '#b58e3c'; ctx.beginPath(); ctx.arc(px + 16, py - 42, 7, 0, TAU); ctx.fill();
  ctx.fillStyle = '#efe2c4'; ctx.beginPath(); ctx.arc(px + 16, py - 42, 3.6, 0, TAU); ctx.fill();
  const fx = px + 16, fy = py - 44;
  darkness(ctx, w, h, [
    { x: fx, y: fy - 6, r: 200, core: 0.3 },
    { x: 60, y: 770, r: 115, core: 0.2 },
    { x: 316, y: 600, r: 115, core: 0.2 },
  ], 0.9);
  glow(ctx, fx, fy - 8, 140, '255,140,50', 0.33);
  glow(ctx, 60, 766, 80, '255,140,50', 0.35); glow(ctx, 316, 596, 80, '255,140,50', 0.35);
  flame(ctx, fx, fy, 3.6, { h: 15, lean: 3, glowR: 6 });
  flame(ctx, 60, 766, 3, { h: 12, glowR: 6 }); flame(ctx, 316, 596, 3, { h: 12, glowR: 6 });
  // draft: cold-light telegraph, readable even outside the candle radius
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const y0 = 316 + i * 7, len = 170 + R() * 110;
    const g = ctx.createLinearGradient(44, 0, 44 + len, 0);
    g.addColorStop(0, 'rgba(170,205,255,.75)'); g.addColorStop(1, 'rgba(170,205,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 1 + R() * 2.2; ctx.beginPath(); ctx.moveTo(46, y0);
    for (let x = 46; x < 44 + len; x += 6) ctx.lineTo(x, y0 + Math.sin(x * 0.045 + i) * (4 + (x - 44) * 0.03));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(170,205,255,.5)'; ctx.lineWidth = 1.5;
  [[150, 326], [215, 340], [262, 318]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 6, 0.5, 5.4); ctx.stroke(); });
  ctx.restore();
  // next-sconce target hint
  ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,190,90,.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(60, 470, 20, 0, TAU); ctx.stroke(); ctx.restore();
  // chain popup
  ctx.font = '800 15px Inter'; ctx.fillStyle = '#ffcf7a'; ctx.textAlign = 'center'; ctx.fillText('+1 · CHAIN ×3', 268, 570);
  // HUD
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff3e0'; ctx.font = '800 28px Inter'; ctx.fillText('248', 22, 64);
  ctx.font = '600 13px Inter'; ctx.fillStyle = 'rgba(255,243,224,.6)'; ctx.fillText('m   ·   BEST 530', 80, 63);
  // wax meter
  rr(ctx, 22, 80, 170, 9, 5); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
  const mg = ctx.createLinearGradient(22, 0, 140, 0); mg.addColorStop(0, '#ff6a1f'); mg.addColorStop(1, '#ffd36b');
  rr(ctx, 22, 80, 118, 9, 5); ctx.fillStyle = mg; ctx.fill();
  ctx.font = '700 10px Inter'; ctx.letterSpacing = '1.5px'; ctx.fillStyle = 'rgba(255,243,224,.55)'; ctx.fillText('WAX 0:38', 200, 89); ctx.letterSpacing = '0px';
  pauseBtn(ctx, w - 38, 60);
  rr(ctx, w / 2 - 82, h - 58, 164, 30, 15); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '600 12px Inter'; ctx.fillStyle = 'rgba(255,243,224,.7)'; ctx.fillText('HOLD  ·  cup the flame', w / 2, h - 38);
}

function p1Ad(ctx, w, h) {
  resultsScreen(ctx, w, h, {
    bg: (c) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120c08'); g.addColorStop(1, '#050403'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      glow(c, w / 2, 300, 170, '255,120,40', 0.12);
    },
    head: 'The flame went out', headFont: '700 34px Caladea', fg: '#fff3e0', muted: 'rgba(255,243,224,.55)', headY: 116,
    sub: 'A draft caught you at 412 m',
    hero: (c) => {
      c.fillStyle = '#7a5b27'; c.beginPath(); c.ellipse(w / 2, 352, 52, 12, 0, 0, TAU); c.fill();
      c.fillStyle = '#a47c35'; c.beginPath(); c.ellipse(w / 2, 348, 46, 9, 0, 0, TAU); c.fill();
      candle(c, w / 2, 236, 30, 112, { curl: 5 });
      smoke(c, w / 2 + 5, 224, 70, '210,205,200', 0.4);
    },
    statsY: 418, stats: [['412 m', 'DISTANCE'], ['9', 'SCONCES'], ['530 m', 'BEST']],
    card: ['#ffb347', '#ff6a1f'], cardGlow: 'rgba(255,120,40,.5)', cardFg: '#1d0f04',
    cardTitle: 'Relight & keep running', cardSub: 'Watch a short ad · once per run',
    second: 'Run again', line: 'rgba(255,243,224,.25)',
    banner: 'Banner shows on results & menus only — never in a run',
  });
}

const P1 = {
  n: 1, name: 'Ember Noir', titleFont: '700 48px Caladea',
  tag: 'Top-down survival runner. Your light is your life bar.',
  theme: { fg: '#f4e9dc', muted: 'rgba(244,233,220,.6)', accent: '#ff9a3c', rule: 'rgba(255,255,255,.12)', chipBg: 'rgba(255,255,255,.04)' },
  bg: (c) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1a110b'); g.addColorStop(1, '#070504'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(c, 1200, 500, 600, '255,120,40', 0.07); },
  rows: [
    ['Look', 'Moody painterly realism. Warm amber on near-black, wood and stone, soft volumetric glow.'],
    ['Controls', 'Drag thumb to steer. Hold anywhere to cup the flame: slower, but drafts can\'t touch it.'],
    ['Signature rule', 'Flame = health + vision radius. Drafts shrink it; lighting a sconce refills it and leaves that stretch lit.'],
    ['The "race"', 'Against the wax. The candle burns down; every sconce buys seconds.'],
    ['Ads', 'Rewarded "Relight" once per run. Banner on results only. Interstitial max 1 per 3 runs, none in session 1.'],
    ['Risk', 'Darkness on cheap LCD screens at low brightness: needs a brightness/contrast slider and draft telegraphs that glow.'],
  ],
  chips: [['BUILD', 'MEDIUM'], ['AUDIENCE', 'BROAD 13+']],
  game: p1Game, ad: p1Ad,
};
