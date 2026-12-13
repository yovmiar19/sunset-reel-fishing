// The reel fight: hold to gain line, ease off when the fish runs.
// Tension is the whole game — reading the fish, not mashing the button.
export class ReelFight {
  constructor(catchRoll, gear, rand) {
    this.roll = catchRoll;
    this.gear = gear;
    this.rand = rand;
    this.progress = 18;          // 0 = fish escapes, 100 = landed
    this.tension = 34;           // 0..100+, snap past the line's limit
    this.strength = 0.55 + catchRoll.species.rarity * 0.22 + Math.min(0.5, catchRoll.kg * 0.06);
    this.runTimer = 1.1 + rand() * 1.6;
    this.running = 0;            // seconds left in the current run
    this.slackTimer = 0;
    this.time = 0;
    this.done = null;            // 'landed' | 'snapped' | 'escaped'
    this.thrash = rand() * 9;
  }

  get snapLimit() { return 100 + this.gear.lineBonus; }

  update(dt, holding) {
    if (this.done) return this.done;
    this.time += dt;
    this.thrash += dt * (4 + this.strength * 3);

    // The fish surges in runs; between runs it tires and can be wound in.
    this.runTimer -= dt;
    if (this.runTimer <= 0 && this.running <= 0) {
      this.running = 0.7 + this.rand() * 0.9;
      this.runTimer = 1.4 + this.rand() * 2.0 - Math.min(0.7, this.progress / 160);
    }
    if (this.running > 0) this.running -= dt;
    const surge = this.running > 0 ? this.strength : this.strength * 0.22;

    if (holding) {
      this.progress += dt * (13 * this.gear.reelSpeed - surge * 7);
      this.tension += dt * (26 + surge * 46);
      this.slackTimer = 0;
    } else {
      this.progress -= dt * surge * 6.5;
      this.tension -= dt * 42;
      if (this.tension < 12) this.slackTimer += dt; else this.slackTimer = 0;
    }
    this.tension += dt * surge * 9;
    this.tension = Math.max(0, Math.min(130, this.tension));
    this.progress = Math.max(0, Math.min(100, this.progress));

    if (this.tension >= this.snapLimit) this.done = 'snapped';
    else if (this.progress >= 100) this.done = 'landed';
    else if (this.progress <= 0 && this.time > 2) this.done = 'escaped';
    else if (this.slackTimer > 2.6) this.done = 'escaped';
    return this.done;
  }

  // Where the fish is: starts at the bobber spot, dragged toward the dock,
  // thrashing at the surface and leaping when it runs.
  fishPosition(spotPos, dockPos, time) {
    const t = this.progress / 100;
    const x = spotPos.x + (dockPos.x - spotPos.x) * t * 0.88
      + Math.sin(this.thrash * 1.7) * (1.6 - t);
    const z = spotPos.z + (dockPos.z - spotPos.z) * t * 0.88
      + Math.cos(this.thrash * 1.3) * 0.8;
    const leap = this.running > 0
      ? Math.abs(Math.sin(time * 5.2)) * 1.5
      : Math.abs(Math.sin(this.thrash * 2.1)) * 0.55;
    return { x, y: 0.25 + leap, z, leap };
  }

  hint() {
    if (this.tension > 82) return 'EASE OFF! The line is about to snap!';
    if (this.running > 0) return 'It is running — let it tire, then reel!';
    if (this.tension < 18) return 'Too slack — reel before it shakes free!';
    return 'Reel it in — hold, then ease on the runs';
  }
}

export function fightMeterLabel(fight) {
  const pct = Math.round(fight.progress);
  return fight.running > 0
    ? `LINE TENSION — FISH RUNNING! · ${pct}% landed`
    : `LINE TENSION · ${pct}% landed`;
}
