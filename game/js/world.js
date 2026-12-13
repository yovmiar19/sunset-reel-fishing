// Ember Lake itself: sky, water, dock, fisherman, boats, reeds and wildlife.
// Everything is low-poly geometry built here; the day cycle recolours it all.
import { SPECIES, SPOTS, buildFishMesh } from './fish-species.js';

export const PHASES = {
  dawn:  { label: 'Dawn bite',    icon: '🌅', skyTop: 0x6a8fd9, skyBot: 0xffd9a0, water: 0x3595c4,
           fog: 0xf2c99a, sun: 0xffb36b, sunI: 1.5, hemiI: 0.75, sunPos: [-38, 9, -70], stars: 0 },
  day:   { label: 'Bright day',   icon: '☀',  skyTop: 0x3d9be9, skyBot: 0xcfeeff, water: 0x1e9ec4,
           fog: 0xbfe6f5, sun: 0xfff3d6, sunI: 2.1, hemiI: 1.05, sunPos: [18, 42, -60], stars: 0 },
  dusk:  { label: 'Golden hour',  icon: '🌇', skyTop: 0x6a5aae, skyBot: 0xffab5e, water: 0x2f7fb8,
           fog: 0xf0a56e, sun: 0xff8c42, sunI: 1.7, hemiI: 0.7, sunPos: [30, 7, -72], stars: 0.15 },
  night: { label: 'Moonlit night', icon: '🌙', skyTop: 0x0d1638, skyBot: 0x2c3d6e, water: 0x14406e,
           fog: 0x22345e, sun: 0xb8ccff, sunI: 0.55, hemiI: 0.38, sunPos: [-26, 30, -70], stars: 1 },
};

const std = (color, extra = {}) => new THREE.MeshStandardMaterial(
  { color, roughness: 0.8, metalness: 0.02, flatShading: true, ...extra });
const box = (w, h, d, color, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color));
  m.position.set(x, y, z);
  return m;
};
const ball = (r, color, x = 0, y = 0, z = 0, extra = {}) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), std(color, extra));
  m.position.set(x, y, z);
  return m;
};
const cone = (r, h, color, x = 0, y = 0, z = 0, seg = 7) => {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), std(color));
  m.position.set(x, y, z);
  return m;
};

function textSprite(text, sub, accent = '#ffd76a') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(24,18,40,0.78)';
  ctx.beginPath(); ctx.roundRect(26, 18, 460, 124, 34); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px Trebuchet MS, sans-serif';
  ctx.fillText(text, 256, 78);
  ctx.fillStyle = accent;
  ctx.font = '700 34px Trebuchet MS, sans-serif';
  ctx.fillText(sub, 256, 124);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(5.4, 1.68, 1);
  return sprite;
}

