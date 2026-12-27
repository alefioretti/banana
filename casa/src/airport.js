// ---------- Bookcase alternative: Cattelan Italia Airport (L 285 x P 35 x H 240, dark brushed-bronze wood shelves on slim bronze uprights
// braced to the wall at the top), in the corner right of the living-room door-window: 150 cm along the divider wall + 100 cm on the window wall.
const LBG = {}, LBB = {}; let libAlt = 'attuale';
function setLib(k, quiet) {
  libAlt = LBG[k] ? k : 'attuale';
  for (const key in LBG) LBG[key].visible = key === libAlt;
  for (const key in LBB) for (const b of LBB[key]) { const i = blockers.indexOf(b); if (i >= 0) blockers.splice(i, 1); }
  blockers.push(...LBB[libAlt]);
  if (!quiet) markDirty();
}
function libAirport() {
  tvMats();
  if (!MTV.bronze) Object.assign(MTV, {
    bronze: new THREE.MeshStandardMaterial({ color: 0x5f5142, metalness: .65, roughness: .42, envMapIntensity: ENV }),
    shelfW: (() => { const m = MTV.darkWood.clone(); m.color = new THREE.Color(0x5a4638); return m; })(),
    amber: new THREE.MeshPhysicalMaterial({ color: 0x9a4a1c, roughness: .1, transparent: true, opacity: .8, envMapIntensity: ENV * 1.2 }),
    wine: new THREE.MeshStandardMaterial({ color: 0x1e2a1f, roughness: .25, envMapIntensity: ENV })
  });
  const T = 3, D = 32, HH = 240;
  // run A along the divider wall (face y = 289), x 0..150; run B along the window wall (face x = 0), y 324..424
  const runA = { at: s => [s, 289], post: [42, 132], len: 150, dir: 'x', shelves: [[0, 150, 220], [0, 108, 172], [42, 150, 128], [0, 150, 84], [30, 150, 40], [0, 100, 12]] };
  const runB = { at: s => [0, 324 + s], post: [70], len: 100, dir: 'z', shelves: [[0, 100, 198], [0, 100, 150], [0, 80, 106], [20, 100, 62], [0, 100, 18]] };
  const upr = (x, z, armDir) => { // upright 3 x 3 on a small foot, arm to the wall at the top
    box(3, HH - 2, 3, MTV.bronze, x - 1.5, 2, z - 1.5); box(5, 2, 5, MTV.bronze, x - 2.5, 0, z - 2.5, { cast: false });
    if (armDir === 'x') box(3, 3, z - 289, MTV.bronze, x - 1.5, HH - 3, 289); else box(x, 3, 3, MTV.bronze, 0, HH - 3, z - 1.5);
  };
  // run A: shelves 0..D from the wall (y 289..321), uprights 18 cm from the wall
  for (const px of runA.post) upr(px, 289 + 18, 'x');
  for (const [a, b, y] of runA.shelves) { uvb(b - a, T, D, MTV.shelfW, a, y, 289); for (const px of runA.post) if (px > a && px < b) box(4, 3, D - 4, MTV.bronze, px - 2, y - 3, 291, { cast: false }); }
  for (const px of runB.post) upr(18, 324 + px, 'z');
  for (const [a, b, y] of runB.shelves) { uvb(D, T, b - a, MTV.shelfW, 0, y, 324 + a); for (const pz of runB.post) if (pz > a && pz < b) box(D - 4, 3, 4, MTV.bronze, 2, y - 3, 324 + pz - 2, { cast: false }); }
  blockers.push({ x0: 0, x1: 150, z0: 289, z1: 289 + D + 2 }, { x0: 0, x1: D + 2, z0: 289, z1: 424 });
  // a few objects as in the photo: books, amber bottles, glasses, a plate, a bowl, a plant
  const bottle = (x, y, z, r, h, mat) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r * .35, r, h, 18), mat); b.position.set(x, y + h / 2, z); world.add(b);
    const n = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mat); n.scale.y = .8; n.position.set(x, y + r * .7, z); world.add(n); };
  bookRow(8, 223, 296, 7, 2); bookRow(64, 131, 296, 8, 4); bookStack(10, 175, 296, 3); bookRow(110, 43, 296, 9, 1);
  bottle(60, 87, 305, 7, 18, MTV.amber); bottle(76, 87, 303, 6, 14, MTV.amber);
  for (const gx of [95, 103]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(3, 1, 12, 14), MTV.shelfGlass); g.position.set(gx, 93, 305); world.add(g); }
  for (const bx of [40, 46]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 26, 14), MTV.wine); w.position.set(bx, 15 + 13, 304); world.add(w); }
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 1, 32), MTV.white); p.rotation.x = Math.PI / 2 - .25; p.position.set(30, 185, 296); world.add(p); }
  { const bw = new THREE.Mesh(new THREE.SphereGeometry(13, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MTV.pink); bw.scale.y = .4; bw.position.set(16, 157, 370); world.add(bw); }
  bookRow(4, 201, 340, 8, 3); vase(16, 109, 390, 16, 5, M.stoneware); bookStack(5, 65, 345, 3); pottedPlant(16, 21, 405, 1);
}
