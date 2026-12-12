// Paper Theatre: side-scrolling papercut stage. Runner moves left -> right.
function deckle(pts, amp = 1.2, step = 3, seed = 0) { // subdivide + jitter along normals for torn/cut paper edges
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(len / step));
    const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
    for (let k = 0; k < n; k++) { const t = k / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), o = noise(x * 0.35 + seed, y * 0.35 - seed) * amp; out.push([x + nx * o, y + ny * o]); }
  }
  return out;
}
function arcPts(cx, cy, r, a0, a1, n = 24) { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
function archPts(x, y, w, h) { const r = w / 2; return [[x, y + h], [x, y + r], ...arcPts(x + r, y + r, r, Math.PI, TAU, 20), [x + w, y + h]]; }
function polyFill(g, pts, fill, hole) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
  if (hole) hole.forEach(h => { h.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }); g.fillStyle = fill; g.fill('evenodd'); }
function shadowed(g, blur, dy, fn, a = 0.6) { g.save(); g.shadowColor = `rgba(0,0,8,${a})`; g.shadowBlur = blur * S; g.shadowOffsetY = dy * S; g.shadowOffsetX = dy * 0.4 * S; fn(); g.restore(); }

function runnerSil(g, x, y, col, dx = 0, dy = 0) { // feet at y
  g.save(); g.translate(x + dx, y + dy); g.scale(1.12, 1.12); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  // cape streaming back
  g.beginPath(); g.moveTo(-4, -92); g.bezierCurveTo(-30, -90, -46, -78, -64, -84); g.bezierCurveTo(-54, -70, -60, -58, -70, -50); g.bezierCurveTo(-46, -50, -26, -58, -12, -62); g.closePath(); g.fill();
  // legs: front leg reaching, back leg kicked up
  g.lineWidth = 12; g.beginPath(); g.moveTo(2, -54); g.quadraticCurveTo(14, -36, 20, -24); g.lineTo(26, -4); g.stroke();
  g.beginPath(); g.moveTo(26, -4); g.lineTo(36, -2); g.stroke();
  g.lineWidth = 11; g.beginPath(); g.moveTo(-4, -54); g.quadraticCurveTo(-14, -40, -26, -38); g.lineTo(-38, -26); g.stroke();
  // torso (leaning forward)
  g.beginPath(); g.moveTo(-12, -50); g.bezierCurveTo(-18, -76, -10, -98, 4, -102); g.bezierCurveTo(16, -98, 18, -76, 11, -50); g.closePath(); g.fill();
  // head + hood peak
  g.beginPath(); g.ellipse(8, -112, 10, 11, 0.2, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(10, -124); g.quadraticCurveTo(-4, -126, -12, -114); g.quadraticCurveTo(-20, -106, -26, -104); g.quadraticCurveTo(-12, -100, 0, -101); g.fill();
  // arms: candle arm forward, other arm swinging back
  g.lineWidth = 7.5; g.beginPath(); g.moveTo(6, -92); g.quadraticCurveTo(24, -82, 36, -88); g.stroke();
  g.beginPath(); g.moveTo(0, -92); g.quadraticCurveTo(-14, -78, -22, -66); g.stroke();
  // chamberstick
  g.fillRect(33, -92, 12, 3); g.fillRect(36, -106, 6, 14);
  g.restore();
}

function ribbon(g, pts, width, twists, phase, front, back, alpha = 1) {
  // pts: sampled centreline; draws a twisting paper strip with two-sided shading
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const t0 = i / (n - 1), t1 = (i + 1) / (n - 1), a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const taper = (t) => Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.85 + 0.15;
    const c0 = Math.cos(t0 * twists * Math.PI + phase), c1 = Math.cos(t1 * twists * Math.PI + phase);
    const h0 = width / 2 * c0 * taper(t0), h1 = width / 2 * c1 * taper(t1);
    const side = (c0 + c1) >= 0, shade = 0.55 + 0.45 * Math.abs((c0 + c1) / 2);
    const col = side ? front : back;
    g.fillStyle = `rgba(${col[0] * shade | 0},${col[1] * shade | 0},${col[2] * shade | 0},${alpha})`;
    g.beginPath(); g.moveTo(a[0] + nx * h0, a[1] + ny * h0); g.lineTo(b[0] + nx * h1, b[1] + ny * h1); g.lineTo(b[0] - nx * h1, b[1] - ny * h1); g.lineTo(a[0] - nx * h0, a[1] - ny * h0); g.closePath(); g.fill();
    g.strokeStyle = g.fillStyle; g.lineWidth = 0.7; g.stroke();
  }
}
function bez(p0, p1, p2, p3, n = 90) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t;
  out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return out; }

