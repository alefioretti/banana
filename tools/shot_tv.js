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
  const T = process.argv[3]; require('fs').mkdirSync(T,{recursive:true});
  await pg.screenshot({ path: `${T}/panel.png` });
  await pg.addStyleTag({ content: '#panel,#dpad,#toast{display:none!important}' });
  if (process.env.TVL) await pg.evaluate(v => window.__tvl(v), process.env.TVL);
  for (const n of [false, true]) { await pg.evaluate(v=>window.__night(v), n);
    for (const k of ['attuale','living','living2']) { await pg.evaluate(k=>window.__tv(k), k);
      for (const v of (n ? ['tv'] : ['tv','divano','libreria','passaggio'])) { await pg.evaluate(id => window.__view(id), v); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${T}/${k}_${v}${n?'_n':''}.png` }); } } }
  console.log('errors', errs); await b.close();
})();
