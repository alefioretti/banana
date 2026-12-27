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
  await pg.evaluate(() => window.__view('libreria')); await pg.waitForTimeout(2500);
  require('fs').mkdirSync('tm',{recursive:true});
  await pg.screenshot({ path: 'tm/0_base.png' });
  const st = () => pg.evaluate(() => ({ labels: document.querySelectorAll('.lbl.measure').length, groups: window.__meas().groups }));
  await pg.evaluate(() => document.getElementById('bMeasure').click());
  for (const [x, y] of [[250, 330], [650, 330], [300, 420], [700, 420]]) { await pg.mouse.click(x, y); await pg.waitForTimeout(400); }
  await pg.waitForTimeout(1500); await pg.screenshot({ path: 'tm/1_two.png' }); console.log('after 2', JSON.stringify(await st()));
  await pg.evaluate(() => document.getElementById('bUndo').click()); await pg.waitForTimeout(1500); await pg.screenshot({ path: 'tm/2_undo.png' }); console.log('after undo', JSON.stringify(await st()));
  await pg.evaluate(() => document.getElementById('bClear').click()); await pg.waitForTimeout(1500); await pg.screenshot({ path: 'tm/3_clear.png' }); console.log('after clear', JSON.stringify(await st()), 'measuring', await pg.evaluate(() => window.__meas().measuring));
  // airport hidden: picks must not land on hidden shelves
  const hid = await pg.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); let n = 0; for (let k = 0; k < 20; k++) if (window.__meas().pickHidden(r.left + r.width * (.1 + k * .04), r.top + r.height * .45)) n++; return n; });
  console.log('pick on hidden airport', hid, 'errors', errs); await b.close();
})();
