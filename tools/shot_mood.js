const { chromium } = require('playwright');
const PK=(process.env.THREE_DIR || require('path').join(__dirname, 'node_modules/three')).replace(/\/?$/, '/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs=[]; pg.on('pageerror', e=>errs.push(String(e)));
  await pg.route('**/*', r => { const u=r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ path: PK+'build/three.min.js', contentType:'application/javascript' });
    const m=u.match(/three@0\.128\.0\/(examples\/js\/.*)$/); if (m) return r.fulfill({ path: PK+m[1], contentType:'application/javascript' });
    if (u.startsWith('http')) return r.abort(); return r.continue(); });
  const html = require('fs').readFileSync(process.argv[2],'utf8');
  await pg.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');
  await pg.waitForTimeout(5000);
  await pg.addStyleTag({ content: '#panel,#dpad,#toast{display:none!important}' });
  const T = process.argv[3]; require('fs').mkdirSync(T,{recursive:true});
  await pg.evaluate(() => window.__night(true));
  for (const [v, tv] of [['libreria','attuale'],['vetrine','attuale'],['tv','attuale'],['tv','living'],['tv','living2'],['camera','attuale']]) {
    await pg.evaluate(k => window.__tv(k), tv); await pg.evaluate(id => window.__view(id), v); await pg.waitForTimeout(1800);
    await pg.screenshot({ path: `${T}/${v}_${tv}.png` }); }
  console.log('errors', errs); await b.close();
})();
