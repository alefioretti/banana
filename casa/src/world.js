// ---------- Terrace shell (from the site photos): grey stone-look 30x30 tiles, cream rough-rendered parapets with grey aluminium coping,
// white flat-bar railings on a light marble curb between rendered pillars. Edge layout per open side (letters as in the plan sent to the client).
const TER = {};
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function uvBox(w, h, d, tu, tv = tu) { // box whose texture repeats every tu x tv cm on every face (instead of stretching)
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, uv.getY(i) * dims[f][1] / tv); }
  return g;
}
function terraceMats() {
  if (TER.tile) return;
  const rnd = seeded(91);
  { // floor tiles: 4 x 4 tiles of 30 cm per 120 cm repeat, grey quartzite look with light swirls and thin light grout
    const N = 512, T = N / 4, [c, g] = canvas(N);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const b = 150 + rnd() * 16; g.fillStyle = `rgb(${b},${b + 3},${b + 5})`; g.fillRect(i * T, j * T, T, T);
      for (let k = 0; k < 7; k++) { const x = i * T + rnd() * T, y = j * T + rnd() * T, r = 12 + rnd() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r);
        const l = rnd() < .6; gr.addColorStop(0, l ? 'rgba(225,226,224,.35)' : 'rgba(110,112,112,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.save(); g.beginPath(); g.rect(i * T, j * T, T, T); g.clip(); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
      for (let k = 0; k < 900; k++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(235,236,234,.35)' : 'rgba(90,92,94,.28)'; g.fillRect(i * T + rnd() * T, j * T + rnd() * T, 1 + rnd() * 2, 1 + rnd() * 2); }
    }
    g.fillStyle = '#d4d3ce'; for (let i = 0; i <= 4; i++) { g.fillRect(i * T - 2, 0, 4, N); g.fillRect(0, i * T - 2, N, 4); }
    const t = tex(c); t.repeat.set(1 / 120, 1 / 120); TER.floorTex = t;
    TER.tile = new THREE.MeshStandardMaterial({ map: t, roughness: .85, envMapIntensity: ENV * .35 });
    const ts = tex(c); ts.repeat.set(1, 1); TER.skirt = new THREE.MeshStandardMaterial({ map: ts, roughness: .85 });
  }
  { // rough (graffiato) cream render: colour speckles + bump, 60 cm repeat
    const N = 256, [c, g] = canvas(N), [cb, gb] = canvas(N);
    g.fillStyle = '#ece5d3'; g.fillRect(0, 0, N, N); gb.fillStyle = '#808080'; gb.fillRect(0, 0, N, N);
    for (let k = 0; k < 9000; k++) { const x = rnd() * N, y = rnd() * N, s = 1 + rnd() * 2.2, v = rnd();
      g.fillStyle = v < .5 ? 'rgba(255,252,240,.45)' : 'rgba(170,160,140,.28)'; g.fillRect(x, y, s, s);
      gb.fillStyle = v < .5 ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.5)'; gb.fillRect(x, y, s, s); }
    TER.render = new THREE.MeshStandardMaterial({ map: tex(c), bumpMap: tex(cb, false), bumpScale: .6, roughness: .97, envMapIntensity: ENV * .25 });
    TER.renderOut = TER.render; // same finish on the outer faces
  }
  { // light marble curb with faint veins
    const N = 256, [c, g] = canvas(N); g.fillStyle = '#e3ded4'; g.fillRect(0, 0, N, N);
    g.strokeStyle = 'rgba(150,140,125,.35)'; g.lineWidth = 1;
    for (let k = 0; k < 14; k++) { g.beginPath(); let x = rnd() * N, y = rnd() * N; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - .3) * 40; y += (rnd() - .5) * 30; g.lineTo(x, y); } g.stroke(); }
    TER.marble = new THREE.MeshStandardMaterial({ map: tex(c), roughness: .45, envMapIntensity: ENV * .6 });
  }
  TER.coping = new THREE.MeshStandardMaterial({ color: 0xc3c8ca, metalness: .55, roughness: .45, envMapIntensity: ENV * .9 });
  TER.rail = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: .42, envMapIntensity: ENV * .7 });
  TER.copper = new THREE.MeshStandardMaterial({ color: 0x5e3a26, metalness: .5, roughness: .5, envMapIntensity: ENV * .7 });
}
// per open edge of HOUSE.outdoor (index in the polygon): segments along the edge [kind, from, to] in cm from the edge start
// A, E, G railing between pillars; B, C, D, H rendered wall; I and F wall in the half near the north, railing in the half near the south end
const PIL = 28;
function terraceLayout() {
  const P = HOUSE.outdoor, L = i => Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]);
  const railAll = i => [['pillar', 0, PIL], ['rail', PIL, L(i) - PIL], ['pillar', L(i) - PIL, L(i)]];
  const F = L(5), I = L(11);
  return {
    0: railAll(0), 1: [['wall', 0, L(1)]], 2: [['wall', 0, L(2)]], 3: [['wall', 0, L(3)]], 4: railAll(4),
    5: [['wall', 0, 620], ['pillar', 620, 620 + PIL], ['rail', 620 + PIL, F - PIL], ['pillar', F - PIL, F]],
    6: [['rail', 24, L(6) - PIL], ['pillar', L(6) - PIL, L(6)]],
    10: [['wall', 0, L(10)]],
    11: [['pillar', 0, PIL], ['rail', PIL, 500], ['pillar', 500, 500 + PIL], ['wall', 500 + PIL, I]]
  };
}
function edgeMesh(ei, s0, s1, in0, in1, y0, y1, geo, mat, cast = true) { // place geo (built along +x) between s0..s1, from in0..in1 cm inside the edge
  const m = new THREE.Mesh(geo, mat), [cx, cy] = along(ei, (s0 + s1) / 2), o = (in0 + in1) / 2;
  m.position.set(cx + ei.nx * o, (y0 + y1) / 2, cy + ei.ny * o); m.rotation.y = Math.atan2(-ei.uy, ei.ux);
  m.castShadow = cast; m.receiveShadow = true; world.add(m); return m;
}
function buildTerraceShell() {
  terraceMats();
  const P = HOUSE.outdoor, lay = terraceLayout(), bars = [], WT = 15, CH = 100;
  for (const [k, segs] of Object.entries(lay)) {
    const i = +k, ei = edgeInfo({ a: P[i], b: P[(i + 1) % P.length] });
    for (const [kind, s0, s1] of segs) {
      const len = s1 - s0; if (len < 1) continue;
      if (kind === 'wall') {
        edgeMesh(ei, s0, s1, 0, WT, 0, CH, uvBox(len, CH, WT, 60), TER.render);
        edgeMesh(ei, s0 - 2, s1 + 2, -2, WT + 2, CH, CH + 4, new THREE.BoxGeometry(len + 4, 4, WT + 4), TER.coping);
        edgeMesh(ei, s0, s1, WT, WT + 1, 0, 8, uvBox(len, 8, 1, 30, 30), TER.skirt, false);       // tile skirting on the inner face
      } else if (kind === 'pillar') {
        edgeMesh(ei, s0, s1, 0, 24, 0, CH + 6, uvBox(len, CH + 6, 24, 60), TER.render);
        edgeMesh(ei, s0 - 2, s1 + 2, -2, 26, CH + 6, CH + 10, new THREE.BoxGeometry(len + 4, 4, 28), TER.coping);
        edgeMesh(ei, s0, s1, 24, 25, 0, 8, uvBox(len, 8, 1, 30, 30), TER.skirt, false);
      } else { // railing: marble curb, posts every ~125 cm, flat top rail, two flat cross bars, staggered vertical bars every 11 cm
        edgeMesh(ei, s0, s1, 0, 20, 0, 9, uvBox(len, 9, 20, 80), TER.marble);
        const RI = 6, n = Math.max(1, Math.round(len / 125));
        edgeMesh(ei, s0, s1, RI - 2.5, RI + 2.5, CH - 1.6, CH, new THREE.BoxGeometry(len, 1.6, 5), TER.rail);
        for (const y of [24, 76]) edgeMesh(ei, s0, s1, RI + .6, RI + 1.6, y, y + 4, new THREE.BoxGeometry(len, 4, 1), TER.rail);
        for (let p = 0; p <= n; p++) { const s = s0 + 2 + (len - 4) * p / n; edgeMesh(ei, s - 2, s + 2, RI - .6, RI + .6, 9, CH - 1.6, new THREE.BoxGeometry(4, CH - 10.6, 1.2), TER.rail); }
        let alt = 0;
        for (let s = s0 + 8; s < s1 - 6; s += 11) { const hi = alt++ % 2 === 0, y0 = hi ? 16 : 13, y1 = hi ? 92 : 86, [x, z] = along(ei, s);
          bars.push([x + ei.nx * (RI - 1.2), (y0 + y1) / 2, z + ei.ny * (RI - 1.2), y1 - y0, Math.atan2(-ei.uy, ei.ux)]); }
      }
    }
  }
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 1, 1), TER.rail, bars.length), o = new THREE.Object3D();
  bars.forEach(([x, y, z, h, r], k) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(1, h, 1); o.updateMatrix(); bm.setMatrixAt(k, o.matrix); });
  bm.castShadow = true; bm.receiveShadow = true; world.add(bm);
  // tile skirting along the house walls is skipped (door-windows); copper gutters at the eaves and downpipes at the outer corners
  const HP = HOUSE.house;
  for (let i = 0; i < HP.length; i++) {
    const a = HP[i], b = HP[(i + 1) % HP.length], ei = edgeInfo({ a, b });
    edgeMesh(ei, -8, ei.L + 8, -14, -1, H + 6, H + 20, new THREE.BoxGeometry(ei.L + 16, 14, 13), TER.copper, false);              // dark eave fascia
    const gut = new THREE.CylinderGeometry(6.5, 6.5, ei.L + 16, 10, 1, true, 0, Math.PI); gut.rotateZ(Math.PI / 2); gut.rotateX(Math.PI);
    edgeMesh(ei, -8, ei.L + 8, -21, -9, H + 2, H + 14, gut, TER.copper, false);
  }
  for (const [x, z] of [[-38, -38], [-38, 735], [1211, -38], [1211, 880]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, H + 10, 10), TER.copper); p.position.set(x, (H + 10) / 2, z); world.add(p);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 14, 10), TER.copper); sh.rotation.z = Math.PI / 2.6; sh.position.set(x, 8, z); world.add(sh);
  }
}

