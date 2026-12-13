// The fourteen fish of Ember Lake: original species, where and when they bite,
// what they are worth, and how each one is built as a low-poly 3D fish.
export const SPOTS = [
  { id: 'shallows', name: 'Dock Shallows', note: 'Friendly fish, quick bites, easy coins',
    x: -9.5, z: -3.5, ring: 0x7fe3c0 },
  { id: 'reeds', name: 'Reed Beds', note: 'Ambush hunters lurk in the green',
    x: 0.5, z: -11, ring: 0xa8e063 },
  { id: 'deep', name: 'Deep Channel', note: 'Big fish cruise the cold seam',
    x: 9.5, z: -17, ring: 0xffd76a },
];

// phase: dawn / day / dusk / night appetite multipliers
export const SPECIES = [
  { id:'minnow', name:'Ember Minnow', emoji:'🐟', rarity:1, kg:[0.08,0.3], coins:12,
    body:0xff9d5c, fin:0xff6b35, belly:0xffe3c2, shape:'slim',
    spots:{shallows:10,reeds:4,deep:0}, phases:{dawn:2,day:3,dusk:2,night:0.4},
    flavour:'A spark of orange that never sits still.' },
  { id:'dace', name:'Silver Dace', emoji:'🐟', rarity:1, kg:[0.2,0.7], coins:22,
    body:0xc7d8e8, fin:0x7fa8c9, belly:0xffffff, shape:'slim',
    spots:{shallows:8,reeds:5,deep:1}, phases:{dawn:2,day:3,dusk:2,night:0.5},
    flavour:'Flashes like a dropped coin in the sun.' },
  { id:'perch', name:'Lantern Perch', emoji:'🐠', rarity:2, kg:[0.4,1.4], coins:48,
    body:0xf2c14e, fin:0xe07b2a, belly:0xfff0c8, shape:'deep', stripes:0x8a5a12,
    spots:{shallows:5,reeds:7,deep:2}, phases:{dawn:3,day:2,dusk:3,night:0.6},
    flavour:'Its stripes glow amber at last light.' },
  { id:'trout', name:'Copper Trout', emoji:'🐟', rarity:2, kg:[0.6,2.2], coins:75,
    body:0xb87333, fin:0x8a4b12, belly:0xf7d9b0, shape:'long', spotsOn:0x5b3413,
    spots:{shallows:2,reeds:5,deep:5}, phases:{dawn:3.5,day:1.5,dusk:3.5,night:0.8},
    flavour:'Fights like it owes the lake money.' },
  { id:'pike', name:'Reed Pike', emoji:'🐊', rarity:3, kg:[1.2,4.5], coins:140,
    body:0x5d8a4a, fin:0x3d6030, belly:0xd8e8b8, shape:'long', jaw:true,
    spots:{shallows:0.5,reeds:7,deep:2}, phases:{dawn:3,day:2,dusk:3,night:1},
    flavour:'A green torpedo with a bad attitude.' },
  { id:'bass', name:'Boulder Bass', emoji:'🐟', rarity:3, kg:[1.0,3.8], coins:125,
    body:0x6a9a7d, fin:0x40634e, belly:0xeef3d8, shape:'deep', stripes:0x2f4a3a,
    spots:{shallows:3,reeds:6,deep:3}, phases:{dawn:2.5,day:2,dusk:3.5,night:0.7},
    flavour:'Built like a river stone, jumps like a dancer.' },
  { id:'catfish', name:'Whisker Catfish', emoji:'🐡', rarity:3, kg:[1.5,6.0], coins:170,
    body:0x5a6b8a, fin:0x3a4a66, belly:0xc8d4e8, shape:'round', whiskers:true,
    spots:{shallows:1,reeds:3,deep:6}, phases:{dawn:1,day:0.7,dusk:2.5,night:3.5},
    flavour:'Tastes the whole lake through its whiskers.' },
  { id:'koi', name:'Sunback Koi', emoji:'🎏', rarity:4, kg:[2.0,5.5], coins:320,
    body:0xff7b3a, fin:0xffb03a, belly:0xfff3d6, shape:'deep', patches:0xffffff,
    spots:{shallows:1,reeds:3,deep:4}, phases:{dawn:2,day:1.5,dusk:4,night:0.5},
    flavour:'They say it carries a piece of the sunset.' },
  { id:'sturgeon', name:'Granite Sturgeon', emoji:'🦈', rarity:4, kg:[4,11], coins:430,
    body:0x7d8a99, fin:0x556270, belly:0xdfe6ee, shape:'long', ridges:true,
    spots:{shallows:0,reeds:1,deep:6}, phases:{dawn:2,day:1.5,dusk:2.5,night:1.5},
    flavour:'Older than the dock, heavier than the boat.' },
  { id:'moonfish', name:'Moonmoth Fish', emoji:'🌙', rarity:4, kg:[0.8,2.4], coins:380,
    body:0xb8c8ff, fin:0x8a7fe8, belly:0xffffff, shape:'round', glow:0x9ab8ff,
    spots:{shallows:1,reeds:3,deep:4}, phases:{dawn:0.4,day:0.1,dusk:2,night:5},
    flavour:'Only rises when the moon does.' },
  { id:'ember', name:'Emberfin', emoji:'🔥', rarity:5, kg:[1.8,4.8], coins:650,
    body:0xe63b2e, fin:0xff8c42, belly:0xffd76a, shape:'deep', glow:0xff6b35,
    spots:{shallows:0,reeds:2,deep:4}, phases:{dawn:1.5,day:0.8,dusk:4.5,night:1},
    flavour:'The dock swears it steams when it lands.' },
  { id:'golden', name:'Golden Hour King', emoji:'👑', rarity:5, kg:[3.5,8.5], coins:980,
    body:0xffc21c, fin:0xff8c1a, belly:0xfff0b8, shape:'deep', glow:0xffd76a, crown:true,
    spots:{shallows:0,reeds:0.7,deep:3}, phases:{dawn:1,day:0.4,dusk:5,night:0.3},
    flavour:'One per summer, if the lake feels generous.' },
  { id:'ghost', name:'Mist Ghost', emoji:'👻', rarity:5, kg:[1.2,3.6], coins:720,
    body:0xe8f4ff, fin:0xb8d8f0, belly:0xffffff, shape:'long', glow:0xcfe8ff, ghost:true,
    spots:{shallows:0.3,reeds:1.5,deep:3.5}, phases:{dawn:3,day:0.2,dusk:2,night:4},
    flavour:'You feel the bite before you see the fish.' },
  { id:'carp', name:'Honey Carp', emoji:'🐠', rarity:2, kg:[0.9,3.2], coins:95,
    body:0xd9a441, fin:0xb97f22, belly:0xffe9bd, shape:'round',
    spots:{shallows:4,reeds:5,deep:3}, phases:{dawn:2,day:2.5,dusk:2.5,night:0.8},
    flavour:'Slow, sweet, and surprisingly strong.' },
];