function buildFisherman() {
  const g = new THREE.Group();
  const skin = 0xf2b183, jacket = 0xf2762e, pants = 0x2c4a6e, hatC = 0xffd76a;
  // Legs + boots planted on the dock.
  for (const s of [-1, 1]) {
    g.add(box(0.34, 1.05, 0.4, pants, s * 0.26, 0.55, 0));
    g.add(box(0.38, 0.22, 0.72, 0x3a2a1a, s * 0.26, 0.11, -0.14));
  }
  const torso = box(1.05, 1.25, 0.62, jacket, 0, 1.72, 0);
  torso.rotation.x = -0.1;
  g.add(torso);
  g.add(box(1.1, 0.24, 0.66, 0x2e9e5b, 0, 1.18, 0)); // wader belt
  const head = ball(0.42, skin, 0, 2.78, -0.05);
  g.add(head);
  g.add(ball(0.11, skin, 0, 2.72, -0.45)); // nose toward the water
  for (const s of [-1, 1]) g.add(ball(0.055, 0x201510, s * 0.16, 2.86, -0.4));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.09, 14), std(hatC));
  brim.position.set(0, 3.08, -0.05);
  g.add(brim);
  g.add(cone(0.46, 0.5, 0xf2b13a, 0, 3.34, -0.05, 12));
  g.add(box(0.5, 0.16, 0.1, 0xe63b2e, 0, 3.14, -0.42)); // hat band front
  // Arms reaching forward to the rod grip.
  const armGeo = new THREE.CylinderGeometry(0.15, 0.13, 1.25, 7);
  for (const [sx, rz] of [[-0.62, 0.5], [0.62, -0.25]]) {
    const arm = new THREE.Mesh(armGeo, std(jacket));
    arm.position.set(sx * 0.8, 1.95, -0.55);
    arm.rotation.set(1.05, 0, rz);
    g.add(arm);
    g.add(ball(0.17, skin, sx * 0.55, 1.62, -1.12));
  }
  // The rod: two segments so the tip can bend under a fighting fish.
  const rodPivot = new THREE.Group();
  rodPivot.position.set(0.28, 1.62, -1.12);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.1, 7), std(0x5b3413));
  grip.position.y = 0.3;
  rodPivot.add(grip);
  const reel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 16),
    std(0xc0c8d4, { metalness: 0.7, roughness: 0.3 }));
  reel.position.set(0.16, 0.55, 0);
  rodPivot.add(reel);
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 3.4, 6), std(0x6a3d16));
  lower.position.y = 2.5;
  rodPivot.add(lower);
  const tipPivot = new THREE.Group();
  tipPivot.position.y = 4.15;
  // Bold enough to read against sky and water, so the line visibly starts
  // at the rod tip instead of floating in mid-air.
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.05, 3.2, 6), std(0x7a4a1e));
  upper.position.y = 1.6;
  tipPivot.add(upper);
  for (let i = 0; i < 4; i++) {
    const guide = new THREE.Mesh(new THREE.TorusGeometry(0.07 - i * 0.012, 0.014, 6, 12),
      std(0xe8eef8, { metalness: 0.8, roughness: 0.25 }));
    guide.position.y = 0.5 + i * 0.85;
    tipPivot.add(guide);
  }
  const rodTip = new THREE.Object3D();
  rodTip.position.y = 3.2;
  tipPivot.add(rodTip);
  rodPivot.add(tipPivot);
  rodPivot.rotation.set(-0.72, 0, -0.34); // up and out over the water
  g.add(rodPivot);
  g.userData = { rodPivot, tipPivot, rodTip, head };
  return g;
}

function buildBoat(hullColor, sailColor) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.45, 4.6, 6), std(hullColor));
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 1, 0.55);
  hull.position.y = 0.35;
  g.add(hull);
  g.add(box(4.2, 0.16, 1.5, 0x8a5a2a, 0, 0.78, 0));
  if (sailColor) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 6), std(0x6b4423));
    mast.position.y = 3;
    g.add(mast);
    const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 3.9),
      new THREE.Vector2(2.5, 0.3)]);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
      std(sailColor, { side: THREE.DoubleSide }));
    sail.position.set(0.1, 1.1, 0);
    g.add(sail);
    const flag = box(0.7, 0.3, 0.04, 0xe63b2e, 0.4, 5.25, 0);
    g.add(flag);
    g.userData.flag = flag;
  }
  return g;
}

function buildTree(x, z, s, rand) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 1.6 * s, 6), std(0x6b4423));
  trunk.position.y = 0.8 * s;
  g.add(trunk);
  const greens = [0x2e7d4f, 0x3d9e5f, 0x27724a, 0x57b368];
  for (let i = 0; i < 3; i++) {
    g.add(cone((1.5 - i * 0.36) * s, 2.1 * s, greens[Math.floor(rand() * greens.length)],
      0, (2 + i * 1.05) * s, 0, 8));
  }
  g.position.set(x, 0, z);
  return g;
}

