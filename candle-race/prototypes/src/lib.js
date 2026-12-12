// Shared drawing helpers for the Candle Race prototype boards.
const W = 1440, H = 1000, DPR = 2;
const SW = 376, SH = 816;

let seed = 7;
function R() { // mulberry32, deterministic boards
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

function offscreen(w, h, dpr = DPR) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  return [c, g];
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const wd of words) {
    const t = line ? line + ' ' + wd : wd;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = wd; }
    else line = t;
  }
  if (line) { ctx.fillText(line, x, y); y += lh; }
  return y;
}

// Darkness layer with soft holes punched by light sources.
function darkness(ctx, w, h, lights, alpha = 0.93, rgb = '0,0,0') {
  const [c, g] = offscreen(w, h);
  g.fillStyle = `rgba(${rgb},${alpha})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    const gr = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(L.core ?? 0.3, `rgba(0,0,0,${L.mid ?? 0.92})`);
    gr.addColorStop(0.7, `rgba(0,0,0,${(L.mid ?? 0.92) * 0.35})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(L.x, L.y, L.r, 0, TAU); g.fill();
  }
  ctx.drawImage(c, 0, 0, w, h);
}

function glow(ctx, x, y, r, rgb, a, mode = 'lighter') {
  ctx.save(); ctx.globalCompositeOperation = mode;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`);
  gr.addColorStop(0.4, `rgba(${rgb},${a * 0.45})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

// Teardrop flame. (x,y) = centre of the round base, r = base radius.
function flame(ctx, x, y, r, o = {}) {
  const h = o.h ?? r * 3.4, lean = o.lean ?? 0;
  const cols = o.cols ?? ['#ff5a14', '#ff9a2e', '#ffd36b', '#fff7dc'];
  const ks = [1, 0.8, 0.58, 0.36];
  ctx.save(); ctx.translate(x, y);
  if (o.glow !== false) glow(ctx, 0, -h * 0.3, r * (o.glowR ?? 7), o.glowRgb ?? '255,150,50', o.glowA ?? 0.45);
  ks.forEach((k, i) => {
    const rr_ = r * k, hh = h * k, dy = r * (1 - k);
    ctx.beginPath();
    ctx.moveTo(lean * k, -hh + dy);
    ctx.quadraticCurveTo(rr_ * 1.15 + lean * 0.25 * k, -hh * 0.35 + dy, rr_, dy);
    ctx.arc(0, dy, rr_, 0, Math.PI, false);
    ctx.quadraticCurveTo(-rr_ * 1.15 + lean * 0.25 * k, -hh * 0.35 + dy, lean * k, -hh + dy);
    ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill();
  });
  if (o.blue !== false) { // blue root of a real candle flame
    ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 0.55, r * 0.3, 0, 0, TAU);
    ctx.fillStyle = 'rgba(90,150,255,0.55)'; ctx.fill();
  }
  ctx.restore();
}

// Upright wax candle; (x,y) = top centre.
function candle(ctx, x, y, w, h, o = {}) {
  const wax = o.wax ?? '#efe2c4', shade = o.shade ?? '#c9b48c';
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, shade); g.addColorStop(0.35, wax); g.addColorStop(0.7, wax); g.addColorStop(1, shade);
  ctx.fillStyle = g; rr(ctx, x - w / 2, y, w, h, [w * 0.25, w * 0.25, 2, 2]); ctx.fill();
  ctx.fillStyle = wax; // drips
  [[-0.32, 0.22], [0.12, 0.36], [0.36, 0.16]].forEach(([dx, dl]) => {
    rr(ctx, x + dx * w - w * 0.08, y + 2, w * 0.16, h * dl, w * 0.08); ctx.fill();
  });
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = Math.max(1, w * 0.07); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.quadraticCurveTo(x + w * 0.05, y - w * 0.2, x + (o.curl ?? 0), y - w * 0.32); ctx.stroke();
}

