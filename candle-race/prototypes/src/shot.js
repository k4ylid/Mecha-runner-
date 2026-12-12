const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1480, height: 800 }, deviceScaleFactor: 1.5 });
await p.goto('file://' + __dirname + '/overview.html'); await p.waitForLoadState('networkidle');
await p.screenshot({ path: __dirname + '/../00-overview-all-7.png', fullPage: true }); await b.close(); })();
