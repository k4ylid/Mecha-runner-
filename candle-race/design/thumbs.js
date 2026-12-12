// Exports the four world-card thumbnails (no text baked in) for the Godot home screen.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.goto('file://' + __dirname + '/src/screen.html?s=__none');
  await pg.waitForFunction(() => typeof renderEmber === 'function');
  const out = await pg.evaluate(() => {
    const pxc = (() => { const big = renderPixel({ hud: false }), c = document.createElement('canvas'); c.width = 101 * 5; c.height = 106 * 5; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(big, 15 * PXS, 124 * PXS, 101 * PXS, 106 * PXS, 0, 0, c.width, c.height); return c.toDataURL('image/png'); })();
    return { ember: crop(renderEmber(), 50, 290, 280, 295), paper: crop(renderPaper(), 30, 330, 330, 348), pixel: pxc, manor: crop(renderManor(), 20, 180, 350, 369) };
  });
  for (const [k, v] of Object.entries(out)) { fs.writeFileSync(`${__dirname}/../game/art/thumbs/${k}.png`, Buffer.from(v.split(',')[1], 'base64')); console.log('ok', k); }
  await b.close();
})();
