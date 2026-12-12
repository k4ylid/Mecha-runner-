// P5 — Neon Wick: hyper-casual light & geometry
function neon(ctx, col, blur, fn) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.strokeStyle = col; fn(); ctx.restore(); }

function p5Game(ctx, w, h) {
  ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(80,110,200,.07)'; ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 10; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // winding corridor walls
  const ys = [], L = [];
  for (let y = -20; y <= h + 40; y += 60) { ys.push(y); L.push(40 + Math.sin(y * 0.008) * 40 + Math.sin(y * 0.021) * 14); }
  const width = (y) => 230 - Math.sin(y * 0.012 + 1) * 40;
  for (const side of [0, 1]) neon(ctx, '#9b5cff', 16, () => {
    ctx.lineWidth = 3; ctx.beginPath();
    ys.forEach((y, i) => { const x = side ? L[i] + width(y) : L[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
  });
  // purple blocks (obstacles)
  neon(ctx, '#ff3ea5', 14, () => { ctx.lineWidth = 2.5; ctx.save(); ctx.translate(232, 236); ctx.rotate(0.6); ctx.strokeRect(-16, -16, 32, 32); ctx.restore();
    ctx.save(); ctx.translate(120, 468); ctx.rotate(0.2); ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.stroke(); ctx.restore(); });
  // drafts: cyan sine bands with chevrons
  const band = (y0, dir) => {
    for (let k = 0; k < 3; k++) neon(ctx, '#38e8ff', 12, () => {
      ctx.globalAlpha = 0.85 - k * 0.25; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x <= w; x += 4) { const y = y0 + k * 9 + Math.sin(x * 0.05 + k + dir) * 6; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    });
    ctx.save(); ctx.fillStyle = '#38e8ff'; ctx.font = '800 16px Inter'; ctx.globalAlpha = 0.9; ctx.textAlign = 'center';
    for (let x = 40; x < w; x += 90) ctx.fillText(dir > 0 ? '›››' : '‹‹‹', x, y0 - 10);
    ctx.restore();
  };
  band(150, 1); band(380, -1);
  // rings: lit (behind) & unlit (ahead)
  const ring = (x, y, lit) => {
    if (lit) { glow(ctx, x, y, 40, '255,140,40', 0.5); neon(ctx, '#ff8a1f', 18, () => { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = '#ffe3b0'; ctx.fill(); }
    else { ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.stroke(); ctx.restore(); }
  };
  ring(128, 732, true); ring(250, 690, true); ring(196, 300, false); ring(150, 215, false); ring(260, 520, false);
  // trail
  ctx.save(); ctx.lineCap = 'round';
  const tp = [[196, 612], [228, 650], [250, 690], [196, 724], [128, 732], [86, 790], [66, 830]];
  for (let i = 0; i < tp.length - 1; i++) { ctx.strokeStyle = `rgba(255,138,31,${Math.max(0.08, 0.7 - i * 0.11)})`; ctx.lineWidth = Math.max(2, 12 - i * 1.6); ctx.shadowColor = '#ff8a1f'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(...tp[i]); ctx.lineTo(...tp[i + 1]); ctx.stroke(); }
  ctx.restore();
  // player flame + size ring (bigger flame = bigger hitbox)
  ctx.save(); ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(255,200,140,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(196, 594, 34, 0, TAU); ctx.stroke(); ctx.restore();
  flame(ctx, 196, 604, 12, { h: 40, cols: ['#ff5a14', '#ff8a1f', '#ffd36b', '#ffffff'], glowR: 9, glowA: 0.6, blue: false });
  // score
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '800 64px "Inter Display"'; ctx.fillText('1,284', w / 2, 112);
  ctx.font = '800 20px Inter'; ctx.fillStyle = '#ff8a1f'; ctx.fillText('×4', w / 2, 140);
  ctx.font = '800 16px Inter'; ctx.fillStyle = '#ffd36b'; ctx.fillText('+40', 284, 668);
  ctx.font = '600 12px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillText('DRAG ANYWHERE', w / 2, h - 34); ctx.letterSpacing = '0px';
}

function p5Ad(ctx, w, h) {
  ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, w, h);
  glow(ctx, w / 2, 340, 260, '255,120,40', 0.12);
  ctx.textAlign = 'center';
  ctx.font = '700 12px Inter'; ctx.letterSpacing = '4px'; ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillText('SCORE', w / 2, 130); ctx.letterSpacing = '0px';
  ctx.font = '800 88px "Inter Display"'; ctx.fillStyle = '#fff'; ctx.fillText('1,284', w / 2, 210);
  ctx.font = '700 14px Inter'; ctx.fillStyle = '#ff8a1f'; ctx.fillText('BEST 2,050  ·  RINGS 31', w / 2, 240);
  // second wind ring button with countdown arc
  const cx = w / 2, cy = 420;
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, TAU); ctx.stroke();
  neon(ctx, '#ff8a1f', 20, () => { ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, 92, -Math.PI / 2, -Math.PI / 2 + TAU * 0.66); ctx.stroke(); });
  ctx.beginPath(); ctx.arc(cx, cy, 72, 0, TAU); const g = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy, 72);
  g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff5a14'); ctx.fillStyle = g; ctx.shadowColor = '#ff8a1f'; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
  playIcon(ctx, cx + 4, cy - 12, 30, '#1d0b02');
  ctx.font = '800 15px Inter'; ctx.fillStyle = '#1d0b02'; ctx.fillText('SECOND WIND', cx, cy + 32);
  adTag(ctx, cx, cy - 112, 'REWARDED · OPT-IN', 'center');
  ctx.font = '500 13px Inter'; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText('Keep your ×4 multiplier · ad plays first', cx, cy + 128);
  ctx.font = '700 16px Inter'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('Tap anywhere to restart', cx, 640);
  adTag(ctx, cx, 700, 'INTERSTITIAL · ~EVERY 3 MIN OF PLAY, AFTER A DEATH', 'center');
  ctx.font = '500 12px Inter'; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('No banners anywhere · keeps the screen pure', cx, 730);
}

const P5 = {
  n: 5, name: 'Neon Wick', titleFont: '800 50px "Inter Display"',
  tag: 'Hyper-casual. One thumb, pure light and geometry.',
  theme: { fg: '#eef0ff', muted: 'rgba(238,240,255,.55)', accent: '#38e8ff', rule: 'rgba(255,255,255,.1)', chipBg: 'rgba(255,255,255,.03)' },
  bg: (c) => { c.fillStyle = '#05060d'; c.fillRect(0, 0, W, H); glow(c, 1180, 480, 560, '155,92,255', 0.08); glow(c, 760, 600, 400, '56,232,255', 0.05); },
  rows: [
    ['Look', 'Black canvas, neon orange flame, cyan drafts, violet walls. Readable in sunlight, tiny download size.'],
    ['Controls', 'Drag to move. That\'s it.'],
    ['Signature rule', 'Each ring you light makes the flame bigger: more points, but a bigger target for drafts. Risk and reward in one rule.'],
    ['The "race"', 'Endless score chase with ×multiplier chains for lighting rings back-to-back.'],
    ['Ads', 'Rewarded "Second Wind". Interstitial about every 3 min of play, only after a death. No banners.'],
    ['Risk', 'Shallow identity: easy to clone and hard to build a brand on. Strongest ads per install, weakest long-term retention.'],
  ],
  chips: [['BUILD', 'SMALL'], ['AUDIENCE', 'MASS CASUAL']],
  game: p5Game, ad: p5Ad,
};
