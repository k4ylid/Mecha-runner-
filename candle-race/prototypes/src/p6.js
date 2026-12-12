// P6 — Little Wick: cozy storybook with a living-candle hero
function wick(ctx, x, y, o = {}) { // y = feet line
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 2, 26, 6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e9c48a';
  if (o.sleep) { ctx.beginPath(); ctx.ellipse(-10, -4, 9, 6, 0, 0, TAU); ctx.ellipse(12, -4, 9, 6, 0, 0, TAU); ctx.fill(); }
  else { ctx.save(); ctx.translate(-10, -10); ctx.rotate(0.5); rr(ctx, -5, -4, 10, 18, 5); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(10, -12); ctx.rotate(-0.7); rr(ctx, -5, -4, 10, 18, 5); ctx.fill(); ctx.restore(); }
  const g = ctx.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#f1d9ad'); g.addColorStop(0.4, '#fff7e6'); g.addColorStop(1, '#e6c48f');
  ctx.fillStyle = g; rr(ctx, -24, -84, 48, 74, [16, 16, 14, 14]); ctx.fill();
  ctx.fillStyle = '#fff7e6'; [[-14, 18], [2, 26], [15, 14]].forEach(([dx, l]) => { rr(ctx, dx - 4, -84, 9, l, 5); ctx.fill(); });
  if (!o.sleep) { ctx.strokeStyle = '#f1d9ad'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -48); ctx.lineTo(-36, -60); ctx.moveTo(22, -46); ctx.lineTo(34, -34); ctx.stroke(); }
  // face
  if (o.sleep) { ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-9, -54, 5, 0.2, Math.PI - 0.2); ctx.moveTo(14, -54); ctx.arc(9, -54, 5, 0.2, Math.PI - 0.2); ctx.stroke(); }
  else for (const ex of [-9, 9]) { ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.ellipse(ex, -54, 4.5, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.5, -56.5, 1.8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,120,120,.5)'; ctx.beginPath(); ctx.ellipse(-16, -44, 5, 3, 0, 0, TAU); ctx.ellipse(16, -44, 5, 3, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath();
  if (o.sleep) { ctx.arc(0, -40, 3, 0, TAU); } else ctx.arc(0, -44, 6, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -84); ctx.quadraticCurveTo(2, -90, o.sleep ? 5 : 0, -95); ctx.stroke();
  ctx.restore();
  if (!o.sleep) flame(ctx, x, y - 101, 7, { h: 26, lean: -4, glowR: 9, glowA: 0.55 });
}
function puff(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#e8f2ff'; ctx.shadowColor = 'rgba(160,200,255,.8)'; ctx.shadowBlur = 20;
  ctx.beginPath(); [[0, 0, 30], [26, -8, 22], [-26, -4, 22], [12, 18, 20], [-14, 16, 18], [30, 14, 16]].forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#3b4a6b'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-6, -2); ctx.moveTo(6, -2); ctx.lineTo(14, -6); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,170,.6)'; ctx.beginPath(); ctx.ellipse(-20, 8, 7, 5, 0, 0, TAU); ctx.ellipse(18, 8, 7, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3b4a6b'; ctx.beginPath(); ctx.ellipse(-2, 12, 5, 6, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function wallSconce(ctx, x, y, lit) {
  ctx.fillStyle = '#c99a42'; rr(ctx, x - 4, y - 4, 8, 34, 4); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 6, 18, 8, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#fff4dc'; rr(ctx, x - 7, y - 28, 14, 22, 5); ctx.fill();
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
  if (lit) { ctx.arc(x - 3, y - 19, 1.6, 0, TAU); ctx.moveTo(4.6 + x, y - 19); ctx.arc(x + 3, y - 19, 1.6, 0, TAU); ctx.moveTo(x - 3, y - 14); ctx.arc(x, y - 14, 3, 0.2, Math.PI - 0.2); }
  else { ctx.moveTo(x - 5, y - 18); ctx.lineTo(x - 1, y - 18); ctx.moveTo(x + 1, y - 18); ctx.lineTo(x + 5, y - 18); }
  ctx.stroke();
  if (lit) flame(ctx, x, y - 34, 4, { h: 15, glowR: 12, glowA: 0.5 });
  else { ctx.font = '800 14px Inter'; ctx.fillStyle = 'rgba(220,230,255,.85)'; ctx.textAlign = 'left'; ctx.fillText('z', x + 10, y - 34); ctx.font = '800 10px Inter'; ctx.fillText('z', x + 20, y - 44); }
}

