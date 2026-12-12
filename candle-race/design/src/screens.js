const FLAME_SVG = `<svg viewBox="0 0 14 18"><path d="M7 0C9 4 13 7 13 11.5A6 6 0 0 1 1 11.5C1 8.5 3 7 4 5c.5 2 1.5 3 2.5 3C6.5 5 6.5 2.5 7 0z" fill="#ffb34a"/><path d="M7 8c1.3 1.7 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1.2-2.6 3-5z" fill="#fff0c8"/></svg>`;
function sceneCanvas(phone, src) { const c = document.createElement('canvas'); c.className = 'scene'; c.width = PW; c.height = PH; c.getContext('2d').drawImage(src, 0, 0); phone.appendChild(c); return c; }
function html(phone, s) { const d = document.createElement('div'); d.className = 'layer'; d.innerHTML = s; phone.appendChild(d); return d; }
function hud(o) { return `<div class="hud">
  <div class="hud-left"><div class="hud-value">${o.value}${o.unit ? `<span class="unit">${o.unit}</span>` : ''}</div><div class="hud-label">${o.sub}</div></div>
  <div class="hud-center"><div class="meter">${o.icon ?? FLAME_SVG}<div class="track"><div class="fill" style="--v:${o.meter}"></div></div></div><div class="hud-label">${o.center}</div></div>
  <div class="hud-right"><div class="icon-btn pause"></div></div></div>`; }
const SCREENS = {
  'manor-game': (p) => {
    p.classList.add('w-manor'); const c = renderManor(); sceneCanvas(p, c); const [sx, sy] = c.marks.sconce, [gx, gy] = c.marks.ghost;
    html(p, hud({ value: '0:42.1', sub: 'Room 3 of 8', meter: 0.74, center: 'Ghost −1.2 s' }) + `
      <div class="timing" style="left:${sx}px;top:${sy}px"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" class="trk"/><circle cx="32" cy="32" r="28" class="arc" style="stroke-dasharray:${0.72 * 176} 176"/></svg></div>
      <div class="swipe-tag" style="left:${sx + 44}px;top:${sy}px">← Swipe to light</div>
      <div class="ghost-tag" style="left:${gx}px;top:${gy - 18}px">Best run</div>`);
  },
  'pixel-game': (p) => { p.classList.add('w-pixel'); sceneCanvas(p, renderPixel()); },
  'paper-game': (p) => {
    p.classList.add('w-paper'); sceneCanvas(p, renderPaper());
    html(p, hud({ value: '0:27.4', sub: 'Par 0:38.0', meter: 0.82, center: 'Act II · Scene 3' }) + `
      <div class="popup" style="left:322px;top:524px">+4 wax</div>
      <div class="hint"><span class="key">TAP</span>Jump<span class="sep"></span><span class="key">HOLD</span>Shield the flame</div>`);
  },
  'ember-game': (p) => {
    p.classList.add('w-ember'); sceneCanvas(p, renderEmber());
    html(p, hud({ value: '248', unit: 'm', sub: 'Best 530', meter: 0.68, center: 'Wax 0:38' }) + `
      <div class="target" style="left:52px;top:430px"></div>
      <div class="popup" style="left:282px;top:576px">+1 &nbsp;Chain ×3</div>
      <div class="hint"><span class="key">HOLD</span>Cup the flame to block drafts</div>`);
  },
};

