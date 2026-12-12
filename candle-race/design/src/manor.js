// Manor Ghost Run: first-person corridor, per-pixel raycast with point lights and fog.
const MAN = { cy: 318, f: 300, eye: 1.12, ceil: 2.5, zEnd: 17, door: [4.0, 5.2] };
function manorProject(x, y, z) { return [LW / 2 + MAN.f * x / z, MAN.cy - MAN.f * (y - MAN.eye) / z, MAN.f / z]; }

function renderManor(opts = {}) {
  const out = makeCanvas(), g = ctxOf(out);
  const lights = [
    { p: [0.5, 0.95, 0.6], c: [1.0, 0.62, 0.3], i: 2.6, k: 1.6 },   // held candle
    { p: [0.0, 1.35, 16.2], c: [1.0, 0.6, 0.28], i: 3.2, k: 0.9 },    // candelabra at the far door (goal)
    { p: [0.85, 1.0, 4.6], c: [0.35, 0.5, 0.95], i: 0.9, k: 1.2 },    // moonlit doorway (draft source)
    { p: [-0.03, 1.15, 6.2], c: [0.45, 0.85, 1.0], i: 1.0, k: 2.2 },   // ghost's candle
  ];
  const fogC = [0.025, 0.022, 0.03];
  const shade = (P, N, alb, t) => {
    let r = 0.018, gg = 0.016, b = 0.024;
    for (const L of lights) { const vx = L.p[0] - P[0], vy = L.p[1] - P[1], vz = L.p[2] - P[2], d2 = vx * vx + vy * vy + vz * vz, d = Math.sqrt(d2);
      const lam = Math.max(0, (N[0] * vx + N[1] * vy + N[2] * vz) / d) * 0.85 + 0.15, a = L.i / (1 + d2 * L.k) * lam; r += L.c[0] * a; gg += L.c[1] * a; b += L.c[2] * a; }
    const f = Math.exp(-t * 0.075);
    const tm = (v) => 1 - Math.exp(-v * 1.6);
    return [255 * tm(alb[0] * r * f + fogC[0] * (1 - f)), 255 * tm(alb[1] * gg * f + fogC[1] * (1 - f)), 255 * tm(alb[2] * b * f + fogC[2] * (1 - f))];
  };
  const wood = (u, v, seed, base) => { const w = woodColor(u * 60, v * 60, seed, base[0], base[1], base[2]); return [w[0] / 255, w[1] / 255, w[2] / 255]; };
  paint(out, 0, 0, LW, LH, (sx, sy) => {
    const dx = (sx - LW / 2) / MAN.f, dy = (MAN.cy - sy) / MAN.f;
    let t = MAN.zEnd, surf = 'end';
    if (dy < 0) { const tf = -MAN.eye / dy; if (tf < t) { t = tf; surf = 'floor'; } }
    if (dy > 0) { const tc = (MAN.ceil - MAN.eye) / dy; if (tc < t) { t = tc; surf = 'ceil'; } }
    if (dx > 0) { const tw = 1 / dx; if (tw < t) { t = tw; surf = 'R'; } }
    if (dx < 0) { const tw = -1 / dx; if (tw < t) { t = tw; surf = 'L'; } }
    const P = [dx * t, MAN.eye + dy * t, t];
    let alb, N;
    if (surf === 'floor') { N = [0, 1, 0]; const x = P[0], z = P[2];
      if (Math.abs(x) < 0.5) { const ax = Math.abs(x);
        if (ax > 0.43 && ax < 0.47) alb = [0.62, 0.44, 0.18];
        else { const m = Math.abs(((z % 0.7) + 0.7) % 0.7 - 0.35) * 2 + ax * 2.2; alb = (m > 0.95 && m < 1.05) ? [0.62, 0.44, 0.18] : m < 0.5 ? [0.16, 0.08, 0.14] : [0.42, 0.07, 0.09]; }
        const wv = 0.9 + 0.1 * fbm(x * 30, z * 30, 2); alb = mul3(alb, wv); }
      else { const bi = Math.floor((x + 1) / 0.125), off = hash2(bi, 3) * 1.8, seg = Math.floor((z + off) / 1.8), u = (x + 1) - bi * 0.125, jz = ((z + off) % 1.8 + 1.8) % 1.8;
        alb = wood(x * 0.6 + bi, z * 0.08, bi * 3 + seg, [[118, 76, 44], [62, 38, 22], [150, 104, 64]]); alb = mul3(alb, 0.8 + hash2(bi, seg) * 0.35);
        if (u < 0.006 || jz < 0.01) alb = [0.05, 0.03, 0.02]; } }
    else if (surf === 'ceil') { N = [0, -1, 0]; const z = P[2], bz = ((z % 1.3) + 1.3) % 1.3;
      alb = bz < 0.22 ? wood(P[0], z, 7, [[70, 44, 26], [34, 20, 12], [90, 60, 36]]) : mul3(wood(P[0], z, 9, [[56, 40, 30], [30, 20, 14], [70, 50, 36]]), 0.7); }
    else if (surf === 'L' || surf === 'R') { N = [surf === 'L' ? 1 : -1, 0, 0]; const z = P[2], y = P[1];
      const inDoor = surf === 'R' && z > MAN.door[0] && z < MAN.door[1] && y < 2.05;
      if (inDoor) { const e = Math.min(z - MAN.door[0], MAN.door[1] - z, 2.05 - y); alb = e < 0.08 ? [0.3, 0.2, 0.12] : [0.05, 0.06, 0.1]; }
      else if (y < 0.14) alb = [0.1, 0.06, 0.04];
      else if (y < 0.9) { const pz = ((z % 1.1) + 1.1) % 1.1, py = y - 0.14; const inset = pz > 0.1 && pz < 1.0 && py > 0.09 && py < 0.64;
        const edge = inset && (pz < 0.14 || pz > 0.96 || py < 0.13 || py > 0.6);
        alb = wood(z * 0.4, y * 3, surf === 'L' ? 4 : 5, [[96, 58, 32], [50, 30, 16], [126, 84, 48]]); if (edge) alb = mul3(alb, 1.35); else if (!inset) alb = mul3(alb, 0.85); }
      else if (y < 0.97) alb = mul3([0.55, 0.36, 0.2], y < 0.93 ? 1.1 : 0.8);
      else if (y > MAN.ceil - 0.16) alb = [0.36, 0.24, 0.14];
      else { const cz = ((z % 0.46) + 0.46) % 0.46 - 0.23, row = Math.floor(y / 0.52), cyy = ((y % 0.52) + 0.52) % 0.52 - 0.26, czz = row % 2 ? (cz + 0.46 / 2 + 0.23) % 0.46 - 0.23 : cz;
        const r = Math.hypot(czz * 1.6, cyy), petal = Math.abs(Math.sin(Math.atan2(cyy, czz) * 3)) * 0.06 + 0.07;
        const motif = r < petal || (Math.abs(czz) < 0.012 && Math.abs(cyy) < 0.2) || (Math.abs(r - 0.16) < 0.008);
        alb = motif ? [0.3, 0.44, 0.33] : [0.13, 0.22, 0.17]; alb = mul3(alb, 0.92 + 0.08 * fbm(z * 20, y * 20, 2)); } }
    else { N = [0, 0, -1]; const x = P[0], y = P[1];
      if (Math.abs(x) < 0.62 && y < 2.05) { const inner = Math.abs(x) > 0.03 && y > 0.06; alb = inner ? wood(x, y * 0.3, 12, [[80, 46, 24], [40, 22, 12], [110, 70, 40]]) : [0.12, 0.08, 0.05];
        if (inner && ((Math.abs(Math.abs(x) - 0.32) < 0.2 && (Math.abs(y - 0.6) < 0.4 || Math.abs(y - 1.5) < 0.38)))) alb = mul3(alb, 0.75); }
      else alb = [0.13, 0.22, 0.17]; }
    return shade(P, N, alb, t);
  });
  // ---- props in 3D, drawn as projected sprites ----
  const sconce = (side, z, lit) => { const x = side === 'L' ? -0.99 : 0.99, [sx, sy, sc] = manorProject(x, 1.6, z), k = sc / 300;
    g.save(); g.translate(sx, sy); g.scale(k * 2.6, k * 2.6);
    const d = side === 'L' ? 1 : -1;
    g.fillStyle = '#3a2a14'; g.fillRect(d > 0 ? -2 : -4, -10, 6, 20);
    g.strokeStyle = '#a67c36'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(d * 10, 8, d * 14, 0); g.stroke();
    const bg = g.createLinearGradient(d * 8, 0, d * 20, 0); bg.addColorStop(0, '#6b4f1e'); bg.addColorStop(0.5, '#e8c070'); bg.addColorStop(1, '#6b4f1e');
    g.fillStyle = bg; g.beginPath(); g.ellipse(d * 14, 0, 7, 2.5, 0, 0, TAU); g.fill();
    g.fillStyle = lit ? '#f6ead0' : '#cfc2a4'; g.fillRect(d * 14 - 3, -14, 6, 14);
    g.strokeStyle = '#1a120a'; g.lineWidth = 1; g.beginPath(); g.moveTo(d * 14, -14); g.lineTo(d * 14 + 0.6, -17); g.stroke();
    g.restore(); return [sx + d * 14 * k * 2.6, sy - 14 * k * 2.6, k * 2.6]; };
  const near = sconce('L', 1.7, false); sconce('R', 7.6, false); sconce('L', 11.5, false);
  // ghost runner (async best run)
  const [gx, gy, gs] = manorProject(-0.22, 0, 6.2), gk = gs / 300;
  const gc = makeCanvas(), gg = ctxOf(gc); gg.translate(gx, gy); gg.scale(gk, gk); gg.fillStyle = 'rgba(150,225,255,.62)'; gg.strokeStyle = 'rgba(150,225,255,.62)'; gg.lineCap = 'round'; gg.lineJoin = 'round';
  // hood + head
  gg.beginPath(); gg.moveTo(0, -540); gg.bezierCurveTo(46, -540, 60, -490, 52, -452); gg.lineTo(-52, -452); gg.bezierCurveTo(-60, -490, -46, -540, 0, -540); gg.fill();
  // cloak flaring as it runs
  gg.beginPath(); gg.moveTo(-58, -452); gg.bezierCurveTo(-92, -360, -110, -260, -128, -170); gg.quadraticCurveTo(-40, -150, 0, -176); gg.quadraticCurveTo(50, -150, 112, -186); gg.bezierCurveTo(96, -280, 84, -370, 58, -452); gg.closePath(); gg.fill();
  // legs mid-stride
  gg.lineWidth = 40; gg.beginPath(); gg.moveTo(-30, -180); gg.lineTo(-40, -70); gg.lineTo(-46, 0); gg.stroke();
  gg.beginPath(); gg.moveTo(32, -180); gg.lineTo(58, -100); gg.lineTo(40, -40); gg.stroke();
  // candle arm out to the right
  gg.lineWidth = 30; gg.beginPath(); gg.moveTo(56, -420); gg.quadraticCurveTo(110, -390, 124, -330); gg.stroke();
  const gb = makeCanvas(), gbg = gb.getContext('2d'); gbg.filter = `blur(${2.5 * S}px)`; gbg.drawImage(gc, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.drawImage(gb, 0, 0); g.globalAlpha = 0.6; g.drawImage(gc, 0, 0); g.restore();
  // ---- foreground: gloved hand holding a brass chamberstick ----
  const fx = 280, fy = 640, FS = 0.86, tf = (x, y) => [fx + (x - fx) * FS, 800 + (y - 800) * FS];
  g.save(); g.translate(fx, 800); g.scale(FS, FS); g.translate(-fx, -800);
  const sl = g.createLinearGradient(300, 720, 390, 844); sl.addColorStop(0, '#2a1d17'); sl.addColorStop(1, '#0d0907');
  g.fillStyle = sl; g.beginPath(); g.moveTo(450, 730); g.bezierCurveTo(410, 742, 386, 790, 380, 860); g.lineTo(450, 860); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,170,100,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(448, 732); g.bezierCurveTo(410, 744, 388, 790, 382, 856); g.stroke();
  // dish
  const dish = g.createLinearGradient(170, 0, 350, 0); dish.addColorStop(0, '#4a3212'); dish.addColorStop(0.35, '#e9bf68'); dish.addColorStop(0.55, '#fff0c0'); dish.addColorStop(0.75, '#b88a3a'); dish.addColorStop(1, '#3a2610');
  g.fillStyle = '#2a1c0a'; g.beginPath(); g.ellipse(fx, 766, 92, 26, 0, 0, TAU); g.fill();
  g.fillStyle = dish; g.beginPath(); g.ellipse(fx, 760, 90, 24, 0, 0, TAU); g.fill();
  const inner = g.createRadialGradient(fx, 752, 4, fx, 756, 80); inner.addColorStop(0, '#8a6226'); inner.addColorStop(1, '#5a3c14');
  g.fillStyle = inner; g.beginPath(); g.ellipse(fx, 754, 74, 16, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,236,190,.6)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(fx, 760, 90, 24, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  // handle ring
  g.strokeStyle = '#c99a48'; g.lineWidth = 10; g.beginPath(); g.ellipse(fx + 100, 772, 20, 15, -0.2, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(fx + 100, 772, 22, 17, -0.2, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
  // candle: translucent wax, brighter near the flame
  const cw = 44, ch = 150, cx0 = fx - cw / 2, ctop = 752 - ch;
  const wg = g.createLinearGradient(cx0, 0, cx0 + cw, 0); wg.addColorStop(0, '#a8916c'); wg.addColorStop(0.3, '#efe1c4'); wg.addColorStop(0.62, '#fbf1dc'); wg.addColorStop(1, '#9d8460');
  g.fillStyle = wg; g.beginPath(); g.moveTo(cx0, 752); g.lineTo(cx0, ctop + 6); g.quadraticCurveTo(fx, ctop - 4, cx0 + cw, ctop + 6); g.lineTo(cx0 + cw, 752); g.closePath(); g.fill();
  const sss = g.createLinearGradient(0, ctop, 0, ctop + 60); sss.addColorStop(0, 'rgba(255,190,110,.55)'); sss.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = sss; g.fillRect(cx0, ctop, cw, 60);
  g.fillStyle = '#f6ead2'; for (const [dx2, l] of [[-14, 34], [6, 54], [15, 22]]) { g.beginPath(); g.roundRect(fx + dx2 - 3.5, ctop + 2, 7, l, 3.5); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(cx0 + cw * 0.58, ctop + 10, 3, ch - 20);
  g.strokeStyle = '#1a0f06'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, ctop + 2); g.quadraticCurveTo(fx + 1, ctop - 6, fx - 1, ctop - 10); g.stroke();
  // gloved fist around the ring handle
  const glove = g.createLinearGradient(330, 740, 392, 830); glove.addColorStop(0, '#5e3e2a'); glove.addColorStop(1, '#1c120b');
  g.fillStyle = glove; g.beginPath(); g.moveTo(336, 752); g.bezierCurveTo(352, 734, 384, 736, 396, 752); g.lineTo(400, 840); g.lineTo(352, 840);
  g.bezierCurveTo(334, 818, 326, 784, 336, 752); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.6; for (const y of [772, 792, 812]) { g.beginPath(); g.moveTo(336 + (y - 772) * 0.1, y); g.quadraticCurveTo(352, y + 5, 372, y + 2); g.stroke(); }
  g.strokeStyle = 'rgba(255,190,130,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(342, 750); g.bezierCurveTo(354, 738, 378, 738, 392, 750); g.stroke();
  // thumb resting on the ring
  g.fillStyle = '#4e3322'; g.beginPath(); g.ellipse(352, 752, 20, 9, -0.35, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,190,130,.45)'; g.beginPath(); g.ellipse(352, 750, 18, 7, -0.35, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.restore();
  // ---- emissive ----
  const em = makeCanvas(), eg = ctxOf(em);
  { const [qx, qy] = tf(fx - 1, ctop - 18); flame(eg, qx, qy, 11 * FS, { h: 52 * FS, lean: -10 * FS }); }
  const [ex, ey, es] = manorProject(0, 1.35, 16.2); for (const dxx of [-0.14, 0, 0.14]) { const [px2, py2, ps] = manorProject(dxx, 1.35 + (dxx === 0 ? 0.06 : 0), 16.2); flame(eg, px2, py2, ps * 0.03, { h: ps * 0.11 }); }
  const [hx, hy, hs] = manorProject(-0.22 + 124 / 300 * 6.2 / 6.2 * 0.0 + 0.19, 1.2, 6.2); flame(eg, hx, hy, hs * 0.035, { h: hs * 0.13, cols: [['rgba(60,170,255,.5)', 1.25], ['#3fb8ff', 1], ['#7fd6ff', 0.75], ['#d5f3ff', 0.5], ['#ffffff', 0.3]], blue: false });
  // door glow (moonlit room beyond)
  const [d0x, d0y] = manorProject(1, 1.0, 4.6); radial(eg, d0x - 4, d0y, 60, '90,130,230', 0.25);
  // draft: particles streaming out of the doorway across the corridor
  srand(31); eg.lineCap = 'round';
  for (let i = 0; i < 34; i++) { const z = MAN.door[0] + rnd() * (MAN.door[1] - MAN.door[0]), y = 0.3 + rnd() * 1.5, x0 = 0.96, x1 = 0.96 - (0.35 + rnd() * 0.9), zz = z - 0.6 - rnd() * 1.2;
    const [ax, ay] = manorProject(x0, y, z), [bx, by] = manorProject(x1, y - 0.05 + rnd() * 0.1, zz);
    const gr = eg.createLinearGradient(ax, ay, bx, by); gr.addColorStop(0, 'rgba(190,215,255,0)'); gr.addColorStop(0.35, `rgba(190,215,255,${0.18 + rnd() * 0.32})`); gr.addColorStop(1, 'rgba(190,215,255,0)');
    eg.strokeStyle = gr; eg.lineWidth = 0.6 + rnd() * 1.4; eg.beginPath(); eg.moveTo(ax, ay); eg.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + (rnd() - 0.5) * 20, bx, by); eg.stroke(); }
  // dust in the candle light
  for (let i = 0; i < 60; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 170; eg.fillStyle = `rgba(255,210,150,${0.1 + rnd() * 0.3})`; eg.beginPath(); eg.arc(fx + Math.cos(a) * r, tf(0, ctop - 40)[1] + Math.sin(a) * r * 0.8, 0.5 + rnd() * 0.9, 0, TAU); eg.fill(); }
  bloom(out, em, [4, 14, 44], [0.9, 0.7, 0.55]);
  vignette(g, 0.55, '0,0,0', 0.4);
  grain(out, 0.03, 19);
  out.marks = { sconce: near, ghost: [gx, gy - 560 * gk] };
  return out;
}