function p6Room(ctx, w, h) {
  ctx.fillStyle = '#7a66a8'; ctx.fillRect(0, 0, w, 470);
  for (let y = 20, r = 0; y < 470; y += 40, r++) for (let x = (r % 2) * 20; x < w; x += 40) {
    ctx.fillStyle = '#8e7abb'; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; ctx.moveTo(x + Math.cos(a) * 6 + 3, y + Math.sin(a) * 6); ctx.arc(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 3, 0, TAU); } ctx.fill();
    ctx.fillStyle = '#f2c46b'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
  }
  // window with moon
  ctx.fillStyle = '#e9d6a8'; rr(ctx, 236, 120, 112, 150, 54); ctx.fill();
  ctx.fillStyle = '#25305e'; rr(ctx, 244, 128, 96, 134, 48); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(306, 168, 18, 0, TAU); ctx.fill();
  ctx.fillStyle = '#25305e'; ctx.beginPath(); ctx.arc(298, 162, 16, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e9d6a8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(292, 128); ctx.lineTo(292, 262); ctx.moveTo(244, 196); ctx.lineTo(340, 196); ctx.stroke();
  // picture frame
  ctx.fillStyle = '#c99a42'; rr(ctx, 70, 150, 92, 74, 6); ctx.fill(); ctx.fillStyle = '#9fd0c4'; ctx.fillRect(80, 160, 72, 54);
  ctx.fillStyle = '#6aa58e'; ctx.beginPath(); ctx.moveTo(80, 214); ctx.lineTo(108, 182); ctx.lineTo(128, 200); ctx.lineTo(152, 176); ctx.lineTo(152, 214); ctx.fill();
  // wainscot
  ctx.fillStyle = '#9a5f3c'; ctx.fillRect(0, 470, w, 140); ctx.fillStyle = '#b87449'; ctx.fillRect(0, 462, w, 12);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3; for (let x = 12; x < w; x += 92) { rr(ctx, x, 490, 76, 100, 8); ctx.stroke(); }
  // floor
  ctx.fillStyle = '#c4854e'; ctx.fillRect(0, 610, w, h - 610);
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; for (let y = 630; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.fillStyle = '#d65a5a'; rr(ctx, 30, 640, 316, 46, 23); ctx.fill(); ctx.fillStyle = '#5ab0a0'; rr(ctx, 44, 652, 288, 22, 11); ctx.fill();
}

function p6Game(ctx, w, h) {
  p6Room(ctx, w, h);
  // toy block obstacle
  ctx.fillStyle = '#5ab0a0'; rr(ctx, 228, 574, 40, 40, 6); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 22px Inter'; ctx.textAlign = 'center'; ctx.fillText('A', 248, 602);
  ctx.fillStyle = '#f2c46b'; rr(ctx, 236, 542, 30, 32, 6); ctx.fill();
  // stars to collect
  [[196, 520], [236, 496], [276, 504]].forEach(([x, y]) => star(ctx, x, y, 9, '#ffd84a'));
  darkness(ctx, w, h, [{ x: 120, y: 520, r: 230, core: 0.35 }, { x: 46, y: 390, r: 120, core: 0.3 }, { x: 306, y: 168, r: 90, core: 0.2 }], 0.7, '18,16,52');
  wallSconce(ctx, 46, 420, true); wallSconce(ctx, 190, 420, false);
  // puff blowing from the window
  puff(ctx, 292, 300, 0.9);
  ctx.save(); ctx.strokeStyle = 'rgba(232,242,255,.85)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const y = 318 + i * 30; ctx.beginPath(); ctx.moveTo(250, y); ctx.bezierCurveTo(220, y + 10, 190, y + 40 - i * 6, 160, y + 48 + i * 10);
    ctx.arc(160, y + 60 + i * 10, 12, -Math.PI / 2, Math.PI * 1.3, true); ctx.stroke(); }
  ctx.restore();
  wick(ctx, 120, 612);
  glow(ctx, 120, 500, 180, '255,170,80', 0.18);
  // HUD
  for (let i = 0; i < 3; i++) flame(ctx, 34 + i * 26, 64, 6, { h: 20, glowA: i < 2 ? 0.3 : 0, cols: i < 2 ? undefined : ['#5c5480', '#6a6290', '#7a72a0', '#8a82b0'], blue: false });
  rr(ctx, w / 2 - 70, 40, 140, 36, 18); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
  ctx.fillStyle = '#4a3a7a'; ctx.font = '800 14px Inter'; ctx.textAlign = 'center'; ctx.fillText('Night 4  ·  3 / 5 ☾', w / 2, 63);
  ctx.beginPath(); ctx.arc(w - 38, 58, 20, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
  ctx.fillStyle = '#4a3a7a'; ctx.fillRect(w - 45, 51, 5, 14); ctx.fillRect(w - 36, 51, 5, 14);
  rr(ctx, w / 2 - 110, h - 64, 220, 36, 18); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '700 13px Inter'; ctx.fillText('Tap to hop  ·  Hold to hide', w / 2, h - 41);
}

function p6Ad(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2f6e'); g.addColorStop(1, '#1d1838'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,240,200,${0.3 + R() * 0.5})`; ctx.beginPath(); ctx.arc(R() * w, R() * 300, R() * 1.8 + 0.5, 0, TAU); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 30px Inter'; ctx.fillText('Oh no!', w / 2, 112);
  ctx.font = '700 17px Inter'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText('A Puff blew Wick out', w / 2, 140);
  ctx.fillStyle = '#5a4a9a'; ctx.beginPath(); ctx.ellipse(w / 2, 372, 110, 22, 0, 0, TAU); ctx.fill();
  wick(ctx, w / 2, 366, { sleep: true });
  smoke(ctx, w / 2 + 4, 266, 70, '230,230,255', 0.5);
  ctx.font = '900 18px Inter'; ctx.fillStyle = 'rgba(220,230,255,.8)'; ctx.fillText('z', w / 2 + 44, 250); ctx.font = '900 13px Inter'; ctx.fillText('z', w / 2 + 58, 234);
  // big bubbly rewarded button
  const by = 440; rr(ctx, 36, by + 6, w - 72, 74, 37); ctx.fillStyle = '#c98a10'; ctx.fill();
  rr(ctx, 36, by, w - 72, 74, 37); ctx.fillStyle = '#ffd84a'; ctx.fill();
  ctx.beginPath(); ctx.arc(84, by + 37, 22, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); playIcon(ctx, 86, by + 37, 18, '#c98a10');
  ctx.fillStyle = '#5a3a00'; ctx.font = '900 21px Inter'; ctx.textAlign = 'left'; ctx.fillText('Wake Wick up!', 120, by + 36);
  ctx.font = '700 12px Inter'; ctx.fillText('Watch a short video', 120, by + 55);
  adTag(ctx, w - 44, by - 6, 'REWARDED · FAMILY-SAFE NETWORK', 'right');
  ctx.textAlign = 'center'; rr(ctx, 60, by + 104, w - 120, 56, 28); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '800 18px Inter'; ctx.fillText('Try again', w / 2, by + 138);
  // hat unlock teaser
  rr(ctx, 36, 650, w - 72, 70, 20); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
  ctx.fillStyle = '#7fd6c4'; ctx.beginPath(); ctx.moveTo(78, 700); ctx.lineTo(92, 664); ctx.lineTo(106, 700); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(92, 664, 4, 0, TAU); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '800 14px Inter'; ctx.fillText('Party hat: 2 of 3 videos', 122, 682);
  ctx.font = '600 12px Inter'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Cosmetics only. Never needed to win.', 122, 702);
  adTag(ctx, w - 44, 650, 'REWARDED', 'right');
}

const P6 = {
  n: 6, name: 'Little Wick', titleFont: '900 50px Inter',
  tag: 'Cozy storybook platformer starring a living candle.',
  theme: { fg: '#f6f1ff', muted: 'rgba(246,241,255,.62)', accent: '#ffd84a', rule: 'rgba(255,255,255,.14)', chipBg: 'rgba(255,255,255,.05)' },
  bg: (c) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a2f6e'); g.addColorStop(1, '#17132e'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(c, 1150, 450, 600, '255,200,120', 0.06); },
  rows: [
    ['Look', 'Soft cartoon, wallpapered rooms at bedtime, sleepy sconces that wake up smiling when lit.'],
    ['Controls', 'Tap to hop. Hold to hide behind furniture while a Puff blows past.'],
    ['Signature rule', 'Drafts are characters ("Puffs") with patterns you learn: Sneezer, Sigher, Whirler. Each sconce you wake joins your collection.'],
    ['The "race"', 'Wake every sconce in the house before dawn: a level timer shown as a rising sun.'],
    ['Ads', 'Rewarded "Wake Wick up" and rewarded cosmetic hats. No banners, nothing mid-level.'],
    ['Risk', 'If kids are a target: Google Play Families policy applies. Certified ad SDKs only, no personalised ads, so lower eCPM.'],
  ],
  chips: [['BUILD', 'MEDIUM-LARGE'], ['AUDIENCE', 'FAMILY / ALL']],
  game: p6Game, ad: p6Ad,
};
