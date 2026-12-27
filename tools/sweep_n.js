const { chromium } = require('playwright');
const PK=(process.env.THREE_DIR || require('path').join(__dirname, 'node_modules/three')).replace(/\/?$/, '/');
const FILE = process.argv[2] || require('path').join(__dirname, '../casa/index.html'), TAG = process.argv[3] || 'sw';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs=[]; pg.on('pageerror', e=>errs.push(String(e)));
  await pg.route('**/*', r => { const u=r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ path: PK+'build/three.min.js', contentType:'application/javascript' });
    const m=u.match(/three@0\.128\.0\/(examples\/js\/.*)$/); if (m) return r.fulfill({ path: PK+m[1], contentType:'application/javascript' });
    if (u.startsWith('http')) return r.abort(); return r.continue(); });
  const html = require('fs').readFileSync(FILE,'utf8');
  await pg.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');
  await pg.waitForTimeout(5000);
  if (process.env.NIGHT) { await pg.evaluate(() => document.querySelector("#nightSeg [data-n=night]").click()); await pg.waitForTimeout(1500); }
  await pg.addStyleTag({ content: '#panel,#dpad,#toast{display:none!important}' });
  const ids = (html.match(/\{ id: '([a-z_]+)', name:/g) || []).map(s => s.match(/'([a-z_]+)'/)[1]);
  const only = process.argv[4] ? process.argv[4].split(',') : null; if (only) ids.splice(0, ids.length, ...ids.filter(i => only.includes(i)));
  require('fs').mkdirSync(TAG, { recursive: true });
  for (const v of ids) { await pg.evaluate(id => window.__view(id), v); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${TAG}/${v}.png` }); }
  if (!only) { await pg.evaluate(() => document.getElementById('mTop').click()); await pg.waitForTimeout(2500); await pg.screenshot({ path: `${TAG}/zz_top.png` }); }
  console.log(ids.length, 'views; errors', errs); await b.close();
})();
