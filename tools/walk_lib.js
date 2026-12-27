const { chromium } = require('playwright');
const PK=(process.env.THREE_DIR || require('path').join(__dirname, 'node_modules/three')).replace(/\/?$/, '/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 800, height: 500 } });
  const errs=[]; pg.on('pageerror', e=>errs.push(String(e)));
  await pg.route('**/*', r => { const u=r.request().url();
    if (u.includes('three.min.js')) return r.fulfill({ path: PK+'build/three.min.js', contentType:'application/javascript' });
    const m=u.match(/three@0\.128\.0\/(examples\/js\/.*)$/); if (m) return r.fulfill({ path: PK+m[1], contentType:'application/javascript' });
    if (u.startsWith('http')) return r.abort(); return r.continue(); });
  const html = require('fs').readFileSync(process.argv[2] || require('path').join(__dirname, '../casa/index.html'),'utf8');
  await pg.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body>'+html+'</body></html>');
  await pg.waitForTimeout(4000); await pg.evaluate(k=>window.__lib(k), process.env.LIB||'attuale');
  const paths = {
    'ingresso->soggiorno': [[610,330],[540,360],[480,360],[440,380],[430,250]],
    'dis->camera grande': [[610,360],[835,360],[835,440],[835,480],[866,530],[866,580],[905,600],[1000,640]],
    'dis->cameretta->finestra': [[610,360],[532,400],[532,470],[532,530],[520,640],[520,715],[640,720]],
    'dis->bagno': [[850,370],[895,370],[950,380]],
    'dis->studio->wc': [[840,350],[840,300],[840,250],[1000,119],[1060,119],[1105,119],[1110,200]],
    'soggiorno->terrazzo': [[60,534],[20,534],[-20,534],[-80,534],[-110,460],[-110,250],[-110,180],[-62,120],[-62,-150]],
    'dis->studio->portafinestra': [[840,350],[840,300],[840,250],[850,185],[960,130],[1000,60],[1020,-20]],
    'studio->orto->relax': [[1000,60],[1020,-20],[1020,-120],[1260,-120],[1340,-120],[1340,100],[1340,300],[1340,500],[1330,590],[1270,610],[1255,780]],
    'cucina->terrazzo/stenditoio': [[440,200],[440,36],[310,30],[310,-20],[310,-80],[310,-150]]
  };
  for (const [k, pts] of Object.entries(paths)) {
    const res = await pg.evaluate(pts => { const out=[]; for (let i=0;i<pts.length-1;i++){ const [x0,z0]=pts[i],[x1,z1]=pts[i+1]; for(let t=0;t<=1;t+=.05){ const x=x0+(x1-x0)*t, z=z0+(z1-z0)*t; if(!window.__wk(x,z)) { out.push([Math.round(x),Math.round(z)]); break; } } } return out; }, pts);
    console.log(k, res.length ? 'BLOCKED at '+JSON.stringify(res) : 'ok');
  }
  console.log(errs); await b.close();
})();
