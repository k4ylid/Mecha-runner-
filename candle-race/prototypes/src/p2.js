// P2 — Paper Theatre: side-scrolling papercut stage
function paperLayer(ctx, fill, pathFn, blur = 14) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = blur; ctx.shadowOffsetY = 5;
  ctx.fillStyle = fill; ctx.beginPath(); pathFn(ctx); ctx.fill('evenodd'); ctx.restore();
}

function runner(ctx, x, y, col) { // y = feet line; silhouette mid-stride holding candle forward
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x, y - 52); ctx.lineTo(x + 18, y - 26); ctx.lineTo(x + 14, y - 2); ctx.stroke(); // front leg
  ctx.beginPath(); ctx.moveTo(x - 2, y - 52); ctx.lineTo(x - 16, y - 30); ctx.lineTo(x - 34, y - 22); ctx.stroke(); // back leg
  ctx.beginPath(); ctx.moveTo(x - 10, y - 52); ctx.lineTo(x - 14, y - 98); ctx.lineTo(x + 6, y - 102); ctx.lineTo(x + 8, y - 52); ctx.closePath(); ctx.fill(); // torso
  ctx.beginPath(); ctx.moveTo(x - 6, y - 96); ctx.quadraticCurveTo(x - 30, y - 98, x - 48, y - 88); ctx.lineTo(x - 40, y - 82); ctx.quadraticCurveTo(x - 26, y - 90, x - 6, y - 88); ctx.fill(); // scarf
  ctx.beginPath(); ctx.arc(x - 2, y - 114, 12, 0, TAU); ctx.fill(); // head
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, y - 94); ctx.lineTo(x + 22, y - 82); ctx.lineTo(x + 40, y - 88); ctx.stroke(); // candle arm
  ctx.beginPath(); ctx.moveTo(x - 6, y - 94); ctx.lineTo(x - 22, y - 74); ctx.lineTo(x - 12, y - 62); ctx.stroke(); // back arm
  ctx.fillRect(x + 36, y - 106, 8, 16); // candle
  ctx.restore();
}

