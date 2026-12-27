const { chromium } = require('playwright');
const PK=(process.env.THREE_DIR || require('path').join(__dirname, 'node_modules/three')).replace(/\/?$/, '/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs=[]; pg.on('pageerror', e=>errs.push(String(e)));
  await pg.route('**/*', r => { const u=r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ path: PK+'build/three.min.js', contentType:'application/javascript' });
    const m=u.match(/three@0\.128\.0\/(examples\/js\/.*)$/); if (m) return r.fulfill({ path: PK+m[1], contentType:'application/javascript' });
    if (u.startsWith('http')) return r.abort(); return r.continue(); });
  await pg.setContent('<!doctype html><html><body>'+require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../casa/index.html'),'utf8')+'</body></html>');
  await pg.waitForTimeout(5000); await pg.evaluate(() => window.__view("tavolo")); await pg.waitForTimeout(1000);
  const hint = () => pg.$eval('#corrHint', e => e.textContent);
  console.log('start', await hint());
  await pg.click('#kitSeg button[data-k=off]'); await pg.waitForTimeout(1500); console.log('off', await hint()); await pg.screenshot({ path: 'ui_off.png' });
  await pg.click('#kitSeg button[data-k=on]'); await pg.waitForTimeout(1500); console.log('on', await hint()); await pg.screenshot({ path: 'ui_on.png' });
  await pg.click('#doorSeg button[data-d=closed]'); await pg.waitForTimeout(2000); console.log('doors closed ok');
  console.log('errors', errs); await b.close();
})();