export function createWorld(scene, rand) {
  const world = { splashes: [], bursts: [], jumpers: [], swimmers: [], birds: [], clouds: [] };

  // Sky dome with a two-stop gradient shader.
  world.skyUniforms = {
    top: { value: new THREE.Color(PHASES.dusk.skyTop) },
    bottom: { value: new THREE.Color(PHASES.dusk.skyBot) },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 24, 14), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: world.skyUniforms,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP;' +
      'void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.22, 0.0, 1.0);' +
      ' gl_FragColor = vec4(mix(bottom, top, pow(h, 0.75)), 1.0); }',
  }));
  scene.add(sky);
  scene.fog = new THREE.Fog(PHASES.dusk.fog, 55, 190);

  world.hemi = new THREE.HemisphereLight(0xffe3c2, 0x2a4a6e, 0.8);
  scene.add(world.hemi);
  world.sunLight = new THREE.DirectionalLight(0xff8c42, 1.8);
  world.sunLight.position.set(30, 18, -40);
  scene.add(world.sunLight);
  scene.add(new THREE.AmbientLight(0xffffff, 0.22));

  // Sun / moon disc with a halo sprite.
  world.sunDisc = ball(4.2, 0xffd76a, 30, 7, -95, { emissive: 0xffa63a, emissiveIntensity: 1.6 });
  world.sunDisc.material.fog = false;
  scene.add(world.sunDisc);
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d');
  const grad = hctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,190,90,0.85)');
  grad.addColorStop(1, 'rgba(255,140,60,0)');
  hctx.fillStyle = grad;
  hctx.fillRect(0, 0, 128, 128);
  world.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(haloCanvas), transparent: true, depthWrite: false, fog: false }));
  world.sunHalo.scale.set(46, 46, 1);
  world.sunHalo.position.copy(world.sunDisc.position);
  scene.add(world.sunHalo);

  // Stars, faded in at night.
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 420; i++) {
    const a = rand() * Math.PI * 2, e = 0.18 + rand() * 1.2, r = 200;
    starPos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r - 30);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  world.stars = new THREE.Points(starGeo, new THREE.PointsMaterial(
    { color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  scene.add(world.stars);

  // Clouds: flattened white blob clusters drifting slowly.
  for (let i = 0; i < 11; i++) {
    const cloud = new THREE.Group();
    const n = 3 + Math.floor(rand() * 3);
    for (let j = 0; j < n; j++) {
      const puff = ball(2.2 + rand() * 2.4, 0xffffff, j * 2.6 - n, rand() * 0.9, rand() * 1.4,
        { emissive: 0xffc9a0, emissiveIntensity: 0.25 });
      puff.scale.y = 0.45;
      cloud.add(puff);
    }
    cloud.position.set(-70 + rand() * 140, 24 + rand() * 16, -78 - rand() * 30);
    scene.add(cloud);
    world.clouds.push(cloud);
  }

  // Mountains + far tree shore.
  const mtnColors = [0x5a6fae, 0x4a5f9e, 0x6a7fbe];
  for (let i = 0; i < 9; i++) {
    const h = 17 + rand() * 20;
    const m = cone(15 + rand() * 13, h, mtnColors[i % 3], -88 + i * 21 + rand() * 6, h / 2 - 2, -92 - rand() * 18, 6);
    scene.add(m);
    scene.add(cone(4.6, h * 0.3, 0xf4f8ff, m.position.x, h - 2 - h * 0.13, m.position.z, 6));
  }
  const shore = box(230, 3.2, 16, 0x2e6e4a, 0, 0.4, -58);
  scene.add(shore);
  for (let i = 0; i < 46; i++) {
    scene.add(buildTree(-95 + i * 4.2 + rand() * 2.4, -55 - rand() * 7, 0.9 + rand() * 1.1, rand));
  }
  for (const [x, z, s] of [[-34, -26, 2.2], [36, -30, 2.6], [-40, -8, 1.7], [42, -10, 1.9]]) {
    scene.add(buildTree(x, z, s, rand));
    scene.add(ball(2.4 * s * 0.5, 0x7d8a99, x + 2.4, 0.2, z + 1));
  }

  // The lake: a gently waving plane with sun sparkles.
  const waterGeo = new THREE.PlaneGeometry(240, 130, 72, 40);
  world.waterBase = waterGeo.attributes.position.array.slice();
  world.waterMat = new THREE.MeshPhongMaterial({ color: PHASES.dusk.water, shininess: 160,
    specular: 0xffc98a, transparent: true, opacity: 0.94, flatShading: true });
  world.water = new THREE.Mesh(waterGeo, world.waterMat);
  world.water.rotation.x = -Math.PI / 2;
  world.water.position.set(0, 0, -32);
  scene.add(world.water);
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = [];
  for (let i = 0; i < 700; i++) sparkPos.push(-55 + rand() * 110, 0.06, 6 - rand() * 62);
  sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(sparkPos, 3));
  world.sparkles = new THREE.Points(sparkGeo, new THREE.PointsMaterial(
    { color: 0xffe9b8, size: 0.16, transparent: true, opacity: 0.85 }));
  scene.add(world.sparkles);

  // Dock: planks, posts, lanterns, crates, bucket of fish, tackle box, sign.
  const dock = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const plank = box(1.15, 0.22, 7.5, i % 2 ? 0x9a6a38 : 0x8a5a2e, -16 + i * 1.22, 0.85, 9.5);
    dock.add(plank);
  }
  for (let i = 0; i < 7; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.4, 7), std(0x5b3d1e));
    post.position.set(-15 + i * 5, 0.1, 6.1);
    dock.add(post);
    dock.add(ball(0.3, 0x6b4a26, -15 + i * 5, 1.35, 6.1));
  }
  world.lanterns = [];
  for (const lx of [-13.5, 5.5, 13]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 6), std(0x4a3220));
    pole.position.set(lx, 2.7, 6.6);
    dock.add(pole);
    const lamp = ball(0.34, 0xffd76a, lx, 4.65, 6.6, { emissive: 0xffa63a, emissiveIntensity: 1.8 });
    dock.add(lamp);
    dock.add(cone(0.55, 0.4, 0x8a3b2a, lx, 5.05, 6.6, 8));
    const glow = new THREE.PointLight(0xffa63a, 0, 13);
    glow.position.set(lx, 4.65, 6.6);
    dock.add(glow);
    world.lanterns.push(glow);
  }
  dock.add(box(1.3, 1.3, 1.3, 0xb97f3a, -9.6, 1.6, 11.4));
  dock.add(box(1.0, 1.0, 1.0, 0xa8743a, -9.5, 2.75, 11.4));
  dock.add(box(1.5, 0.7, 0.9, 0xe63b2e, 1.8, 1.3, 11.6)); // tackle box
  dock.add(box(1.5, 0.18, 0.9, 0xffd76a, 1.8, 1.72, 11.6));
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.95, 12, 1, true),
    std(0x3d9ec4, { side: THREE.DoubleSide }));
  bucket.position.set(-1.4, 1.42, 10.6);
  dock.add(bucket);
  const bucketFish = buildFishMesh(SPECIES[2], 0.85);
  bucketFish.position.set(-1.4, 2.0, 10.6);
  bucketFish.rotation.z = 1.15;
  dock.add(bucketFish);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.16, 8, 20), std(0xd9b878));
  rope.rotation.x = Math.PI / 2;
  rope.position.set(3.6, 1.05, 10.4);
  dock.add(rope);
  const sign = textSprite('EMBER LAKE', 'est. golden hour', '#7fe3c0');
  sign.scale.set(5.2, 1.62, 1);
  sign.position.set(-12.6, 3.1, 7.4);
  dock.add(sign);
  scene.add(dock);

  world.fisherman = buildFisherman();
  world.fisherman.position.set(-4.4, 0.96, 9.2);
  world.fisherman.rotation.y = 0.22;
  scene.add(world.fisherman);

  // Boats + buoys keep the mid-water busy.
  world.sailboat = buildBoat(0xe8eef8, 0xffffff);
  world.sailboat.position.set(-21, 0.1, -26);
  world.sailboat.rotation.y = 0.7;
  scene.add(world.sailboat);
  world.rowboat = buildBoat(0xc9552e, null);
  world.rowboat.position.set(19, 0.05, -13);
  world.rowboat.rotation.y = -0.9;
  const buddy = buildFisherman();
  buddy.scale.setScalar(0.82);
  buddy.position.set(0.4, 0.8, 0);
  buddy.rotation.y = -2.4;
  world.rowboat.add(buddy);
  scene.add(world.rowboat);
  world.buoys = [];
  for (const [x, z, c] of [[-15, -9, 0xe63b2e], [15.5, -22, 0xffd76a], [-6, -24, 0x2e9e5b], [24, -4, 0xff8c42]]) {
    const buoy = new THREE.Group();
    buoy.add(cone(0.5, 1.1, c, 0, 0.5, 0, 9));
    buoy.add(ball(0.22, 0xffffff, 0, 1.15, 0, { emissive: c, emissiveIntensity: 0.7 }));
    buoy.position.set(x, 0, z);
    scene.add(buoy);
    world.buoys.push(buoy);
  }

  // Reeds, cattails, lily pads and rocks around the spots.
  const reedSpots = [[-13, -6], [-6.5, -1.5], [-3, -13], [4.5, -9], [6, -20], [13.5, -14], [-17, -16], [17, -26]];
  for (const [rx, rz] of reedSpots) {
    for (let i = 0; i < 9; i++) {
      const h = 1.7 + rand() * 1.5;
      const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, h, 5),
        std(i % 3 ? 0x3d9e5f : 0x57b368));
      reed.position.set(rx + (rand() - 0.5) * 2.4, h / 2 - 0.2, rz + (rand() - 0.5) * 2);
      reed.rotation.z = (rand() - 0.5) * 0.22;
      scene.add(reed);
      if (i % 3 === 0) {
        const cattail = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 6), std(0x7a4a1e));
        cattail.position.set(reed.position.x, h - 0.1, reed.position.z);
        scene.add(cattail);
      }
    }
  }
  for (let i = 0; i < 26; i++) {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.45 + rand() * 0.55, 10),
      std(i % 4 ? 0x2e8a5a : 0x3da86e, { side: THREE.DoubleSide }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(-20 + rand() * 40, 0.07, 2 - rand() * 30);
    scene.add(pad);
    if (i % 5 === 0) scene.add(ball(0.2, 0xff9ecb, pad.position.x + 0.3, 0.28, pad.position.z));
  }
  for (const [x, z, s] of [[-18, -2, 1.4], [21, -18, 1.8], [-11, -20, 1.1], [12, -6, 0.9]]) {
    const rock = ball(s, 0x7d8a99, x, s * 0.25, z);
    rock.scale.y = 0.62;
    scene.add(rock);
  }

  // Spot markers: glowing ring + floating name board + bobbing arrow.
  world.spotMarkers = SPOTS.map((spot) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.13, 8, 44),
      new THREE.MeshBasicMaterial({ color: spot.ring, transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14;
    g.add(ring);
    const label = textSprite(spot.name, spot.id === 'deep' ? 'big fish here' :
      spot.id === 'reeds' ? 'ambush fish' : 'easy bites', '#aee6ff');
    label.position.y = 3.05;
    g.add(label);
    const arrow = cone(0.55, 1.2, 0xffd76a, 0, 1.9, 0, 8);
    arrow.rotation.x = Math.PI;
    arrow.material = new THREE.MeshBasicMaterial({ color: 0xffd76a });
    g.add(arrow);
    g.position.set(spot.x, 0, spot.z);
    scene.add(g);
    return { group: g, ring, label, arrow, spot };
  });

  // Ambient swimmers circling just under the surface, fins breaking water.
  for (let i = 0; i < 9; i++) {
    const species = SPECIES[Math.floor(rand() * 9)];
    const fish = buildFishMesh(species, 0.9 + rand() * 0.9);
    scene.add(fish);
    world.swimmers.push({ fish, cx: -18 + rand() * 36, cz: -4 - rand() * 22,
      r: 2.5 + rand() * 4.5, speed: 0.25 + rand() * 0.4, phase: rand() * 9 });
  }
  // Jumpers: fish that arc out of the water with a splash.
  for (let i = 0; i < 5; i++) {
    const fish = buildFishMesh(SPECIES[[2, 5, 7, 3, 13][i]], 1.15);
    fish.visible = false;
    scene.add(fish);
    world.jumpers.push({ fish, t: rand() * 6, dur: 0.95, wait: 2 + rand() * 7,
      x: -16 + rand() * 32, z: -5 - rand() * 18, dir: rand() > 0.5 ? 1 : -1 });
  }
  // Birds crossing the sky in a loose V.
  for (let i = 0; i < 7; i++) {
    const bird = new THREE.Group();
    for (const s of [-1, 1]) {
      const wing = box(1.15, 0.07, 0.34, 0x2c3550, s * 0.58, 0, 0);
      wing.rotation.z = s * 0.35;
      bird.add(wing);
    }
    bird.add(ball(0.2, 0x2c3550));
    scene.add(bird);
    world.birds.push({ bird, off: i, speed: 2.2 + rand() * 0.7, y: 17 + rand() * 7, phase: rand() * 9 });
  }
  world.scene = scene;
  return world;
}