function p2Game(ctx, w, h) {
  const floor = 612;
  let g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#26306a'); g.addColorStop(1, '#0d1130');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // moon seen through the window
  glow(ctx, 248, 210, 140, '180,200,255', 0.35);
  ctx.beginPath(); ctx.arc(250, 205, 34, 0, TAU); ctx.fillStyle = '#e9eeff'; ctx.fill();
  // wall with arched window (evenodd cut-out)
  paperLayer(ctx, '#1c2558', (c) => {
    c.rect(0, 0, w, floor);
    c.moveTo(176, 380); c.lineTo(176, 210); c.arc(238, 210, 62, Math.PI, 0); c.lineTo(300, 380); c.closePath();
  });
  // window frame + open shutter
  ctx.strokeStyle = '#141b45'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(238, 148); ctx.lineTo(238, 380); ctx.moveTo(176, 270); ctx.lineTo(300, 270); ctx.stroke();
  paperLayer(ctx, '#151c48', (c) => { c.moveTo(300, 150); c.lineTo(352, 176); c.lineTo(352, 372); c.lineTo(300, 380); c.closePath(); }, 10);
  // pillars with sconces (mid layer)
  paperLayer(ctx, '#121940', (c) => {
    for (const px of [22, 328]) { c.rect(px, 120, 30, floor - 120); c.rect(px - 8, 110, 46, 16); c.rect(px - 8, floor - 22, 46, 22); }
    c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 60); for (let x = w; x >= 0; x -= 47) c.quadraticCurveTo(x - 23, 100, x - 47, 60); c.lineTo(0, 0);
  });
  // sconces
  const sconce = (x, lit) => {
    ctx.fillStyle = '#0a0f2a'; ctx.beginPath(); ctx.moveTo(x - 14, 430); ctx.lineTo(x + 14, 430); ctx.lineTo(x + 6, 448); ctx.lineTo(x - 6, 448); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 3, 448, 6, 18); ctx.fillStyle = lit ? '#f4e6c8' : '#59618f'; ctx.fillRect(x - 4, 414, 8, 16);
    if (lit) flame(ctx, x, 408, 3.5, { h: 14, glowR: 14, glowA: 0.55 });
  };
  sconce(37, true); sconce(343, false);
  // floor / foreground paper with scalloped edge
  paperLayer(ctx, '#070a1d', (c) => {
    c.moveTo(0, floor); for (let x = 0; x < w; x += 24) c.quadraticCurveTo(x + 12, floor - 7, x + 24, floor);
    c.lineTo(w, h); c.lineTo(0, h); c.closePath();
  }, 18);
  // crate obstacle
  paperLayer(ctx, '#070a1d', (c) => {
    c.rect(248, floor - 46, 50, 46); c.moveTo(254, floor - 40); c.lineTo(292, floor - 40); c.lineTo(292, floor - 6); c.lineTo(254, floor - 6); c.closePath();
  }, 8);
  ctx.strokeStyle = '#070a1d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(254, floor - 40); ctx.lineTo(292, floor - 6); ctx.stroke();
  // draft ribbons (paper strips) pouring from window
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); const y0 = 300 + i * 16;
    ctx.moveTo(250, y0);
    ctx.bezierCurveTo(190, y0 + 40 + i * 8, 260, 470 + i * 10, 150 - i * 10, 520 + i * 12);
    ctx.bezierCurveTo(90, 545 + i * 10, 60, 520, 0, 540 + i * 14);
    ctx.strokeStyle = `rgba(214,228,255,${0.55 - i * 0.07})`; ctx.lineWidth = 7 - i; ctx.lineCap = 'butt'; ctx.setLineDash([26, 6]); ctx.stroke();
  }
  ctx.setLineDash([]);
  // runner
  runner(ctx, 104, floor, '#03040c');
  // wax drops arc over crate
  [[196, 520], [228, 500], [262, 494], [296, 500]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.quadraticCurveTo(x + 7, y, x, y + 6); ctx.quadraticCurveTo(x - 7, y, x, y - 9);
    ctx.fillStyle = '#ffc46b'; ctx.fill(); glow(ctx, x, y, 16, '255,180,80', 0.35);
  });
  // candle light: warm rim on the paper
  glow(ctx, 144, 500, 230, '255,140,60', 0.32);
  flame(ctx, 144, 506, 3.8, { h: 16, lean: -5, glowR: 10, glowA: 0.6 });
  glow(ctx, 37, 400, 120, '255,140,60', 0.22);
  ctx.save(); ctx.globalAlpha = 1; noise(ctx, w, h, 0.05); ctx.restore();
  // thumb zones
  ctx.fillStyle = 'rgba(255,255,255,.035)'; rr(ctx, 14, 660, 168, 120, 22); ctx.fill(); rr(ctx, 194, 660, 168, 120, 22); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '700 12px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = 'rgba(214,228,255,.55)';
  ctx.fillText('TAP · JUMP', 98, 726); ctx.fillText('HOLD · SHIELD', 278, 726); ctx.letterSpacing = '0px';
  // HUD
  ctx.font = 'italic 700 16px Caladea'; ctx.fillStyle = '#e8d9b8'; ctx.fillText('Act II  ·  Scene 3', w / 2, 56);
  ctx.font = '600 22px "JetBrains Mono"'; ctx.fillStyle = '#fff'; ctx.fillText('0:27.4', w / 2, 84);
  for (let i = 0; i < 3; i++) star(ctx, w / 2 - 22 + i * 22, 106, 7, i < 2 ? '#ffc46b' : 'rgba(255,255,255,.25)');
  ctx.textAlign = 'left'; ctx.font = '800 18px Inter'; ctx.fillStyle = '#ffc46b'; ctx.fillText('46', 44, 66);
  ctx.beginPath(); ctx.moveTo(30, 50); ctx.quadraticCurveTo(38, 60, 30, 68); ctx.quadraticCurveTo(22, 60, 30, 50); ctx.fill();
  pauseBtn(ctx, w - 38, 60);
}

function star(ctx, x, y, r, col) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

