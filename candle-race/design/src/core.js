// Candle Race: rendering core. Logical size 390x844 dp, rendered at 3x (1170x2532 px).
const LW = 390, LH = 844, S = 3, PW = LW * S, PH = LH * S;
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- seeded random + gradient noise ----------
let _seed = 1;
function srand(s) { _seed = s >>> 0 || 1; }
function rnd() { _seed |= 0; _seed = _seed + 0x6D2B79F5 | 0; let t = Math.imul(_seed ^ _seed >>> 15, 1 | _seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const PERM = new Uint8Array(512); const GX = new Float32Array(256), GY = new Float32Array(256);
(function () { srand(1337); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; for (let i = 0; i < 256; i++) { const a = rnd() * TAU; GX[i] = Math.cos(a); GY[i] = Math.sin(a); } })();
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const X = xi & 255, Y = yi & 255;
  const g = (ix, iy, dx, dy) => { const h = PERM[ix + PERM[iy]]; return GX[h] * dx + GY[h] * dy; };
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = g(X, Y, xf, yf), b = g(X + 1, Y, xf - 1, yf), c = g(X, Y + 1, xf, yf - 1), d = g(X + 1, Y + 1, xf - 1, yf - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.41; // ~[-1,1]
}
function fbm(x, y, oct = 4, lac = 2, gain = 0.5) { let s = 0, a = 1, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f); n += a; a *= gain; f *= lac; } return s / n; }
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---------- canvases ----------
function makeCanvas(w = PW, h = PH) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctxOf(c, scale = S) { const g = c.getContext('2d'); g.setTransform(scale, 0, 0, scale, 0, 0); return g; }
// Per-pixel painter over a logical rect. fn(x,y) gets logical coords, returns [r,g,b] (0-255) or null to skip.
function paint(c, rx, ry, rw, rh, fn) {
  const g = c.getContext('2d');
  const x0 = Math.floor(rx * S), y0 = Math.floor(ry * S), w = Math.ceil(rw * S), h = Math.ceil(rh * S);
  const id = g.getImageData(x0, y0, w, h), d = id.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const col = fn((x0 + i + 0.5) / S, (y0 + j + 0.5) / S); if (!col) continue;
    const k = (j * w + i) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = col[3] ?? 255;
  }
  g.putImageData(id, x0, y0);
}
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- lighting ----------
// Light map: ambient + additive point lights with optional hard occluders (soft-blurred) -> multiply onto albedo.
function lightMap(lights, ambient, occluders = []) {
  const L = makeCanvas(), g = ctxOf(L);
  g.fillStyle = ambient; g.fillRect(0, 0, LW, LH);
  for (const l of lights) {
    const c = makeCanvas(), lg = ctxOf(c);
    if (l.draw) l.draw(lg); else {
      const gr = lg.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      const [r, gg, b] = l.rgb, I = l.i ?? 1;
      for (let k = 0; k <= 10; k++) { const t = k / 10; const f = I * Math.pow(1 - t, l.fall ?? 2.2); gr.addColorStop(t, `rgba(${r},${gg},${b},${clamp(f)})`); }
      lg.fillStyle = gr; lg.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    if (l.shadows !== false && occluders.length) {
      const sc = makeCanvas(), sg = ctxOf(sc); sg.fillStyle = '#000';
      for (const poly of occluders) castShadow(sg, l.x, l.y, poly, l.h ?? 0);
      const sb = makeCanvas(), bg = sb.getContext('2d'); bg.filter = `blur(${(l.soft ?? 3) * S}px)`; bg.drawImage(sc, 0, 0);
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'destination-out'; lg.globalAlpha = l.shadowA ?? 0.85; lg.drawImage(sb, 0, 0);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(c, 0, 0); g.setTransform(S, 0, 0, S, 0, 0);
  }
  return L;
}
function castShadow(g, lx, ly, poly, h) { // poly: [[x,y],...] convex
  const far = 2000;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const pa = [a[0] + (a[0] - lx) * far / Math.hypot(a[0] - lx, a[1] - ly), a[1] + (a[1] - ly) * far / Math.hypot(a[0] - lx, a[1] - ly)];
    const pb = [b[0] + (b[0] - lx) * far / Math.hypot(b[0] - lx, b[1] - ly), b[1] + (b[1] - ly) * far / Math.hypot(b[0] - lx, b[1] - ly)];
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...pb); g.lineTo(...pa); g.closePath(); g.fill();
  }
  if (poly.self !== false) { g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); }
}
function applyLight(albedo, L) { const g = albedo.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(L, 0, 0); g.restore(); }
// Bloom: blur the emissive layer at several radii and add it.
function bloom(dst, emissive, radii = [4, 14, 40], k = [0.9, 0.7, 0.5]) {
  const g = dst.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  radii.forEach((r, i) => { const b = makeCanvas(), bg = b.getContext('2d'); bg.filter = `blur(${r * S}px)`; bg.drawImage(emissive, 0, 0); g.globalAlpha = k[i]; g.drawImage(b, 0, 0); });
  g.globalAlpha = 1; g.drawImage(emissive, 0, 0); g.restore();
}
function grain(c, a = 0.045, seed = 7) {
  const g = c.getContext('2d'), id = g.getImageData(0, 0, c.width, c.height), d = id.data; srand(seed);
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 255 * a; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
}
function vignette(g, a = 0.55, rgb = '0,0,0', inner = 0.45) {
  const gr = g.createRadialGradient(LW / 2, LH * 0.52, LW * inner, LW / 2, LH * 0.52, LH * 0.68);
  gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(1, `rgba(${rgb},${a})`); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
}
function radial(g, x, y, r, rgb, a, op = 'lighter') {
  g.save(); g.globalCompositeOperation = op; const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}

