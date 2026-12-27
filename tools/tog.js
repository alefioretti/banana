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
  { await pg.evaluate(() => document.querySelector("#nightSeg [data-n=night]").click()); await pg.waitForTimeout(1500); }
  for (let k = 0; k < 2; k++) for (const n of ['day', 'night']) { await pg.evaluate(n => document.querySelector(`#nightSeg [data-n=${n}]`).click(), n); await pg.waitForTimeout(1200); }
  await pg.evaluate(() => document.querySelector('#nightSeg [data-n=day]').click()); await pg.waitForTimeout(800);
  console.log('toggle errors', errs); await b.close(); })();
