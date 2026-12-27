// ---------- TV wall alternatives (living room, wall y = 741, x 0 door-window side .. 397 corner). "Attuale" stays the main one;
// Sangiacomo Day System, Olivieri Dresscode, Olivieri Dress Code Living as seen in the shop photos, tall pieces toward the corner.
const TVG = {}, TVB = {}; let tvAlt = 'attuale';
function inGroup(key, fn) { // build into its own group (box() & co. add to `world`), keep its walking blockers apart
  const saved = world, g = new THREE.Group(), b0 = blockers.length; world = g;
  try { fn(); } finally { world = saved; } saved.add(g); TVG[key] = g; TVB[key] = blockers.splice(b0);
}
function setTV(k, quiet) {
  tvAlt = TVG[k] ? k : 'attuale';
  for (const key in TVG) TVG[key].visible = key === tvAlt;
  for (const key in TVB) for (const b of TVB[key]) { const i = blockers.indexOf(b); if (i >= 0) blockers.splice(i, 1); }
  blockers.push(...TVB[tvAlt]);
  if (!quiet) markDirty();
}
const MTV = {};
function tvMats() {
  if (MTV.creta) return;
  const rotOak = (col, rough = .55) => { const t = M.oak.map.clone(); t.needsUpdate = true; t.center.set(.5, .5); t.rotation = Math.PI / 2; return new THREE.MeshStandardMaterial({ color: col, map: t, roughness: rough, envMapIntensity: ENV * .5 }); };
  // fluted (cannettato) front: 2 cm flutes, colour + bump
  const flutes = () => { const [c, g] = canvas(256), [cb, gb] = canvas(256);
    for (let i = 0; i < 16; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, '#5f5850'); gr.addColorStop(.35, '#77706a'); gr.addColorStop(.7, '#6c655e'); gr.addColorStop(1, '#4f4943'); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, 256);
      const gb2 = gb.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gb2.addColorStop(0, '#202020'); gb2.addColorStop(.5, '#f0f0f0'); gb2.addColorStop(1, '#202020'); gb.fillStyle = gb2; gb.fillRect(i * 16, 0, 16, 256); }
    const t = tex(c), tb = tex(cb, false); t.repeat.set(1 / 32, 1 / 32); tb.repeat.copy(t.repeat); return [t, tb]; };
  const [ft, fb] = flutes();
  const stone = () => { const [c, g] = canvas(512), rnd = seeded(41); g.fillStyle = '#ddd3c5'; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 14000; k++) { g.fillStyle = rnd() < .5 ? 'rgba(245,240,230,.5)' : 'rgba(160,145,125,.35)'; g.fillRect(rnd() * 512, rnd() * 512, 1.5, 1.5); }
    g.fillStyle = 'rgba(120,108,95,.55)'; g.fillRect(255, 0, 2, 512); for (const y of [128, 256, 384]) g.fillRect(0, y - 1, 512, 2); return tex(c); };
  Object.assign(MTV, {
    creta: new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: .75, envMapIntensity: ENV * .4 }),
    seam: new THREE.MeshStandardMaterial({ color: 0xb9b1a5, roughness: .9 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x55585a, metalness: .6, roughness: .45, envMapIntensity: ENV }),
    noce: rotOak(0x7a5134, .5),
    vetr: new THREE.MeshStandardMaterial({ color: 0x45464a, roughness: .55, envMapIntensity: ENV * .6 }),
    vetrIn: new THREE.MeshStandardMaterial({ color: 0x5a5b5f, roughness: .7 }),
    smoke: new THREE.MeshPhysicalMaterial({ color: 0x3a3e44, roughness: .05, metalness: .1, transparent: true, opacity: .32, envMapIntensity: ENV * 1.4, depthWrite: false }),
    shelfGlass: new THREE.MeshStandardMaterial({ color: 0xbfd0cf, transparent: true, opacity: .35, roughness: .1, depthWrite: false }),
    white: new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: .35, envMapIntensity: ENV * .8 }),
    fango: new THREE.MeshStandardMaterial({ map: ft, bumpMap: fb, bumpScale: 1.2, roughness: .8, envMapIntensity: ENV * .35 }),
    fangoPlain: new THREE.MeshStandardMaterial({ color: 0x625b54, roughness: .85 }),
    stone: new THREE.MeshStandardMaterial({ map: stone(), roughness: .9, envMapIntensity: ENV * .3 }),
    darkWood: rotOak(0x4a3427, .55),
    lino: new THREE.MeshStandardMaterial({ color: 0xebe7df, roughness: .8, envMapIntensity: ENV * .4 }),
    boiserie: new THREE.MeshStandardMaterial({ color: 0xe8dcc8, map: M.oak.map, roughness: .6, envMapIntensity: ENV * .45 }),
    led: new THREE.MeshBasicMaterial({ color: 0xffe2b5, toneMapped: false }),
    ledGlow: new THREE.MeshBasicMaterial({ map: (() => { const [c, g] = canvas(128); const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,214,150,.0)'); gr.addColorStop(.5, 'rgba(255,214,150,1)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })(),
      transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
    cactus: new THREE.MeshStandardMaterial({ color: 0x4f6e3a, roughness: .8 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xe9c9bd, roughness: .6 })
  });
}
const uvb = (w, h, d, mat, x, y, z, o = {}) => { const m = box(w, h, d, mat, x, y, z, o); m.geometry.dispose(); m.geometry = uvBox(w, h, d, 1, 1); return m; }; // texture in cm
const TVW = 741;
function tvSet(cx, y) { box(145, 83, 3, M.blackGlass, cx - 72.5, y, TVW - 5.5, { cast: false }); box(147, 85, 1.5, M.black, cx - 73.5, y - 1, TVW - 4, { cast: false }); }
function tvSangiacomo() { // 360 x 55 x 172: glass display cabinet in the corner, two floating walnut bases, Creta wall panels with thin steel shelves
  const W = TVW, x0 = 37, xv = 337;
  // Creta panels (3 cm) with horizontal joints, 172 high, from x0 to the cabinet
  box(xv - x0, 172, 3, MTV.creta, x0, 0, W - 3, { cast: false });
  for (const y of [43, 86, 129]) box(xv - x0, .6, .4, MTV.seam, x0, y, W - 3.2, { cast: false });
  box(.6, 172, .4, MTV.seam, 187, 0, W - 3.2, { cast: false });
  // display cabinet 60 x 55 x 172: dark grey body, smoked glass door, glass shelves
  const d = 55;
  box(60, 172, 2, MTV.vetr, xv, 0, W - 2); box(2, 172, d, MTV.vetr, xv, 0, W - d, { block: true }); box(2, 172, d, MTV.vetr, xv + 58, 0, W - d);
  box(60, 2, d, MTV.vetr, xv, 170, W - d); box(60, 8, d, MTV.vetr, xv, 0, W - d);
  box(56, 160, 1, MTV.vetrIn, xv + 2, 8, W - 3, { cast: false });
  for (const y of [55, 95, 135]) box(56, .8, d - 6, MTV.shelfGlass, xv + 2, y, W - d + 3, { cast: false });
  box(58, 162, .8, MTV.smoke, xv + 1, 8, W - d - .5, { cast: false });
  box(.8, 40, 1.2, MTV.steel, xv + 5, 70, W - d - 1.5, { cast: false }); // handle
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3, 5, 16), MTV.white); c.position.set(xv + 12 + i * 11, 138.4, W - 28); world.add(c); }
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 10, 12), MTV.shelfGlass); c.position.set(xv + 12 + i * 11, 101, W - 25); world.add(c); }
  vase(xv + 30, 9, W - 25, 18, 5, MTV.white);
  blockers.push({ x0: xv, x1: xv + 60, z0: W - d, z1: W });
  // two floating walnut bases (150 + 150) x 55 x 40, 10 cm off the floor
  for (const bx of [x0, x0 + 150]) { uvb(150, 40, d, MTV.noce, bx, 10, W - d, { r: .4, seg: 1, block: true }); box(150, .5, .4, MTV.seam, bx, 30, W - d - .3, { cast: false }); box(36, 1.2, .6, MTV.steel, bx + 57, 46, W - d - .5, { cast: false }); }
  box(.6, 40, .4, M.black, x0 + 150, 10, W - d - .3, { cast: false });
  // thin steel shelves: long top one over the TV, two shorter ones toward the door-window
  for (const [s0, s1, y] of [[x0, xv - 8, 160], [x0, x0 + 115, 125], [x0, x0 + 85, 92]]) box(s1 - s0, 1.6, 26, MTV.steel, s0, y, W - 29);
  // TV on the panel, between the short shelves and the cabinet
  tvSet(250, 65);
  // a few objects as in the photo
  bookStack(x0 + 12, 161.6, W - 24, 3); bookStack(x0 + 20, 126.6, W - 24, 2); vase(x0 + 70, 126.6, W - 16, 14, 5, MTV.shelfGlass);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MTV.pink); bowl.scale.y = .6; bowl.position.set(x0 + 40, 58.4, W - 28); world.add(bowl);
  bookStack(x0 + 85, 50, W - 30, 2);
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(9, 7, 16, 20), M.black); pot.position.set(x0 + 255, 58, W - 26); world.add(pot);
    const c = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), MTV.cactus); c.scale.y = 1.1; c.position.set(x0 + 255, 74, W - 26); world.add(c); }
  pottedPlant(x0 + 15, 92.6, W - 16, .9);
}
function tvDresscode() { // 353 x 45 x 240: wide fluted column (2 doors) in the corner, stone slabs behind the TV, narrow fluted column toward the door-window
  const W = TVW, d = 45, xw = 397 - 150, xs = 114, xn = 44;
  const col = (x, w, doors) => {
    uvb(w, 236, d, MTV.fango, x, 4, W - d, { block: true }); box(w - 4, 4, d - 4, MTV.fangoPlain, x + 2, 0, W - d + 2, { cast: false });
    for (let k = 1; k < doors; k++) box(.6, 236, .5, M.black, x + w * k / doors - .3, 4, W - d - .4, { cast: false });
  };
  col(xw, 150, 2); col(xn, 70, 1);
  box(xw - xs, 240, 2, MTV.stone, xs, 0, W - 2, { cast: false });
  // floating dark-wood unit between the columns, warm LED under it
  uvb(xw - xs, 30, d - 2, MTV.darkWood, xs, 30, W - d + 2, { r: .4, seg: 1, block: true });
  box(xw - xs - 6, .4, 2, MTV.led, xs + 3, 29.6, W - 6, { cast: false });
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(40, xw - xs), MTV.ledGlow); g.rotation.z = Math.PI / 2; g.position.set((xs + xw) / 2, 16, W - 2.2); world.add(g); }
  tvSet((xs + xw) / 2, 82);
  vase(xs + 18, 60, W - 22, 10, 7, MTV.white); const cnd = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 9, 16), new THREE.MeshStandardMaterial({ color: 0xd9b25a, roughness: .7 })); cnd.position.set(xw - 18, 64.5, W - 20); world.add(cnd);
}
function tvLiving() { // 380 x 46 x 260: full-height oak boiserie with two vertical LED cuts, floating white linen-matt unit
  const W = TVW, x0 = 17, x1 = 397, L1 = 93, L2 = 321;
  for (const [a, b] of [[x0, L1 - 1.5], [L1 + 1.5, L2 - 1.5], [L2 + 1.5, x1]]) uvb(b - a, 260, 4, MTV.boiserie, a, 0, W - 4, { cast: false });
  for (const lx of [L1, L2]) {
    box(3, 260, 1, MTV.led, lx - 1.5, 0, W - 3.5, { cast: false });
    for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 250), MTV.ledGlow); g.position.set(lx + s * 12, 130, W - 4.2); g.scale.x = .6; world.add(g); }
  }
  const cx = (x0 + x1) / 2, uw = 300, ux = cx - uw / 2;
  box(uw, 36, 46, MTV.lino, ux, 18, W - 46, { r: .6, seg: 2, block: true });
  box(.6, 34, .4, MTV.seam, cx - .3, 19, W - 46.3, { cast: false });
  box(uw - 4, .6, .4, MTV.seam, ux + 2, 50, W - 46.3, { cast: false });
  tvSet(cx, 95);
  uvb(10, 28, 6, MTV.boiserie, cx + 70, 54, W - 26);
}
function buildTVAll() {
  tvMats();
  inGroup('attuale', buildTVWall); inGroup('sangiacomo', tvSangiacomo); inGroup('dresscode', tvDresscode); inGroup('living', tvLiving);
  setTV(tvAlt, true);
}