function velvet(out, x, y, w, h, vertical = true) {
  paint(out, x, y, w, h, (px, py) => { const u = vertical ? px : py; const f = Math.sin(u * 0.55 + fbm(u * 0.02, (vertical ? py : px) * 0.01) * 3);
    const v = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * f, 1.6) + fbm(px * 0.6, py * 0.6, 2) * 0.05; return [150 * v, 24 * v, 36 * v]; });
}

function renderPaper(opts = {}) {
  const out = makeCanvas(), g = ctxOf(out);
  const FLOOR = 696;
  // L0 sky
  const sky = g.createLinearGradient(0, 120, 0, FLOOR); sky.addColorStop(0, '#5468b8'); sky.addColorStop(1, '#2c3a7c'); g.fillStyle = sky; g.fillRect(0, 0, LW, LH);
  srand(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,245,220,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * LW, 120 + rnd() * 300, 0.5 + rnd() * 1.1, 0, TAU); g.fill(); }
  const moon = [262, 280];
  shadowed(g, 10, 3, () => polyFill(g, deckle(arcPts(moon[0], moon[1], 40, 0, TAU, 40), 0.8, 3, 2), '#f4ecd2'));
  shadowed(g, 8, 3, () => { polyFill(g, deckle([[150, 344], [180, 328], [212, 334], [236, 320], [270, 330], [300, 344], [300, 354], [150, 354]], 1, 3, 4), '#8fa0dc');
    polyFill(g, deckle([[214, 306], [238, 294], [262, 300], [290, 290], [318, 306], [318, 314], [214, 314]], 1, 3, 6), '#a9b6e8'); });
  // L1 back wall with big arched window
  const win = archPts(176, 196, 170, 250);
  shadowed(g, 16, 6, () => polyFill(g, deckle([[0, 110], [LW, 110], [LW, FLOOR + 10], [0, FLOOR + 10]], 0.6, 4, 1), '#2c3878', [deckle(win, 0.9, 3, 9)]));
  // mullions + open shutter
  shadowed(g, 6, 2, () => { g.fillStyle = '#26316c'; g.fillRect(259, 196, 5, 250); g.fillRect(176, 316, 170, 5);
    polyFill(g, deckle([[346, 226], [372, 240], [372, 436], [346, 446]], 0.8, 3, 11), '#232d64'); });
  // L2 colonnade: arches framing the stage
  const colon = [];
  for (const cx of [38, 352]) colon.push(deckle([[cx - 18, FLOOR], [cx - 18, 250], [cx - 24, 242], [cx + 24, 242], [cx + 18, 250], [cx + 18, FLOOR]], 0.8, 3, cx));
  shadowed(g, 14, 6, () => { colon.forEach(p => polyFill(g, p, '#1d2660'));
  });
  // proscenium arch: inner frame with arched opening
  shadowed(g, 18, 6, () => polyFill(g, deckle([[16, 110], [374, 110], [374, FLOOR], [16, FLOOR]], 0.6, 4, 61), '#18205a', [deckle(archPts(34, 136, 322, FLOOR - 136 + 40), 0.9, 3, 62)]));
  // hanging tapestry with a cut-out candle emblem
  shadowed(g, 10, 4, () => { const tp = deckle([[76, 236], [146, 236], [146, 404], [111, 386], [76, 404]], 0.8, 3, 71);
    const emb = deckle([[106, 300], [116, 300], [116, 350], [106, 350]], 0.5, 2, 72), fl = deckle(arcPts(111, 288, 6, 0, TAU, 16).map((p, i) => [p[0], p[1] - (p[1] < 288 ? (288 - p[1]) * 1.6 : 0)]), 0.4, 2, 73);
    polyFill(g, tp, '#6a1a2a', [emb, fl]); g.fillStyle = '#c9963c'; g.fillRect(72, 230, 78, 6); });
  g.strokeStyle = 'rgba(201,150,60,.7)'; g.lineWidth = 1.5; g.strokeRect(84, 246, 54, 128);
  // sconces on pillars
  const sconceP = (x, lit) => shadowed(g, 4, 2, () => { g.fillStyle = '#121640'; g.beginPath(); g.moveTo(x - 15, 480); g.lineTo(x + 15, 480); g.lineTo(x + 6, 500); g.lineTo(x - 6, 500); g.closePath(); g.fill();
    g.fillRect(x - 3, 500, 6, 22); g.fillStyle = lit ? '#f5e8cc' : '#8a90b8'; g.fillRect(x - 4.5, 462, 9, 18); });
  sconceP(38, true); sconceP(352, false);
  // L3 stage floor: top strip + scalloped front
  shadowed(g, 16, -2, () => { polyFill(g, deckle([[0, FLOOR], [LW, FLOOR], [LW, 770], [0, 770]], 0.7, 4, 21), '#14193f');
    g.fillStyle = '#20275a'; g.fillRect(0, FLOOR, LW, 6); });
  for (let x = 0; x < LW; x += 26) { g.fillStyle = '#0e1233'; g.beginPath(); g.arc(x + 13, FLOOR + 24, 13, 0, Math.PI); g.fill(); g.fillStyle = '#262e6a'; g.beginPath(); g.arc(x + 13, FLOOR + 24, 6, 0, Math.PI); g.fill(); }
  g.fillStyle = '#0e1233'; g.fillRect(0, FLOOR + 50, LW, 3);
  // crate on stage
  shadowed(g, 8, 3, () => { polyFill(g, deckle([[262, FLOOR - 52], [314, FLOOR - 52], [314, FLOOR], [262, FLOOR]], 0.7, 3, 31), '#0c1030');
    g.strokeStyle = '#232a62'; g.lineWidth = 3; g.strokeRect(268, FLOOR - 46, 40, 40); g.beginPath(); g.moveTo(268, FLOOR - 46); g.lineTo(308, FLOOR - 6); g.stroke(); });
  // runner (rim-lit silhouette)
  const rx = 104;
  runnerSil(g, rx, FLOOR, 'rgba(255,160,80,.9)', 1.1, -0.5); runnerSil(g, rx, FLOOR, '#05060f', -0.2, 0.2);
  const cand = [rx + 39 * 1.12, FLOOR - 108 * 1.12];
  // apron + footlights
  g.fillStyle = '#0a0b18'; g.fillRect(0, 770, LW, LH - 770);
  paint(out, 0, 770, LW, LH - 770, (x, y) => mul3(woodColor(x, y, 3, [44, 30, 22], [22, 14, 10], [60, 42, 30], true), 0.9));
  g.fillStyle = '#c99a42'; g.fillRect(0, 770, LW, 2.5);
  // proscenium: velvet valance + side curtains frame the HUD
  velvet(out, 0, 0, LW, 112, true);
  for (let x = 0; x < LW; x += 39) { g.fillStyle = '#5a0c16'; g.beginPath(); g.moveTo(x, 104); g.quadraticCurveTo(x + 19.5, 134, x + 39, 104); g.lineTo(x + 39, 100); g.lineTo(x, 100); g.fill(); }
  paint(out, 0, 100, LW, 36, (x, y) => { const u = ((x % 39) + 39) % 39, yy = 104 + Math.sin(u / 39 * Math.PI) * 26; if (y < yy - 1 || y > yy + 6) return null;
    const v = 0.7 + 0.3 * Math.sin(x * 2.2); return y > yy + 3 ? (Math.floor(x * 1.2) % 2 ? [160 * v, 112 * v, 44 * v] : null) : [212 * v, 160 * v, 70 * v]; });
  velvet(out, 0, 100, 16, 670); velvet(out, 374, 100, 16, 670);
  // paper fibre texture over everything (multiply)
  const tex = makeCanvas(); paint(tex, 0, 0, LW, LH, (x, y) => { const v = 238 + fbm(x * 0.07, y * 0.07, 3) * 14 + fbm(x * 0.9, y * 0.08, 2) * 9 + fbm(x * 0.08, y * 0.9, 2) * 7; return [v, v * 0.985, v * 0.96]; });
  applyLight(out, tex);
  // ---- lighting ----
  const lights = [
    { x: cand[0], y: cand[1], r: 270, rgb: [255, 170, 90], i: 0.95, fall: 1.6, shadows: false },
    { x: 38, y: 454, r: 170, rgb: [255, 160, 80], i: 0.8, fall: 1.8, shadows: false },
    { x: moon[0], y: moon[1], r: 320, rgb: [150, 170, 255], i: 0.45, fall: 1.4, shadows: false },
    { shadows: false, draw: (lg) => { const gr = lg.createLinearGradient(0, 780, 0, 560); gr.addColorStop(0, 'rgba(255,190,110,.75)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); lg.fillStyle = gr; lg.fillRect(0, 560, LW, 284); } },
  ];
  applyLight(out, lightMap(lights, 'rgb(118,122,170)'));
  // ---- emissive: flames, ribbons (drafts), pickups, footlights ----
  const em = makeCanvas(), eg = ctxOf(em);
  flame(eg, cand[0], cand[1] - 2, 4, { h: 17, lean: -6 });
  flame(eg, 38, 460, 3.8, { h: 15 });
  for (let x = 30; x < LW; x += 55) { const gr = eg.createRadialGradient(x, 778, 0, x, 778, 10); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); eg.fillStyle = gr; eg.beginPath(); eg.arc(x, 778, 10, Math.PI, TAU); eg.fill(); }
  for (const [x, y] of [[214, 590], [246, 568], [280, 560], [314, 568]]) { eg.fillStyle = '#ffd27a'; eg.beginPath(); eg.moveTo(x, y - 9); eg.quadraticCurveTo(x + 7, y + 1, x, y + 6); eg.quadraticCurveTo(x - 7, y + 1, x, y - 9); eg.fill();
    eg.fillStyle = 'rgba(255,255,240,.9)'; eg.beginPath(); eg.ellipse(x - 1.8, y - 0.5, 1.4, 2.4, -0.3, 0, TAU); eg.fill(); }
  bloom(out, em, [3, 10, 30], [0.9, 0.65, 0.5]);
  // drafts: twisting paper ribbons pour from the window across the runner's path (drawn after bloom, crisp)
  const rib = [
    [[262, 372], [200, 410], [262, 520], [170, 600], 17, 3.2, 0.3],
    [[262, 352], [180, 380], [250, 480], [176, 548], 12, 4.0, 1.4],
    [[262, 398], [236, 470], [300, 570], [214, 660], 10, 3.0, 2.2],
  ];
  const fg = ctxOf(out);
  for (const [p0, p1, p2, p3, w, tw, ph] of rib) { const pts = bez(p0, p1, p2, p3, 120);
    fg.save(); fg.shadowColor = 'rgba(140,170,255,.55)'; fg.shadowBlur = 10 * S; ribbon(fg, pts, w, tw, ph, [236, 242, 255], [150, 166, 220], 0.96); fg.restore(); }
  vignette(fg, 0.35, '6,6,20', 0.5);
  grain(out, 0.03, 11);
  return out;
}