// ---------- shared art ----------
// Candle flame: layered teardrop with inner core and blue root. (x,y)=base centre, r=base radius.
function flame(g, x, y, r, o = {}) {
  const h = o.h ?? r * 3.6, lean = o.lean ?? 0;
  const layers = o.cols ?? [['rgba(255,80,20,.55)', 1.25], ['#ff7a1e', 1], ['#ffa83a', 0.78], ['#ffd779', 0.56], ['#fff6df', 0.34]];
  g.save(); g.translate(x, y);
  for (const [col, k] of layers) {
    const rr = r * k, hh = h * k, dy = r * (1 - k) * 0.9;
    g.beginPath(); g.moveTo(lean * k, -hh + dy);
    g.bezierCurveTo(lean * k * 0.6 + rr * 0.35, -hh * 0.62 + dy, rr * 1.08, -hh * 0.3 + dy, rr, dy);
    g.arc(0, dy, rr, 0, Math.PI, false);
    g.bezierCurveTo(-rr * 1.08, -hh * 0.3 + dy, lean * k * 0.6 - rr * 0.35, -hh * 0.62 + dy, lean * k, -hh + dy);
    g.closePath(); g.fillStyle = col; g.fill();
  }
  if (o.blue !== false) { const gr = g.createRadialGradient(0, r * 0.7, 0, 0, r * 0.7, r * 0.8); gr.addColorStop(0, 'rgba(80,140,255,.75)'); gr.addColorStop(1, 'rgba(80,140,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, r * 0.7, r * 0.8, r * 0.45, 0, 0, TAU); g.fill(); }
  g.restore();
}
function strokePath(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }
function smoothPath(g, pts, closed = false) {
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  g.lineTo(...pts[pts.length - 1]); if (closed) g.closePath();
}
// Wood texture painter (grain along y unless horizontal)
function woodColor(x, y, seed, base, dark, light, horizontal = false) {
  const u = horizontal ? y : x, v = horizontal ? x : y;
  const warp = fbm(u * 0.09 + seed * 13.1, v * 0.006 + seed, 3) * 6;
  const ring = 0.5 + 0.5 * Math.sin((u * 0.55 + warp) * 2.1);
  const fine = fbm(u * 0.9 + seed * 3, v * 0.03, 2) * 0.5 + 0.5;
  let c = mix3(dark, base, smooth(0.1, 0.9, ring * 0.7 + fine * 0.3));
  c = mix3(c, light, Math.pow(fine, 4) * 0.5);
  return c;
}
function done() { document.title = 'done'; }