// ---------- shared results / ad shell ----------
function blurredBg(src, tint = 'rgba(10,7,5,.62)', blur = 22) {
  const c = makeCanvas(), g = c.getContext('2d'); g.filter = `blur(${blur * S}px) saturate(1.15)`; g.drawImage(src, -60, -60, PW + 120, PH + 120); g.filter = 'none';
  g.fillStyle = tint; g.fillRect(0, 0, PW, PH); const gg = ctxOf(c); vignette(gg, 0.6, '0,0,0', 0.3); return c;
}
function heroCandle(c) { // extinguished candle in a brass holder, with smoke
  const g = ctxOf(c), x = LW / 2, base = 326;
  radial(g, x, 250, 130, '255,140,60', 0.10);
  const dish = g.createLinearGradient(x - 70, 0, x + 70, 0); dish.addColorStop(0, '#4a3212'); dish.addColorStop(0.4, '#e2b862'); dish.addColorStop(0.6, '#fbe7b0'); dish.addColorStop(1, '#3a2610');
  g.fillStyle = '#20160a'; g.beginPath(); g.ellipse(x, base + 6, 66, 15, 0, 0, TAU); g.fill();
  g.fillStyle = dish; g.beginPath(); g.ellipse(x, base, 64, 14, 0, 0, TAU); g.fill();
  g.fillStyle = '#6a4818'; g.beginPath(); g.ellipse(x, base - 4, 50, 9, 0, 0, TAU); g.fill();
  const cw = 32, ch = 92, top = base - 4 - ch;
  const wg = g.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0); wg.addColorStop(0, '#9d8460'); wg.addColorStop(0.35, '#eadbbd'); wg.addColorStop(0.65, '#f6ecd6'); wg.addColorStop(1, '#8d7454');
  g.fillStyle = wg; g.beginPath(); g.moveTo(x - cw / 2, base - 4); g.lineTo(x - cw / 2, top + 5); g.quadraticCurveTo(x, top - 3, x + cw / 2, top + 5); g.lineTo(x + cw / 2, base - 4); g.fill();
  g.fillStyle = '#f2e6cc'; for (const [dx, l] of [[-10, 26], [5, 40], [12, 16]]) { g.beginPath(); g.roundRect(x + dx - 3, top + 2, 6, l, 3); g.fill(); }
  g.strokeStyle = '#140c06'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, top + 1); g.quadraticCurveTo(x + 2, top - 6, x + 5, top - 9); g.stroke();
  g.fillStyle = '#ff7a2e'; g.beginPath(); g.arc(x + 5, top - 9, 1.6, 0, TAU); g.fill(); radial(g, x + 5, top - 9, 8, '255,120,40', 0.6);
  g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 5, top - 10);
    for (let t = 0; t <= 1; t += 0.02) g.lineTo(x + 5 + Math.sin(t * 6 + i * 1.9) * (3 + t * 18) + i * 2, top - 10 - t * 52);
    const sg = g.createLinearGradient(0, top - 10, 0, top - 64); sg.addColorStop(0, 'rgba(225,220,215,.55)'); sg.addColorStop(1, 'rgba(225,220,215,0)'); g.strokeStyle = sg; g.lineWidth = 2.5 + i * 2.5; g.stroke(); }
}
function heroStars(c, filled = 2) {
  const g = ctxOf(c);
  [[LW / 2 - 92, 268, 34], [LW / 2, 246, 46], [LW / 2 + 92, 268, 34]].forEach(([x, y, r], i) => {
    const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.46 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    shadowed(g, 12, 5, () => polyFill(g, deckle(pts, 1, 3, i * 5), i < filled ? '#f2b450' : 'rgba(230,220,255,.16)'));
    if (i < filled) { g.save(); g.globalCompositeOperation = 'lighter'; radial(g, x, y, r * 1.8, '255,180,80', 0.18); g.restore(); }
  });
}
function results(p, o) {
  p.classList.add(o.skin);
  const bg = blurredBg(o.src, o.tint); if (o.hero) o.hero(bg); sceneCanvas(p, bg);
  html(p, `<div class="res">
    <div class="world-chip">${o.chip}</div>
    <h1 class="res-title">${o.title}</h1><p class="res-sub">${o.sub}</p>
    <div class="res-hero">${o.heroHtml ?? ''}</div>
    <div class="card stats">${o.stats.map(([v, l], i) => `${i ? '<i class="div"></i>' : ''}<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <div class="progress"><div class="p-row"><span>${o.prog[0]}</span><b>${o.prog[1]}</b></div><div class="p-track"><i style="width:${o.prog[2] * 100}%"></i></div></div>
    <div class="btn btn-reward"><span class="play"></span><span><div class="t1">${o.reward[0]}</div><div class="t2">${o.reward[1]}</div></span><span class="ad-chip">AD</span></div>
    <div class="btn btn-tonal">${o.second}</div>
    <div class="res-row"><div class="btn-ghost">${ICON.home}Home</div><div class="btn-ghost">${ICON.grid}Worlds</div></div>
  </div><div class="banner-slot">Banner · results screen only</div>`);
}
const ICON = {
  home: `<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  grid: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  gear: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  drop: `<svg viewBox="0 0 14 18"><path d="M7 1C9.5 5 12 8 12 11.5a5 5 0 0 1-10 0C2 8 4.5 5 7 1z" fill="#ffc46b"/><ellipse cx="5.3" cy="11" rx="1.2" ry="2" fill="#fff4d8"/></svg>`,
  lock: `<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  chev: `<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  play: `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>`,
  candle: `<svg viewBox="0 0 24 24"><path d="M12 2.5c1.6 2.4 3 3.8 3 5.6a3 3 0 0 1-6 0c0-1.8 1.4-3.2 3-5.6z" fill="currentColor"/><rect x="8.5" y="12" width="7" height="9.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20.5h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
Object.assign(SCREENS, {
  'pixel-results': (p) => { p.classList.add('w-pixel'); sceneCanvas(p, renderPixelResults()); },
  'ember-results': (p) => results(p, { skin: 'w-ember', src: renderEmber(), hero: heroCandle, chip: `${FLAME_SVG}Ember Noir`,
    title: 'The flame went out', sub: 'A draft caught you at 412 m', stats: [['412 m', 'Distance'], ['9', 'Sconces'], ['530 m', 'Best']],
    prog: ['Manor Ghost Run unlocks', '84 / 120', 0.7], reward: ['Relight & keep running', 'Short video · once per run'], second: 'Run again' }),
  'paper-results': (p) => results(p, { skin: 'w-paper', src: renderPaper(), tint: 'rgba(16,10,40,.6)', hero: (c) => heroStars(c, 2), chip: `${FLAME_SVG}Paper Theatre`,
    title: 'Curtain call', sub: 'Act II · Scene 3 cleared', stats: [['0:41.2', 'Time'], ['46', 'Wax'], ['12/12', 'Sconces']],
    prog: ['Third star: beat the par', '0:38.0', 0.92], reward: ['Double your wax', '46 → 92 · short video'], second: 'Next scene' }),
  'manor-results': (p) => results(p, { skin: 'w-manor', src: renderManor(), tint: 'rgba(4,10,14,.66)', chip: `${FLAME_SVG}Manor Ghost Run`,
    title: 'Snuffed in Room 3', sub: 'Your ghost was 1.2 s ahead',
    heroHtml: `<div class="race">${[['You', 0.62, 'you'], ['Best run', 0.71, 'ghost'], ['Friend · Mira', 0.8, 'friend']].map(([n, v, k]) => `<div class="race-row"><span>${n}</span><div class="r-track"><i class="${k}" style="width:${v * 100}%"></i></div></div>`).join('')}</div>`,
    stats: [['0:42.1', 'Time'], ['3 / 8', 'Rooms'], ['14', 'Sconces']], prog: ['Beat your ghost to save a new one', '−1.2 s', 0.62],
    reward: ['Relight at last sconce', 'Short video · keeps your splits'], second: 'Restart from Room 1' }),
});

// ---------- home / world select ----------
function crop(src, x, y, w, h) { const c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); c.getContext('2d').drawImage(src, x * S, y * S, w * S, h * S, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }
function logoCanvas() { const c = makeCanvas(), g = ctxOf(c);
  const x = LW / 2, base = 172; radial(g, x, 140, 110, '255,140,60', 0.16, 'source-over');
  const wg = g.createLinearGradient(x - 11, 0, x + 11, 0); wg.addColorStop(0, '#a08868'); wg.addColorStop(0.4, '#f4e6c8'); wg.addColorStop(1, '#8d7454');
  g.fillStyle = wg; g.beginPath(); g.roundRect(x - 9, base - 40, 18, 40, [4, 4, 2, 2]); g.fill();
  g.fillStyle = '#f7ecd4'; g.beginPath(); g.roundRect(x - 6, base - 40, 4, 12, 2); g.fill(); g.beginPath(); g.roundRect(x + 2, base - 40, 4, 18, 2); g.fill();
  g.strokeStyle = '#1a0f06'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, base - 39); g.lineTo(x + 0.4, base - 44); g.stroke();
  const em = makeCanvas(), eg = ctxOf(em); flame(eg, x, base - 50, 5.2, { h: 24 }); bloom(c, em, [4, 14, 40], [0.9, 0.7, 0.55]);
  return c; }
Object.assign(SCREENS, {
  'home': (p) => {
    p.classList.add('w-home'); sceneCanvas(p, logoCanvas());
    const pxc = (() => { const big = renderPixel({ hud: false }), c = document.createElement('canvas'); c.width = 101 * 5; c.height = 106 * 5; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(big, 15 * PXS, 124 * PXS, 101 * PXS, 106 * PXS, 0, 0, c.width, c.height); return c.toDataURL('image/png'); })();
    const th = { ember: crop(renderEmber(), 50, 290, 280, 295), paper: crop(renderPaper(), 30, 330, 330, 348), pixel: pxc, manor: crop(renderManor(), 20, 180, 350, 369) };
    const card = (k, name, sub, extra = '') => `<div class="wcard ${extra}"><img src="${th[k]}"><div class="wc-scrim"></div><div class="wc-text"><b>${name}</b><span>${sub}</span></div></div>`;
    html(p, `<div class="topbar"><div class="pill">${ICON.drop}<b>1,240</b></div><div class="icon-btn">${ICON.gear}</div></div>
      <div class="brand"><h1>Candle Race</h1><p>Four worlds. One flame.</p></div>
      <div class="daily"><div class="d-icon">${ICON.trophy}</div><div class="d-text"><b>Daily Seed · Wax &amp; Pixel</b><span>Same run for everyone · 6h 12m</span></div><div class="d-chev">${ICON.chev}</div></div>
      <div class="grid">
        ${card('ember', 'Ember Noir', 'Best 530 m')}
        ${card('paper', 'Paper Theatre', 'Act II · 14 ★')}
        ${card('pixel', 'Wax &amp; Pixel', 'Best 248 m', 'pix')}
        ${card('manor', 'Manor Ghost Run', '<i class="mini"><i style="width:70%"></i></i>84/120 sconces', 'locked')}
      </div>
      <div class="tabbar"><div class="tab on">${ICON.play}<span>Play</span></div><div class="tab">${ICON.candle}<span>Candles</span></div><div class="tab">${ICON.trophy}<span>Ranks</span></div></div>`);
  },
});