// ---------- The neighbourhood around the house (from the photos): the block under the terrace, two streets meeting at the north-west corner,
// parked cars, white garden fences, street lamps, 1960s-70s blocks with orange brick panels and cream bands, cream/yellow/pink houses,
// hipped terracotta roofs, stone pines, cypresses, cedars, round bushes; gradient sky with a few clouds and wooded hills on the horizon.
// Cheap on purpose: merged geometry per material, instancing, no shadows, no extra lights (lit windows and lamp heads are self-lit at night).
const GY = -950; // street level (the flat is on the 4th floor)
const WM = {};
function mergeGeos(list) { // non-indexed merge of position/normal/uv
  let n = 0; const gs = list.map(g => { const ng = g.index ? g.toNonIndexed() : g; n += ng.attributes.position.count; return ng; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of gs) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  m.computeBoundingSphere(); return m;
}
const BAY = 360, FLOOR = 300; // facade module
function facadeTex(style, seed) { // 4 bays x 4 floors per texture, plus a night map with some windows lit
  const W = 1024, Hh = 1024, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  const e = document.createElement('canvas'); e.width = W; e.height = Hh; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, Hh);
  const rnd = seeded(seed), bw = W / 4, fh = Hh / 4;
  const S = { brick: ['#efe6d3', '#b8643f'], cream: ['#ece2cc', '#ece2cc'], yellow: ['#e5c07a', '#e5c07a'], pink: ['#e6b9a2', '#e6b9a2'], own: ['#eeebe4', '#eeebe4'], white: ['#efece5', '#efece5'] }[style];
  g.fillStyle = S[0]; g.fillRect(0, 0, W, Hh);
  for (let f = 0; f < 4; f++) {
    const y = f * fh;
    if (style === 'brick') { g.fillStyle = S[1]; g.fillRect(0, y + fh * .24, W, fh * .76);
      g.strokeStyle = 'rgba(90,40,20,.25)'; g.lineWidth = 1; for (let yy = y + fh * .24; yy < y + fh; yy += 6) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } }
    else { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y, W, fh * .07); }
    for (let b = 0; b < 4; b++) {
      const x = b * bw, ww = bw * (style === 'own' ? .36 : .32), wh = fh * .5, wx = x + (bw - ww) / 2, wy = y + fh * .3;
      const balcony = (style === 'brick' || style === 'own') ? (b % 2 === 0) : rnd() < .25;
      g.fillStyle = '#f2eee6'; g.fillRect(wx - 6, wy - 6, ww + 12, wh + (balcony ? fh * .2 : 12));          // frame
      const lit = rnd() < .38;
      g.fillStyle = '#2e343b'; g.fillRect(wx, wy, ww, balcony ? fh * .64 : wh);                              // glass (door-window on balconies)
      const shut = rnd(); g.fillStyle = style === 'cream' || style === 'pink' ? '#7a5a3e' : '#d9d2c4';
      g.fillRect(wx, wy, ww, (balcony ? fh * .64 : wh) * shut * .7);                                       // roller shutter part-down
      if (lit) { ge.fillStyle = `rgba(255,${190 + rnd() * 40 | 0},${110 + rnd() * 50 | 0},1)`; ge.fillRect(wx, wy + (balcony ? fh * .64 : wh) * shut * .7, ww, (balcony ? fh * .64 : wh) * (1 - shut * .7)); }
      if (balcony) { const by = wy + fh * .42; g.fillStyle = 'rgba(245,245,242,.95)'; g.fillRect(x + bw * .12, by, bw * .76, 4);
        for (let k = x + bw * .12; k <= x + bw * .88; k += 7) g.fillRect(k, by, 2, fh * .26); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + bw * .12, by + fh * .26, bw * .76, 6); }
    }
  }
  g.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 2500; k++) g.fillRect(rnd() * W, rnd() * Hh, 2, 2);
  const t = tex(c), te = tex(e); return [t, te];
}
function roofTex() {
  const N = 256, [c, g] = canvas(N); g.fillStyle = '#b0603e'; g.fillRect(0, 0, N, N); const rnd = seeded(5);
  for (let y = 0; y < N; y += 16) { g.fillStyle = 'rgba(70,25,10,.35)'; g.fillRect(0, y, N, 3);
    for (let x = (y / 16) % 2 * 10; x < N; x += 20) { g.fillStyle = `rgba(${rnd() < .5 ? '255,200,160' : '90,40,20'},${.08 + rnd() * .14})`; g.fillRect(x, y + 3, 18, 13); } }
  const t = tex(c); return t;
}
function noiseTex(base, a, b, n, size = 256, seed = 3) {
  const [c, g] = canvas(size), rnd = seeded(seed); g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let k = 0; k < n; k++) { g.fillStyle = rnd() < .5 ? a : b; const s = 1 + rnd() * 3; g.fillRect(rnd() * size, rnd() * size, s, s); }
  return tex(c);
}
function hipRoof(w, d, h) { // hipped roof over a w x d box (centred), ridge along the long side
  const sw = w >= d, a = (sw ? w : d) / 2, b = (sw ? d : w) / 2, r = Math.max(0, a - b), P = [];
  const C = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]], R0 = [-r, h, 0], R1 = [r, h, 0];
  const tri = (p, q, s) => P.push(...p, ...q, ...s);
  tri(C[0], R0, R1); tri(C[0], R1, C[1]); tri(C[2], R1, R0); tri(C[2], R0, C[3]); tri(C[1], R1, C[2]); tri(C[3], R0, C[0]);
  const g = new THREE.BufferGeometry(); const arr = new Float32Array(P);
  if (!sw) for (let i = 0; i < arr.length; i += 3) { const x = arr[i]; arr[i] = arr[i + 2]; arr[i + 2] = x; }
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const uv = new Float32Array(arr.length / 3 * 2); for (let i = 0, j = 0; i < arr.length; i += 3, j += 2) { uv[j] = arr[i] / 200; uv[j + 1] = (arr[i + 2] + arr[i + 1]) / 200; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g; // drawn double-sided
}
function lowTree(r, detail, sy, seed) { // irregular low-poly blob
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, rnd = seeded(seed);
  const cache = new Map();
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`;
    if (!cache.has(k)) cache.set(k, .78 + rnd() * .4); const f = cache.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * sy, p.getZ(i) * f); }
  g.computeVertexNormals(); return g;
}
function buildWorld() {
  if (!WM.ground) {
    const mk = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .95, envMapIntensity: ENV * .2 }, o));
    const gr = noiseTex('#6f7c48', 'rgba(140,150,90,.5)', 'rgba(60,70,40,.5)', 6000, 256, 11); gr.repeat.set(1 / 300, 1 / 300);
    const as = noiseTex('#55585b', 'rgba(110,112,114,.5)', 'rgba(40,42,44,.5)', 9000, 256, 12); as.repeat.set(1 / 250, 1 / 250);
    const gv = noiseTex('#cfc4ad', 'rgba(240,235,220,.6)', 'rgba(150,140,120,.5)', 9000, 256, 13); gv.repeat.set(1 / 200, 1 / 200);
    const sw = noiseTex('#b4b0a8', 'rgba(220,218,212,.4)', 'rgba(120,118,112,.4)', 4000, 256, 14); sw.repeat.set(1 / 150, 1 / 150);
    Object.assign(WM, { ground: mk({ map: gr }), asphalt: mk({ map: as }), gravel: mk({ map: gv }), walk: mk({ map: sw }),
      line: mk({ color: 0xe8e8e4 }), fence: mk({ color: 0xf1f0ec, roughness: .6 }), low: mk({ color: 0xd8d2c4 }),
      roof: mk({ map: roofTex(), roughness: .85, side: THREE.DoubleSide }), pole: mk({ color: 0x6f7376, metalness: .4, roughness: .6 }),
      lamp: new THREE.MeshStandardMaterial({ color: 0xe9e6dc, emissive: 0xffd49a, emissiveIntensity: 0 }),
      trunk: mk({ color: 0x6b4a36 }), pine: mk({ color: 0x3e5530 }), cypress: mk({ color: 0x2d4628 }),
      cedar: mk({ color: 0x45604f }), leafy: mk({ color: 0x667a42 }), bush: mk({ color: 0x4d6a2f }),
      bare: mk({ color: 0x7f735c }), wheel: mk({ color: 0x1d1f21 }), glass: mk({ color: 0x23292f, roughness: .2, metalness: .3, envMapIntensity: ENV }),
      car: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .4, envMapIntensity: ENV * .9 }) });
    WM.fac = {};
    [['brick', 21], ['cream', 22], ['yellow', 23], ['pink', 24], ['own', 25], ['white', 26]].forEach(([s, sd]) => { const [t, te] = facadeTex(s, sd);
      t.repeat.set(1 / (4 * BAY), 1 / (4 * FLOOR)); te.repeat.copy(t.repeat);
      WM.fac[s] = new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 0, roughness: .92, envMapIntensity: ENV * .2 }); });
    WM.night = [...Object.values(WM.fac), WM.lamp];
  }
  const G = new THREE.Group(); G.name = 'world'; world.add(G);
  const add = (geo, mat, cast = false) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = !cast ? false : true; G.add(m); return m; };
  const flat = (x0, z0, x1, z1, y, mat) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 100 * 100, uv.getY(i) * (z1 - z0) / 100 * 100);
    g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); return g; };
  const worldUV = g => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i)); return g; };
  // ground, gardens, roads (west street x -1894..-1194, north street z -1880..-1180, east lane x 2350..2950)
  add(worldUV(flat(-8000, -8000, 8000, 8000, GY, WM.ground)), WM.ground);
  const gravel = [[-1044, -1030, 1950, 1300], [1950, -900, 2350, 1500]].map(([a, b, c, d]) => worldUV(flat(a, b, c, d, GY + .5)));
  add(mergeGeos(gravel), WM.gravel);
  const roads = [[-1894, -8000, -1194, 8000], [-8000, -1880, 8000, -1180], [2350, -1180, 2950, 8000]].map(([a, b, c, d], k) => worldUV(flat(a, b, c, d, GY + 1 + k * .3)));
  add(mergeGeos(roads), WM.asphalt);
  const walks = [];
  const wbox = (x0, z0, x1, z1) => { const g = uvBox(x1 - x0, 15, z1 - z0, 150); g.translate((x0 + x1) / 2, GY + 7.5, (z0 + z1) / 2); walks.push(worldUV(g)); };
  wbox(-1194, -1030, -1044, 8000); wbox(-2044, -8000, -1894, -2030); wbox(-2044, -1030, -1894, 8000); wbox(-8000, -1180, -2044, -1030); wbox(-1194, -1180, 2350, -1030); wbox(2950, -1180, 8000, -1030); wbox(-1194, -8000, -1044, -2030);
  wbox(-8000, -2030, -2044, -1880); wbox(-1194, -2030, 8000, -1880); wbox(2200, -1030, 2350, 8000); wbox(2950, -1030, 3100, 8000);
  add(mergeGeos(walks), WM.walk);
  const lines = [];
  for (let z = -7800; z < 7800; z += 600) if (z < -2100 || z > -950) { const g = new THREE.BoxGeometry(12, .4, 300); g.translate(-1544, GY + 1.6, z); lines.push(g); }
  for (let x = -7800; x < 7800; x += 600) if (x < -2100 || x > -950) { const g = new THREE.BoxGeometry(300, .4, 12); g.translate(x, GY + 1.6, -1530); lines.push(g); }
  for (let k = 0; k < 8; k++) { const g = new THREE.BoxGeometry(45, .4, 150); g.translate(-1855 + k * 90, GY + 1.6, -1090); lines.push(g); const h = new THREE.BoxGeometry(150, .4, 45); h.translate(-1100, GY + 1.6, -1845 + k * 90); lines.push(h); }
  add(mergeGeos(lines), WM.line);
  // white garden fences on low walls along the sidewalks
  const fw = [], fb = [];
  const fence = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), r = Math.atan2(-(z1 - z0), x1 - x0);
    const w = new THREE.BoxGeometry(L, 45, 22); w.rotateY(r); w.translate((x0 + x1) / 2, GY + 22.5, (z0 + z1) / 2); fw.push(w);
    for (const y of [70, 125]) { const t = new THREE.BoxGeometry(L, 4, 4); t.rotateY(r); t.translate((x0 + x1) / 2, GY + y, (z0 + z1) / 2); fb.push(t); }
    for (let s = 0; s < L; s += 15) { const b = new THREE.BoxGeometry(3, 90, 2); b.translate(x0 + (x1 - x0) * s / L, GY + 90, z0 + (z1 - z0) * s / L); fb.push(b); } };
  fence(-1044, -1030, -1044, 1900); fence(-1044, -1030, 2200, -1030); fence(-2044, -1030, -2044, 2600); fence(-2044, -2030, -5200, -2030); fence(-1194, -2030, 3000, -2030);
  fence(2200, -1030, 2200, 2400); fence(3100, -1030, 3100, 2600);
  add(mergeGeos(fw), WM.low); add(mergeGeos(fb), WM.fence);
  // buildings: [x0, z0, x1, z1, floors, style, roof]
  const B = [
    [-3500, -700, -2350, 500, 5, 'brick', 1], [-3300, 900, -2350, 1900, 3, 'yellow', 1], [-3700, 2300, -2500, 3300, 4, 'cream', 1],
    [-3700, -3500, -2550, -2450, 4, 'brick', 1], [-900, -3300, 650, -2450, 5, 'brick', 1], [1100, -3200, 2150, -2500, 4, 'cream', 1],
    [2650, -3100, 3500, -2450, 3, 'yellow', 1], [3400, -1100, 4300, -300, 3, 'brick', 1], [-600, 1700, 600, 2600, 4, 'brick', 1],
    [1000, 1500, 1900, 2300, 3, 'yellow', 1], [3400, 600, 4400, 1500, 5, 'cream', 1], [-1000, 1150, -450, 1650, 2, 'pink', 1],
    [3400, 2100, 4300, 3000, 4, 'pink', 1], [1100, 2900, 2200, 3800, 4, 'cream', 1], [-2800, 4000, -1600, 4900, 5, 'brick', 1]];
  // distant filler blocks
  const rf = seeded(77);
  for (let k = 0; k < 34; k++) { const a = rf() * Math.PI * 2, d = 4800 + rf() * 2000, cx = 600 + Math.cos(a) * d, cz = 300 + Math.sin(a) * d, w = 700 + rf() * 900, dd = 600 + rf() * 700;
    if (Math.abs(cx + 1544) < 700 || Math.abs(cz + 1530) < 700) continue;
    B.push([cx - w / 2, cz - dd / 2, cx + w / 2, cz + dd / 2, 3 + (rf() * 4 | 0), ['brick', 'cream', 'yellow', 'pink', 'white'][rf() * 5 | 0], 1]); }
  const byStyle = {}, roofs = [];
  for (const [x0, z0, x1, z1, fl, st] of B) {
    const w = x1 - x0, d = z1 - z0, h = fl * FLOOR + 60, g = new THREE.BoxGeometry(w, h, d); g.translate((x0 + x1) / 2, GY + h / 2, (z0 + z1) / 2);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; // facade UVs in cm: horizontal along the face, vertical from the street
    for (let i = 0; i < p.count; i++) { const nx = Math.abs(n.getX(i)) > .5; uv.setXY(i, nx ? p.getZ(i) : p.getX(i), p.getY(i) - GY); }
    (byStyle[st] = byStyle[st] || []).push(g);
    const r = hipRoof(w + 80, d + 80, Math.min(w, d) * .28); r.translate((x0 + x1) / 2, GY + h, (z0 + z1) / 2); roofs.push(r);
    const eave = new THREE.BoxGeometry(w + 80, 14, d + 80); eave.translate((x0 + x1) / 2, GY + h - 7, (z0 + z1) / 2); (byStyle.white = byStyle.white || []).push(eave);
  }
  // the block under the flat: outer outline of terrace + house extruded from the street to just under the terrace floor
  { const O = [[-344, -235], [49, -235], [49, -330], [1214, -330], [1214, -235], [1539, -235], [1539, 914], [1203, 914], [1203, 898], [746, 898], [746, 771], [-30, 771], [-30, 759], [-344, 759]];
    const g = new THREE.ExtrudeGeometry(polyShape(O, true), { depth: -GY - 2, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, GY, 0);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const nx = Math.abs(n.getX(i)) > .5; uv.setXY(i, nx ? p.getZ(i) : p.getX(i), p.getY(i) - GY); }
    const m = add(g, WM.fac.own); m.receiveShadow = true;
  }
  for (const [s, list] of Object.entries(byStyle)) add(mergeGeos(list), WM.fac[s]);
  add(mergeGeos(roofs), WM.roof);
  // parked cars along the kerbs: body (instanced colour), glass cabin, wheels
  const cars = []; const rc = seeded(31), cols = [0xf2f2ef, 0xb9bcbe, 0x1e2124, 0xa3262a, 0xd8d6cf, 0x8e9396, 0x2d3d5a, 0xf2f2ef];
  for (let z = -900; z < 2600; z += 520 + rc() * 300) cars.push([-1294, z, 0, rc()]);
  for (let z = -800; z < 2600; z += 560 + rc() * 400) cars.push([-1794, z, Math.PI, rc()]);
  for (let x = -900; x < 2300; x += 560 + rc() * 350) cars.push([x, -1280, Math.PI / 2, rc()]);
  for (let x = -600; x < 2300; x += 700 + rc() * 400) cars.push([x, -1780, -Math.PI / 2, rc()]);
  for (let z = -800; z < 2000; z += 700 + rc() * 400) cars.push([2450, z, 0, rc()]);
  const body = new THREE.InstancedMesh(new THREE.RoundedBoxGeometry(175, 70, 405, 2, 18), WM.car, cars.length),
    cab = new THREE.InstancedMesh(new THREE.RoundedBoxGeometry(160, 55, 220, 2, 16), WM.glass, cars.length),
    wh = new THREE.InstancedMesh(new THREE.CylinderGeometry(32, 32, 20, 12).rotateZ(Math.PI / 2), WM.wheel, cars.length * 4), o = new THREE.Object3D(), col = new THREE.Color();
  cars.forEach(([x, z, r, c], k) => {
    o.position.set(x, GY + 62, z); o.rotation.set(0, r, 0); o.scale.set(1, 1, 1); o.updateMatrix(); body.setMatrixAt(k, o.matrix); body.setColorAt(k, col.setHex(cols[(c * cols.length) | 0]));
    o.position.set(x, GY + 118, z); o.translateZ(-20); o.updateMatrix(); cab.setMatrixAt(k, o.matrix);
    [[-82, 130], [82, 130], [-82, -130], [82, -130]].forEach(([dx, dz], j) => { o.position.set(x, GY + 32, z); o.rotation.set(0, r, 0); o.translateX(dx); o.translateZ(dz); o.updateMatrix(); wh.setMatrixAt(k * 4 + j, o.matrix); });
  });
  G.add(body, cab, wh);
  // street lamps (grey pole, arm, head that glows at night)
  const poles = [], heads = [];
  for (const [x, z, ax, az] of [[-1180, -400, -1, 0], [-1180, 900, -1, 0], [-1180, 2200, -1, 0], [-1910, 250, 1, 0], [-1910, 1600, 1, 0], [-600, -1165, 0, -1], [700, -1165, 0, -1], [1900, -1165, 0, -1], [-1180, -2050, 0, 1], [2340, 300, 1, 0]]) {
    const p = new THREE.CylinderGeometry(6, 9, 800, 8); p.translate(x, GY + 400, z); poles.push(p);
    const a = new THREE.BoxGeometry(ax ? 150 : 6, 6, az ? 150 : 6); a.translate(x + ax * 75, GY + 795, z + az * 75); poles.push(a);
    const hd = new THREE.BoxGeometry(50, 12, 26); if (az) hd.rotateY(Math.PI / 2); hd.translate(x + ax * 145, GY + 786, z + az * 145); heads.push(hd);
  }
  add(mergeGeos(poles), WM.pole); add(mergeGeos(heads), WM.lamp);
  // trees (instanced): stone pines, cypresses, cedars, leafy/bare trees, round bushes
  const T = { pine: [], cypress: [], cedar: [], leafy: [], bare: [], bush: [] }, rt = seeded(57);
  const P = (x, z, s = 1) => T.pine.push([x, z, s]), C = (x, z, s = 1) => T.cypress.push([x, z, s]), D = (x, z, s = 1) => T.cedar.push([x, z, s]);
  P(-1130, 350, 1.1); P(-750, -800, .9); P(2200, 1550, 1.15); P(1950, -800, 1); P(-2700, 700, 1.1); P(-2600, -1500, .9); P(400, -2200, .8); P(2700, -1800, 1.1); P(-300, 2200, 1);
  C(-900, 1100); C(-830, 1150, .9); C(-1000, -300, 1.05); C(2000, 300); C(2060, 430, .85); C(-2250, 1200); C(-2200, -400, .9); C(2600, -2200);
  D(2100, -250, .9); D(-950, -150, .9); D(1100, -1600, 1.1); D(-2300, 2400, 1); D(2700, 1300, .9);
  for (let k = 0; k < 70; k++) { const a = rt() * Math.PI * 2, d = 2600 + rt() * 4200, x = 600 + Math.cos(a) * d, z = 300 + Math.sin(a) * d;
    if (Math.abs(x + 1544) < 500 || Math.abs(z + 1530) < 500 || (Math.abs(x - 2650) < 400 && z > -1200)) continue;
    const kk = rt(); (kk < .35 ? T.pine : kk < .55 ? T.cypress : kk < .7 ? T.cedar : kk < .85 ? T.leafy : T.bare).push([x, z, .8 + rt() * .5]); }
  for (let k = 0; k < 40; k++) { const side = rt(); const x = side < .5 ? -1000 + rt() * 600 : 1600 + rt() * 550, z = -950 + rt() * 2700; T.bush.push([x, z, .7 + rt() * .6]); }
  for (let k = 0; k < 18; k++) T.leafy.push([-2300 + rt() * 220, -800 + rt() * 3400, .8 + rt() * .4]);
  for (let k = 0; k < 12; k++) T.bare.push([-500 + rt() * 2400, 1000 + rt() * 450, .8 + rt() * .4]);
  const inst = (geo, mat, list, f) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
    list.forEach((it, k) => { f(o, ...it); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }); G.add(m); return m; };
  const at = (o, x, y, z, s, sy = s, ry = 0) => { o.position.set(x, y, z); o.scale.set(s, sy, s); o.rotation.set(0, ry, 0); };
  const trunks = [...T.pine.map(([x, z, s]) => [x, z, s, 1250]), ...T.cedar.map(([x, z, s]) => [x, z, s, 300]), ...T.leafy.map(([x, z, s]) => [x, z, s, 380]), ...T.bare.map(([x, z, s]) => [x, z, s, 420]), ...T.cypress.map(([x, z, s]) => [x, z, s, 150])];
  inst(new THREE.CylinderGeometry(.7, 1, 1, 7), WM.trunk, trunks, (o, x, z, s, h) => { o.position.set(x, GY + h * s / 2, z); o.scale.set(28 * s, h * s, 28 * s); o.rotation.set(0, 0, 0); });
  const pineG = lowTree(1, 2, .32, 3); // umbrella crown: three flattened blobs
  const crowns = []; T.pine.forEach(([x, z, s]) => { crowns.push([x, GY + 1300 * s, z, 380 * s]); crowns.push([x + 170 * s, GY + 1240 * s, z + 90 * s, 260 * s]); crowns.push([x - 160 * s, GY + 1250 * s, z - 110 * s, 250 * s]); });
  inst(pineG, WM.pine, crowns, (o, x, y, z, r) => at(o, x, y, z, r, r, x));
  inst(lowTree(1, 2, 1, 4), WM.cypress, T.cypress, (o, x, z, s) => { o.position.set(x, GY + 750 * s, z); o.scale.set(110 * s, 750 * s, 110 * s); o.rotation.set(0, x, 0); });
  inst(new THREE.ConeGeometry(1, 1, 8, 3), WM.cedar, T.cedar, (o, x, z, s) => { o.position.set(x, GY + 250 * s + 550 * s, z); o.scale.set(420 * s, 1100 * s, 420 * s); o.rotation.set(0, x, 0); });
  inst(lowTree(1, 2, .8, 5), WM.leafy, T.leafy, (o, x, z, s) => at(o, x, GY + 560 * s, z, 330 * s, 330 * s, z));
  inst(lowTree(1, 2, .9, 6), WM.bare, T.bare, (o, x, z, s) => at(o, x, GY + 600 * s, z, 300 * s, 300 * s, z));
  inst(lowTree(1, 1, .9, 7), WM.bush, T.bush, (o, x, z, s) => at(o, x, GY + 70 * s, z, 85 * s, 85 * s, x));
  G.traverse(m => { if (m.isMesh) { m.castShadow = false; m.userData.outside = true; } });
  buildSky();
}
// sky dome + horizon hills that follow the camera on the ground plane (always at the horizon, never clipped)
let SKY = null;
function skyTex(nightMode) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), rnd = seeded(nightMode ? 8 : 9);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (!nightMode) { gr.addColorStop(0, '#1f4fb4'); gr.addColorStop(.3, '#3a6fd0'); gr.addColorStop(.47, '#9ec0ea'); gr.addColorStop(.5, '#c9daee'); gr.addColorStop(1, '#c9d3dc'); }
  else { gr.addColorStop(0, '#060a16'); gr.addColorStop(.38, '#101a33'); gr.addColorStop(.48, '#2a3552'); gr.addColorStop(.5, '#3b3a48'); gr.addColorStop(1, '#14161c'); }
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (!nightMode) for (let k = 0; k < 7; k++) { const cx = rnd() * 1024, cy = 222 + rnd() * 22, n = 5 + rnd() * 5 | 0;
    for (let j = 0; j < n; j++) { const x = cx + (rnd() - .5) * 46, y = cy + (rnd() - .7) * 6, r = 4 + rnd() * 7, rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,.7)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  else for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd() * .6})`; g.fillRect(rnd() * 1024, rnd() * 230, 1.2, 1.2); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function hillsTex() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'), rnd = seeded(15);
  const layer = (col, base, amp, step) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 256); let y = base;
    for (let x = 0; x <= 2048; x += step) { y = base - amp * (.5 + .5 * Math.sin(x / 260 + base)) - rnd() * amp * .35; g.lineTo(x, y); } g.lineTo(2048, 256); g.fill(); };
  layer('#a9b8bf', 130, 60, 16); layer('#86998a', 170, 45, 10); layer('#60775a', 205, 35, 6);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping; return t;
}
function buildSky() {
  if (!SKY) {
    const day = skyTex(false), nt = skyTex(true);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(7600, 32, 16), new THREE.MeshBasicMaterial({ map: day, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false }));
    dome.renderOrder = -2; dome.frustumCulled = false;
    const hm = new THREE.MeshBasicMaterial({ map: hillsTex(), transparent: true, alphaTest: .02, side: THREE.BackSide, depthWrite: false, toneMapped: false });
    const hills = new THREE.Mesh(new THREE.CylinderGeometry(7000, 7000, 1500, 48, 1, true), hm); hills.renderOrder = -1; hills.frustumCulled = false;
    const tc = hm.map; tc.repeat.set(3, 1);
    SKY = { dome, hills, day, nt, hm };
  }
  scene.add(SKY.dome, SKY.hills);
}
window.__skyFollow = cam => { if (!SKY) return; SKY.dome.position.set(cam.position.x, 0, cam.position.z); SKY.hills.position.set(cam.position.x, -150, cam.position.z); };
function worldNight(on) {
  if (!SKY) return;
  SKY.dome.material.map = on ? SKY.nt : SKY.day; SKY.dome.material.needsUpdate = true;
  SKY.hm.color.setHex(on ? 0x1a2030 : 0xffffff);
  for (const m of WM.night || []) m.emissiveIntensity = on ? (m === WM.lamp ? 2.2 : 1.1) : 0;
}