function smoke(ctx, x, y, hgt, rgb = '220,220,230', a = 0.35, n = 3) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let t = 0; t <= 1; t += 0.05) {
      const yy = y - t * hgt, xx = x + Math.sin(t * 7 + i * 1.7) * (6 + t * 22) + i * 3;
      ctx.lineTo(xx, yy);
    }
    const g = ctx.createLinearGradient(0, y, 0, y - hgt);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = 3 + i * 2; ctx.stroke();
  }
  ctx.restore();
}

function playIcon(ctx, x, y, s, col) {
  ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.55); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x - s * 0.4, y + s * 0.55);
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

function pauseBtn(ctx, x, y, col = 'rgba(255,255,255,.75)', bg = 'rgba(255,255,255,.08)') {
  ctx.beginPath(); ctx.arc(x, y, 18, 0, TAU); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(x - 6, y - 7, 4, 14); ctx.fillRect(x + 2, y - 7, 4, 14);
}

// Magenta design callout marking every ad placement (consistent across boards).
function adTag(ctx, x, y, text, align = 'left') {
  ctx.save(); ctx.textAlign = 'left'; ctx.font = '700 10px Inter'; ctx.letterSpacing = '1px';
  const tw = ctx.measureText(text).width + 16;
  const xx = align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x;
  rr(ctx, xx, y - 9, tw, 18, 9); ctx.fillStyle = '#ff2f9a'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(text, xx + 8, y + 0.5);
  ctx.restore();
}

function noise(ctx, w, h, a = 0.06, mono = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const id = g.createImageData(w, h);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = R() * 255; id.data[i] = v; id.data[i + 1] = mono ? v : R() * 255; id.data[i + 2] = mono ? v : R() * 255;
    id.data[i + 3] = 255 * a;
  }
  g.putImageData(id, 0, 0); ctx.drawImage(c, 0, 0, w, h);
}

function vignette(ctx, w, h, a = 0.6, rgb = '0,0,0') {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

function phone(ctx, x, y, caption, captionCol, draw) {
  const PW = SW + 28, PH = SH + 28;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rr(ctx, x, y, PW, PH, 54); ctx.fillStyle = '#0b0b0e'; ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#34343c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); rr(ctx, x + 14, y + 14, SW, SH, 40); ctx.clip(); ctx.translate(x + 14, y + 14);
  seed = 1234; draw(ctx, SW, SH);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x + PW / 2, y + 30, 6, 0, TAU); ctx.fillStyle = '#000'; ctx.fill();
  ctx.font = '600 13px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = captionCol; ctx.textAlign = 'center';
  ctx.fillText(caption, x + PW / 2, y + PH + 34);
  ctx.restore();
}

function panel(ctx, P) {
  const x = 56, maxW = 440; let y = 104;
  const T = P.theme;
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = '700 12px Inter'; ctx.letterSpacing = '3px'; ctx.fillStyle = T.accent;
  ctx.fillText(`CANDLE RACE  ·  PROTOTYPE ${String(P.n).padStart(2, '0')} / 07`, x, y);
  y += 54; ctx.letterSpacing = '0px';
  ctx.font = P.titleFont; ctx.fillStyle = T.fg; ctx.fillText(P.name, x, y);
  y += 34; ctx.font = 'italic 400 18px Caladea'; ctx.fillStyle = T.muted;
  y = wrap(ctx, P.tag, x, y, maxW, 24) + 18;
  ctx.fillStyle = T.rule; ctx.fillRect(x, y - 14, maxW, 1);
  for (const [label, text] of P.rows) {
    ctx.font = '700 11px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = T.accent;
    ctx.fillText(label.toUpperCase(), x, y + 6); ctx.letterSpacing = '0px';
    ctx.font = '400 15px Inter'; ctx.fillStyle = T.fg;
    y = wrap(ctx, text, x, y + 28, maxW, 21) + 14;
  }
  // chips
  y = Math.max(y + 6, 860);
  let cx = x;
  for (const [k, v] of P.chips) {
    ctx.font = '700 11px Inter'; ctx.letterSpacing = '1.5px';
    const t = `${k}  ${v}`; const tw = ctx.measureText(t).width + 24;
    rr(ctx, cx, y, tw, 28, 14); ctx.fillStyle = T.chipBg; ctx.fill();
    ctx.strokeStyle = T.rule; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = T.fg; ctx.textBaseline = 'middle'; ctx.fillText(t, cx + 12, y + 14.5); ctx.textBaseline = 'alphabetic';
    cx += tw + 8;
  }
  ctx.restore();
}