export function starsFor(rarity) {
  return '★'.repeat(rarity) + '☆'.repeat(5 - rarity);
}

// Weighted pick: spot table × time-of-day appetite × bait rarity boost.
export function pickSpecies(spotId, phase, baitBoost, rand) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    const w = (s.spots[spotId] || 0) * (s.phases[phase] || 0.1)
      * Math.pow(baitBoost, s.rarity - 1);
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(species, rand) {
  const t = Math.pow(rand(), 1.6); // big ones are rare
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * t;
  const cm = Math.round(18 + Math.cbrt(kg) * 26 + rand() * 4);
  const coins = Math.round(species.coins * (0.55 + t * 1.15));
  return { species, kg, cm, coins, trophy: t > 0.82 };
}

const mat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.08,
    flatShading: true, ...extra });

// Build one recognisable low-poly fish, nose toward +X, sized by length units.
export function buildFishMesh(species, length = 1.6) {
  const g = new THREE.Group();
  const bodyMat = mat(species.body, species.glow
    ? { emissive: species.glow, emissiveIntensity: 0.45 } : {});
  if (species.ghost) { bodyMat.transparent = true; bodyMat.opacity = 0.72; }
  const finMat = mat(species.fin, species.glow
    ? { emissive: species.fin, emissiveIntensity: 0.5 } : {});
  const deep = species.shape === 'deep' ? 0.36 : species.shape === 'round' ? 0.4 : 0.3;
  const wide = species.shape === 'round' ? 0.3 : 0.17;

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), bodyMat);
  body.scale.set(1.18, deep * 2, wide * 2);
  g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), mat(species.belly));
  belly.scale.set(0.92, deep * 1.7, wide * 1.8);
  belly.position.y = -deep * 0.42;
  g.add(belly);

  // Forked tail from two flattened cones.
  for (const s of [-1, 1]) {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.62, 4), finMat);
    tail.scale.set(1, 1, 0.16);
    tail.position.set(-0.68, s * 0.17, 0);
    tail.rotation.z = Math.PI / 2 + s * 0.5;
    g.add(tail);
  }
  // Dorsal + pectoral fins.
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4), finMat);
  dorsal.scale.set(1.4, 1, 0.14);
  dorsal.position.set(-0.05, deep + 0.16, 0);
  dorsal.rotation.z = -0.35;
  g.add(dorsal);
  for (const s of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), finMat);
    pec.scale.set(1, 1, 0.14);
    pec.position.set(0.18, -deep * 0.5, s * (wide + 0.1));
    pec.rotation.set(s * 0.9, 0, 2.4);
    g.add(pec);
  }
  // Eyes + mouth.
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mat(0x14100c));
    eye.position.set(0.38, deep * 0.35, s * wide * 0.92);
    g.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), mat(0xffffff));
    glint.position.set(0.42, deep * 0.48, s * wide * 0.98);
    g.add(glint);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 6, 12), mat(0x8a3b2a));
  mouth.position.set(0.5, -deep * 0.18, 0);
  mouth.rotation.y = Math.PI / 2;
  g.add(mouth);

  if (species.stripes) {
    for (let i = 0; i < 4; i++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(deep * (0.98 - i * 0.09), 0.045, 6, 14),
        mat(species.stripes));
      band.position.x = 0.24 - i * 0.2;
      band.rotation.y = Math.PI / 2;
      band.scale.set(1, 1, wide / deep);
      g.add(band);
    }
  }
  if (species.patches) {
    for (const [px, py, pz] of [[0.15,0.22,0.1],[-0.2,0.1,-0.12],[0.32,-0.05,-0.08]]) {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(species.patches));
      patch.scale.set(1.2, 0.55, 0.9);
      patch.position.set(px, py, pz);
      g.add(patch);
    }
  }
  if (species.spotsOn) {
    for (let i = 0; i < 9; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), mat(species.spotsOn));
      const a = i * 2.4;
      dot.position.set(0.3 - i * 0.08, Math.sin(a) * deep * 0.7, Math.cos(a) * wide * 0.95);
      g.add(dot);
    }
  }
  if (species.whiskers) {
    for (const s of [-1, 1]) for (const lift of [0.06, -0.1]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.55, 5), mat(0xe8eef8));
      w.position.set(0.62, lift, s * 0.14);
      w.rotation.set(s * 0.7, 0, Math.PI / 2.4);
      g.add(w);
    }
  }
  if (species.jaw) {
    const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 6), bodyMat);
    jaw.scale.set(1, 1, 0.55);
    jaw.position.set(0.62, -deep * 0.3, 0);
    jaw.rotation.z = -Math.PI / 2;
    g.add(jaw);
  }
  if (species.ridges) {
    for (let i = 0; i < 6; i++) {
      const plate = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), mat(0xaeb9c6));
      plate.position.set(0.35 - i * 0.16, deep * 0.95, 0);
      g.add(plate);
    }
  }
  if (species.crown) {
    const crown = new THREE.Group();
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 8),
      mat(0xffd76a, { metalness: 0.75, roughness: 0.25, emissive: 0xcc8800, emissiveIntensity: 0.35 }));
    crown.add(band);
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), band.material);
      const a = (i / 5) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 0.14, 0.13, Math.sin(a) * 0.14);
      crown.add(spike);
    }
    crown.position.set(0.34, deep + 0.16, 0);
    crown.scale.setScalar(1.45);
    crown.rotation.z = -0.18;
    g.add(crown);
  }
  g.scale.setScalar(length);
  // Unscaled local point at the mouth torus (x=0.5): localToWorld applies
  // the group scale itself, so pre-multiplying by length overshot the fish
  // and left the line ending in empty water beside it.
  g.userData.mouthLocal = new THREE.Vector3(0.52, -deep * 0.18, 0);
  return g;
}
