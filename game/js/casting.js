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

    // The line is a chain of thin cylinders so it stays bold in screenshots;
    // its colour shifts green -> gold -> red as tension climbs.
    this.lineMat = new THREE.MeshBasicMaterial({ color: 0xf4fbff });
    this.segments = [];
    const segGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 5);
    segGeo.translate(0, 0.5, 0);
    for (let i = 0; i < 26; i++) {
      const seg = new THREE.Mesh(segGeo, this.lineMat);
      seg.visible = false;
      scene.add(seg);
      this.segments.push(seg);
    }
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
    const color = tension < 45 ? 0xf4fbff : tension < 75 ? 0xffd76a : 0xff5040;
    this.lineMat.color.setHex(color);
    let prev = null;
    for (let i = 0; i <= this.segments.length; i++) {
      const t = i / this.segments.length;
      const p = this._a.copy(from).lerp(to, t);
      p.y -= Math.sin(t * Math.PI) * sag;
      if (prev) {
        const seg = this.segments[i - 1];
        seg.visible = true;
        seg.position.copy(prev);
        this._dir.copy(p).sub(prev);
        const len = this._dir.length();
        const thick = 1 + Math.max(0, tension - 40) / 28;
        seg.scale.set(thick, len, thick);
        seg.quaternion.setFromUnitVectors(this._up, this._dir.normalize());
      }
      prev = (prev || new THREE.Vector3()).copy(p);
    }
  }

  hideLine() {
    for (const seg of this.segments) seg.visible = false;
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