function board(P) {
  const cv = document.getElementById('c');
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const ctx = cv.getContext('2d'); ctx.scale(DPR, DPR);
  seed = 99; P.bg(ctx, W, H);
  panel(ctx, P);
  phone(ctx, 556, 64, '①  GAMEPLAY', P.theme.muted, P.game);
  phone(ctx, 996, 64, '②  AD MOMENT', P.theme.muted, P.ad);
  // legend for magenta callouts
  adTag(ctx, 56, 940, 'AD SLOT');
  ctx.save(); ctx.font = '500 12px Inter'; ctx.fillStyle = P.theme.muted; ctx.textAlign = 'left';
  ctx.fillText('= where an ad appears. No ads ever interrupt active play.', 132, 944.5); ctx.restore();
}

// Shared results/ad layout used by several boards (each skins it differently).
function resultsScreen(ctx, w, h, S) {
  S.bg(ctx, w, h);
  ctx.textAlign = 'center';
  ctx.font = S.headFont; ctx.fillStyle = S.fg; ctx.fillText(S.head, w / 2, S.headY ?? 120);
  if (S.sub) { ctx.font = '500 14px Inter'; ctx.fillStyle = S.muted; ctx.fillText(S.sub, w / 2, (S.headY ?? 120) + 28); }
  S.hero && S.hero(ctx, w, h);
  // stats
  const sy = S.statsY ?? 420;
  S.stats.forEach(([v, l], i) => {
    const cx = w / 2 + (i - (S.stats.length - 1) / 2) * 110;
    ctx.font = S.statFont ?? '800 26px Inter'; ctx.fillStyle = S.fg; ctx.fillText(v, cx, sy);
    ctx.font = '600 10px Inter'; ctx.letterSpacing = '1.5px'; ctx.fillStyle = S.muted; ctx.fillText(l, cx, sy + 18); ctx.letterSpacing = '0px';
  });
  // rewarded card
  const cy = S.cardY ?? 470;
  ctx.save();
  rr(ctx, 28, cy, w - 56, 92, 22);
  const g = ctx.createLinearGradient(28, cy, w - 28, cy + 92);
  g.addColorStop(0, S.card[0]); g.addColorStop(1, S.card[1]);
  ctx.fillStyle = g; ctx.shadowColor = S.cardGlow; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.arc(76, cy + 46, 24, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
  playIcon(ctx, 78, cy + 46, 18, S.cardFg);
  ctx.textAlign = 'left'; ctx.fillStyle = S.cardFg; ctx.font = '800 19px Inter'; ctx.fillText(S.cardTitle, 114, cy + 42);
  ctx.globalAlpha = 0.8; ctx.font = '500 13px Inter'; ctx.fillText(S.cardSub, 114, cy + 64); ctx.globalAlpha = 1;
  ctx.restore();
  adTag(ctx, w - 36, cy - 2, S.cardTag ?? 'REWARDED · OPT-IN', 'right');
  // secondary buttons
  const by = cy + 118;
  ctx.textAlign = 'center';
  rr(ctx, 28, by, w - 56, 56, 18); ctx.strokeStyle = S.line; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = '700 17px Inter'; ctx.fillStyle = S.fg; ctx.fillText(S.second, w / 2, by + 34);
  ctx.font = '600 14px Inter'; ctx.fillStyle = S.muted; ctx.fillText(S.third ?? 'Home', w / 2, by + 92);
  if (S.banner) {
    const y0 = h - 74;
    rr(ctx, 28, y0, w - 56, 50, 8); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,47,154,.7)'; ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '600 11px Inter'; ctx.fillStyle = S.muted; ctx.fillText(S.banner, w / 2, y0 + 30);
    adTag(ctx, 36, y0 - 2, 'BANNER 320×50');
  }
  S.extra && S.extra(ctx, w, h);
}
