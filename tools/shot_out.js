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
  const shots = [['out_ovest','terrazzo_salotto',-1.9,75,-.35],['out_nord','terrazzo',.3,75,-.15],['out_est','terrazzo_relax',1.2,75,-.3],['out_sud','terrazzo_lato',3.0,75,-.15]];
  for (const n of [false,true]) {
    await pg.evaluate(v=>window.__night(v), n);
    for (const [name,id,dy,fov,pitch] of shots) { await pg.evaluate(a=>window.__cam(...a), [id,dy,fov,pitch]); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${T}/${name}${n?'_n':''}.png` }); }
  }
  await pg.evaluate(v=>window.__night(v), false);
  await pg.evaluate(() => document.getElementById('mTop').click()); await pg.waitForTimeout(2500); await pg.screenshot({ path: `${T}/top.png` });
  console.log('errors', errs); await b.close();
})();
