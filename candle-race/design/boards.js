const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 2160, height: 1200 }, deviceScaleFactor: 2 });
  for (const [n, file] of [['overview', '01-app-overview'], ['results', '02-results-and-ads'], ['system', '03-design-system']]) {
    await pg.goto('file://' + __dirname + '/src/boards.html?b=' + n); await pg.waitForFunction(() => document.title === 'done');
    await pg.locator('.board').screenshot({ path: `${__dirname}/boards/${file}.png` }); console.log('ok', file); }
  await b.close(); })();
