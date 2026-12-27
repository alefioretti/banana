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
  const r = await pg.evaluate(() => { const c = {}; window.__scene.traverse(o => { if (o.isLight) { const k = o.type + (o.visible ? '' : '(hidden)') + (o.intensity === 0 ? '(0)' : ''); c[k] = (c[k] || 0) + 1; } }); return c; });
  const fps = async () => pg.evaluate(() => new Promise(res => { let n = 0, t0 = performance.now(); const f = () => { n++; window.__cam && window.__cam('render', n * .01, 65, 0); if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res(n / 4); }; requestAnimationFrame(f); }));
  const night = await fps();
  await pg.evaluate(() => window.__night(false)); await pg.waitForTimeout(1500);
  const day = await fps();
  console.log(JSON.stringify(r), 'fps night', night, 'day', day, errs); await b.close(); })();