export function spawnSplash(world, x, z, scale = 1, color = 0xdff4ff) {
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 6, 30),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.16 + i * 0.03, z);
    world.scene.add(ring);
    world.splashes.push({ ring, t: -i * 0.16, scale });
  }
  // Droplet burst.
  const n = Math.floor(26 * scale);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  const vel = [];
  for (let i = 0; i < n; i++) {
    pos.set([x, 0.25, z], i * 3);
    const a = Math.random() * Math.PI * 2, sp = (0.6 + Math.random() * 1.8) * scale;
    vel.push([Math.cos(a) * sp, 2.4 + Math.random() * 3 * scale, Math.sin(a) * sp]);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial(
    { color: 0xeaf8ff, size: 0.17, transparent: true, opacity: 0.95 }));
  world.scene.add(points);
  world.bursts.push({ points, vel, t: 0 });
}

const lerpColor = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export function applyPhase(world, from, to, t) {
  const A = PHASES[from], B = PHASES[to];
  world.skyUniforms.top.value.copy(lerpColor(A.skyTop, B.skyTop, t));
  world.skyUniforms.bottom.value.copy(lerpColor(A.skyBot, B.skyBot, t));
  world.waterMat.color.copy(lerpColor(A.water, B.water, t));
  world.scene.fog.color.copy(lerpColor(A.fog, B.fog, t));
  world.sunLight.color.copy(lerpColor(A.sun, B.sun, t));
  world.sunLight.intensity = A.sunI + (B.sunI - A.sunI) * t;
  world.hemi.intensity = A.hemiI + (B.hemiI - A.hemiI) * t;
  const pos = A.sunPos.map((v, i) => v + (B.sunPos[i] - v) * t);
  world.sunDisc.position.set(pos[0], pos[1], pos[2]);
  world.sunHalo.position.copy(world.sunDisc.position);
  world.sunLight.position.set(pos[0] * 0.8, Math.max(10, pos[1]), -30);
  const nightness = from === 'night' || to === 'night' ? (to === 'night' ? t : 1 - t) : 0;
  world.stars.material.opacity = A.stars + (B.stars - A.stars) * t;
  world.sunDisc.material.color.copy(lerpColor(0xffd76a, 0xe8f0ff, nightness));
  world.sunDisc.material.emissive.copy(lerpColor(0xffa63a, 0x8aa8e8, nightness));
  world.sunHalo.material.opacity = 1 - nightness * 0.55;
  for (const glow of world.lanterns) glow.intensity = nightness * 26 + (to === 'dusk' ? t * 7 : 0);
  world.sparkles.material.opacity = 0.35 + (1 - nightness) * 0.55;
}

