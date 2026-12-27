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
  const html = require('fs').readFileSync(process.argv[2],'utf8').replace("  { id: 'angolo',", "  { id: 'hood', name: 'h', x: 165, y: 210, tx: 165, ty: 0 },\n  { id: 'hood2', name: 'h2', x: 330, y: 200, tx: 140, ty: 0 },\n  { id: 'hood3', name: 'h3', x: 210, y: 110, tx: 205, ty: 0 },\n  { id: 'angolo',");
  await pg.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');
  await pg.waitForTimeout(5000);
  await pg.addStyleTag({ content: '#panel,#dpad,#toast{display:none!important}' });
  const T = process.argv[3]; require('fs').mkdirSync(T,{recursive:true});
  for (const [v, p, n] of [['hood', 0, false], ['hood2', 0, false], ['hood', 0, true], ['hood3', 0, false]]) {
    await pg.evaluate(n => window.__night(n), n); await pg.evaluate(([v, p]) => window.__cam(v, 0, 60, p), [v, p]); await pg.waitForTimeout(2000);
    await pg.screenshot({ path: `${T}/${v}${n ? '_n' : ''}.png` }); }
  console.log('errors', errs); await b.close();
})();
