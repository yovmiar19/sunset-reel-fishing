// Casting: the bobber, the visible fishing line, trajectory dots and splash timing.
const std = (color, extra = {}) => new THREE.MeshStandardMaterial(
  { color, roughness: 0.5, flatShading: true, ...extra });

export class Tackle {
  constructor(scene) {
    this.scene = scene;
    // Red-and-white bobber with a glowing tip so bites read at a glance.
    this.bobber = new THREE.Group();
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      std(0xe63b2e));
    const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      std(0xffffff));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 6), std(0xffd76a));
    stem.position.y = 0.3;
    this.bobberTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8),
      std(0xffe14d, { emissive: 0xffb300, emissiveIntensity: 1.4 }));
    this.bobberTip.position.y = 0.54;
    this.bobber.add(top, bottom, stem, this.bobberTip);
    this.bobber.visible = false;
    scene.add(this.bobber);

    // The line is a chain of cylinders so it stays bold in screenshots;
    // its colour shifts white -> gold -> coral-red as tension climbs, so a
    // straining line never blends into a golden fish or the sunset.
    this.lineMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff });
    this.segments = [];
    const segGeo = new THREE.CylinderGeometry(0.034, 0.034, 1, 5);
    segGeo.translate(0, 0.5, 0);
    for (let i = 0; i < 26; i++) {
      const seg = new THREE.Mesh(segGeo, this.lineMat);
      seg.visible = false;
      scene.add(seg);
      this.segments.push(seg);
    }
    // Hook bead at the line's end: a glowing lure ball with a steel hook
    // curve, so "fish on the end of the line" reads even at thumbnail size.
    this.hook = new THREE.Group();
    const lure = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8),
      std(0xff4030, { emissive: 0xcc1808, emissiveIntensity: 0.9 }));
    const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 14, Math.PI * 1.35),
      std(0xe8eef8, { metalness: 0.8, roughness: 0.25 }));
    hookCurve.position.y = -0.16;
    hookCurve.rotation.z = Math.PI * 0.85;
    this.hook.add(lure, hookCurve);
    this.hook.visible = false;
    scene.add(this.hook);
    // Dotted aim arc shown while charging a cast.
    this.dots = [];
    const dotGeo = new THREE.SphereGeometry(0.11, 8, 8);
    for (let i = 0; i < 16; i++) {
      const dot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial(
        { color: 0xffe14d, transparent: true, opacity: 0.9 }));
      dot.visible = false;
      scene.add(dot);
      this.dots.push(dot);
    }
    // Landing target ring where the bobber will splash down.
    this.targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.95 }));
    this.targetRing.rotation.x = Math.PI / 2;
    this.targetRing.visible = false;
    scene.add(this.targetRing);
    this._a = new THREE.Vector3();
    this._b = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
  }

  // Draw the line from rod tip to a point, sagging when slack, straight when taut.
  setLine(from, to, tension = 0) {
    const sag = Math.max(0, 1 - tension / 55) * from.distanceTo(to) * 0.14;
    const color = tension < 40 ? 0xf4fbff : tension < 65 ? 0xffd76a : 0xff4030;
    this.lineMat.color.setHex(color);
    // The hook bead rides the line's end and swells a little under strain.
    this.hook.visible = true;
    this.hook.position.copy(to);
    this.hook.scale.setScalar(1 + Math.max(0, tension - 40) / 90);
    // A straining line hums: tiny standing-wave shiver, strongest mid-span.
    const hum = Math.max(0, tension - 55) / 45 * 0.05;
    const phase = performance.now() * 0.045;
    let prev = null;
    for (let i = 0; i <= this.segments.length; i++) {
      const t = i / this.segments.length;
      const p = this._a.copy(from).lerp(to, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      p.y += Math.sin(t * Math.PI * 6 + phase) * hum * Math.sin(t * Math.PI);
      if (prev) {
        const seg = this.segments[i - 1];
        seg.visible = true;
        seg.position.copy(prev);
        this._dir.copy(p).sub(prev);
        const len = this._dir.length();
        const thick = 1 + Math.max(0, tension - 35) / 22;
        seg.scale.set(thick, len, thick);
        seg.quaternion.setFromUnitVectors(this._up, this._dir.normalize());
      }
      prev = (prev || new THREE.Vector3()).copy(p);
    }
  }

  hideLine() {
    for (const seg of this.segments) seg.visible = false;
    this.hook.visible = false;
  }

  // Preview arc from rod tip to the predicted landing spot.
  showArc(from, to, peak = 4.5) {
    this.dots.forEach((dot, i) => {
      const t = (i + 1) / (this.dots.length + 1);
      dot.position.copy(from).lerp(to, t);
      dot.position.y += Math.sin(t * Math.PI) * peak;
      dot.visible = true;
      const s = 0.7 + Math.sin(t * Math.PI) * 0.7;
      dot.scale.setScalar(s);
    });
    this.targetRing.position.set(to.x, 0.18, to.z);
    this.targetRing.visible = true;
  }

  hideArc() {
    for (const dot of this.dots) dot.visible = false;
    this.targetRing.visible = false;
  }
}

// Where a cast of this power lands relative to the chosen spot centre:
// the green zone (58-80%) drops it right in the ring.
export function castLanding(spot, power, rodControl, rand) {
  const sweet = 69;
  const error = (power - sweet) / 31; // -2.2 .. +1
  const dist = error * 7.5;
  const dirx = spot.x * 0.06, dirz = -1;
  const wobble = (1 - rodControl) * 2.6;
  return {
    x: spot.x + dirx * dist + (rand() - 0.5) * wobble,
    z: spot.z + dirz * dist + (rand() - 0.5) * wobble,
    quality: Math.abs(power - sweet) <= 11 ? 'perfect'
      : Math.abs(power - sweet) <= 24 ? 'good' : 'wild',
  };
}

export function castQualityText(quality) {
  return quality === 'perfect' ? 'PERFECT CAST! Fish are circling…'
    : quality === 'good' ? 'Nice cast — now watch the bobber'
    : 'Wild cast! The fish will take their time…';
}