export function updateWorld(world, time, dt, selectedSpot) {
  // Water waves.
  const pos = world.water.geometry.attributes.position;
  const base = world.waterBase;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    pos.array[i * 3 + 2] = Math.sin(x * 0.32 + time * 1.7) * 0.11
      + Math.cos(y * 0.42 + time * 1.25) * 0.09;
  }
  pos.needsUpdate = true;
  world.sparkles.position.y = Math.sin(time * 2.2) * 0.05;
  world.sparkles.material.size = 0.13 + Math.sin(time * 3.1) * 0.045;

  for (const cloud of world.clouds) {
    cloud.position.x += dt * 0.55;
    if (cloud.position.x > 95) cloud.position.x = -95;
  }
  world.sailboat.position.y = Math.sin(time * 0.9) * 0.16;
  world.sailboat.rotation.z = Math.sin(time * 0.7) * 0.045;
  world.rowboat.position.y = Math.sin(time * 1.1 + 2) * 0.14;
  world.rowboat.rotation.z = Math.sin(time * 0.85 + 1) * 0.05;
  world.buoys.forEach((b, i) => {
    b.position.y = Math.sin(time * 1.6 + i * 1.7) * 0.16;
    b.rotation.z = Math.sin(time * 1.3 + i) * 0.14;
  });
  world.spotMarkers.forEach((m, i) => {
    const active = i === selectedSpot;
    m.ring.material.opacity = active ? 0.95 : 0.4;
    const s = active ? 1 + Math.sin(time * 3.4) * 0.07 : 0.82;
    m.ring.scale.set(s, s, 1);
    m.arrow.visible = active;
    m.arrow.position.y = 1.9 + Math.sin(time * 3.4) * 0.32;
    m.label.material.opacity = active ? 1 : 0.72;
  });
  for (const sw of world.swimmers) {
    const a = time * sw.speed + sw.phase;
    sw.fish.position.set(sw.cx + Math.cos(a) * sw.r, -0.32 + Math.sin(time * 2 + sw.phase) * 0.14,
      sw.cz + Math.sin(a) * sw.r * 0.55);
    sw.fish.rotation.y = -a - (sw.speed > 0 ? 0 : Math.PI);
    sw.fish.rotation.z = Math.sin(time * 6 + sw.phase) * 0.12;
  }
  for (const j of world.jumpers) {
    j.t += dt;
    if (j.t < j.wait) { j.fish.visible = false; continue; }
    const p = (j.t - j.wait) / j.dur;
    if (p >= 1) {
      j.t = 0; j.wait = 2.5 + Math.random() * 7;
      j.x = -18 + Math.random() * 36; j.z = -4 - Math.random() * 20;
      j.fish.visible = false;
      spawnSplash(world, j.x + j.dir * 2.2, j.z, 0.9);
      continue;
    }
    if (!j.fish.visible) spawnSplash(world, j.x, j.z, 0.9);
    j.fish.visible = true;
    j.fish.position.set(j.x + j.dir * p * 4.4, Math.sin(p * Math.PI) * 2.1, j.z);
    j.fish.rotation.z = j.dir * (0.85 - p * 1.7);
    j.fish.rotation.y = j.dir > 0 ? 0 : Math.PI;
  }
  for (const b of world.birds) {
    const x = ((time * b.speed + b.off * 4.5) % 150) - 75;
    b.bird.position.set(x, b.y + Math.sin(time * 1.4 + b.phase) * 0.8, -52 - b.off * 1.6);
    const flap = Math.sin(time * 7 + b.phase) * 0.45;
    b.bird.children[0].rotation.z = -0.35 - flap;
    b.bird.children[1].rotation.z = 0.35 + flap;
  }
  // Splash rings expand and fade; droplet bursts fall back.
  for (let i = world.splashes.length - 1; i >= 0; i--) {
    const s = world.splashes[i];
    s.t += dt;
    if (s.t < 0) continue;
    const p = s.t / 1.15;
    if (p >= 1) {
      world.scene.remove(s.ring);
      world.splashes.splice(i, 1);
      continue;
    }
    const r = (0.5 + p * 3.4) * s.scale;
    s.ring.scale.set(r, r, 1);
    s.ring.material.opacity = 0.9 * (1 - p);
  }
  for (let i = world.bursts.length - 1; i >= 0; i--) {
    const b = world.bursts[i];
    b.t += dt;
    const arr = b.points.geometry.attributes.position.array;
    for (let j = 0; j < b.vel.length; j++) {
      b.vel[j][1] -= 9.5 * dt;
      arr[j * 3] += b.vel[j][0] * dt;
      arr[j * 3 + 1] += b.vel[j][1] * dt;
      arr[j * 3 + 2] += b.vel[j][2] * dt;
    }
    b.points.geometry.attributes.position.needsUpdate = true;
    b.points.material.opacity = Math.max(0, 0.95 - b.t * 1.1);
    if (b.t > 0.95) {
      world.scene.remove(b.points);
      world.bursts.splice(i, 1);
    }
  }
  // Idle fisherman breathing sway.
  world.fisherman.position.y = 0.96 + Math.sin(time * 1.6) * 0.025;
}
