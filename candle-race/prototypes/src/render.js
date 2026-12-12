const { chromium } = require('playwright');
(async () => {
  const which = process.argv.slice(2).map(Number);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: +(process.env.DSF||1) });
  pg.on('pageerror', e => console.log('ERR', e.message));
  pg.on('console', m => m.type()==='error' && console.log('CONSOLE', m.text()));
  for (const p of which) {
    await pg.goto('file://' + __dirname + '/index.html?p=' + p);
    await pg.waitForFunction(() => document.title === 'done', null, { timeout: 15000 });
    const names = ['','ember-noir','paper-theatre','wax-and-pixel','manor-ghost-run','neon-wick','little-wick','ink-and-ember'];
    await pg.locator('#c').screenshot({ path: `${__dirname}/../0${p}-${names[p]}.png` });
    console.log('ok', p);
  }
  await b.close();
})();