function curtains(ctx, w, h) {
  ctx.fillStyle = '#0b0a14'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sp = ctx.createRadialGradient(w / 2, 300, 10, w / 2, 330, 260); sp.addColorStop(0, 'rgba(255,220,160,.25)'); sp.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = sp; ctx.fillRect(0, 0, w, h); ctx.restore();
  for (const side of [0, 1]) {
    for (let i = 0; i < 6; i++) {
      const x0 = side ? w - 70 + i * 12 : i * 12; const g = ctx.createLinearGradient(x0, 0, x0 + 14, 0);
      g.addColorStop(0, '#4a0c14'); g.addColorStop(0.5, '#9b1d2a'); g.addColorStop(1, '#4a0c14');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 14, 0);
      ctx.quadraticCurveTo(x0 + 10 + (side ? -16 : 16), h * 0.6, x0 + 14, h); ctx.lineTo(x0, h); ctx.fill();
    }
  }
  const v = ctx.createLinearGradient(0, 0, 0, 60); v.addColorStop(0, '#7d1622'); v.addColorStop(1, '#4a0c14');
  ctx.fillStyle = v; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, 30);
  for (let x = w; x > 0; x -= 47) ctx.quadraticCurveTo(x - 23, 70, x - 47, 30); ctx.fill();
  ctx.fillStyle = '#d8a44a'; for (let x = 23; x < w; x += 47) { ctx.beginPath(); ctx.arc(x, 52, 3, 0, TAU); ctx.fill(); }
}

function p2Ad(ctx, w, h) {
  resultsScreen(ctx, w, h, {
    bg: curtains,
    head: 'Curtain Call', headFont: 'italic 700 38px Caladea', fg: '#f6ead2', muted: 'rgba(246,234,210,.6)', headY: 128,
    sub: 'Act II · Scene 3 cleared',
    hero: (c) => {
      for (let i = 0; i < 3; i++) star(c, w / 2 - 64 + i * 64, 236 - (i === 1 ? 16 : 0), i === 1 ? 30 : 24, i < 2 ? '#ffc46b' : 'rgba(255,255,255,.18)');
      c.font = '600 13px Inter'; c.fillStyle = 'rgba(246,234,210,.6)'; c.fillText('3rd star: finish under 0:38.0', w / 2, 300);
    },
    statsY: 380, stats: [['0:41.2', 'TIME'], ['46', 'WAX DROPS'], ['12/12', 'SCONCES']],
    cardY: 430, card: ['#ffd27a', '#e8952f'], cardGlow: 'rgba(255,180,80,.45)', cardFg: '#2a1404',
    cardTitle: 'Double your wax ×2', cardSub: '46 → 92 · short ad · buys costumes',
    second: 'Next Act  →', third: 'Replay scene', line: 'rgba(246,234,210,.3)',
    extra: (c) => {
      adTag(c, w / 2, 700, 'INTERSTITIAL · BEFORE EVERY 3RD ACT', 'center');
      c.font = '500 12px Inter'; c.fillStyle = 'rgba(246,234,210,.5)'; c.textAlign = 'center';
      c.fillText('Skippable after 5 s · never mid-scene', w / 2, 728);
    },
  });
}

const P2 = {
  n: 2, name: 'Paper Theatre', titleFont: 'italic 700 50px Caladea',
  tag: 'Side-scrolling papercut stage play, told in Acts and Scenes.',
  theme: { fg: '#ece6f7', muted: 'rgba(236,230,247,.6)', accent: '#ffc46b', rule: 'rgba(255,255,255,.12)', chipBg: 'rgba(255,255,255,.04)' },
  bg: (c) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1a2050'); g.addColorStop(1, '#090b1e'); c.fillStyle = g; c.fillRect(0, 0, W, H); noise(c, W, H, 0.035); },
  rows: [
    ['Look', 'Layered papercut silhouettes with drop shadows, indigo night, paper grain, warm candle rim-light.'],
    ['Controls', 'Two thumb zones: left tap = jump, right hold = shield the flame.'],
    ['Signature rule', 'Drafts have a source you can see: a window swings open or a door creaks a beat before the gust. Read the stage, then react.'],
    ['The "race"', 'Every Scene has a 3-star par time. Stars unlock new Acts.'],
    ['Ads', 'Rewarded "×2 wax" at the curtain call. Interstitial before every 3rd Act only. Nothing during play.'],
    ['Risk', 'Handmade levels cost content time. Plan ~40 scenes at launch, plus a procedural "Encore" endless mode.'],
  ],
  chips: [['BUILD', 'MEDIUM'], ['AUDIENCE', 'BROAD 10+']],
  game: p2Game, ad: p2Ad,
};
