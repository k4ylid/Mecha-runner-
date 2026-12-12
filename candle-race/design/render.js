const { chromium } = require('playwright');
(async () => {
  const names = process.argv.slice(2); const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.DSF || 3) });
  pg.on('pageerror', e => console.log('PAGEERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
  for (const n of names) { const t = Date.now();
    await pg.goto('file://' + __dirname + '/src/screen.html?s=' + n);
    await pg.waitForFunction(() => document.title === 'done' || document.title.startsWith('ERR'), null, { timeout: 120000 });
    const title = await pg.title(); if (title !== 'done') { console.log(n, title); continue; }
    await pg.locator('#phone').screenshot({ path: `${__dirname}/screens/${n}.png` }); console.log('ok', n, Date.now() - t, 'ms'); }
  await b.close();
})();
