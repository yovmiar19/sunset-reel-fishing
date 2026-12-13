// Sunset Reel — Golden Hour Fishing. Main loop and game state machine:
// aim -> charge -> cast -> wait -> bite -> fight -> catch -> log/shop.
import { SPOTS, SPECIES, pickSpecies, rollCatch, buildFishMesh } from './fish-species.js';
import { createWorld, updateWorld, applyPhase, spawnSplash, PHASES } from './world.js';
import { Tackle, castLanding, castQualityText } from './casting.js';
import { ReelFight, fightMeterLabel } from './reel-fight.js';
import { GEAR, gearStats, renderLogPanel, renderShopPanel } from './shop-and-log.js';
import { LakeAudio } from './audio-synth.js';
import * as hud from './hud.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || 20261213);
function rand() { // mulberry32, so ?seed= screenshots are reproducible
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 500);
camera.position.set(0.5, 5.6, 18.5);

const world = createWorld(scene, rand);
const tackle = new Tackle(scene);
const audio = new LakeAudio();

const state = {
  mode: 'menu', // menu idle charging flying waiting bite fighting caught
  spotIndex: 2,
  coins: 120, coinsEarned: 0, fish: 0, streak: 0, best: null,
  owned: { rod: 0, bait: 0, line: 0 },
  log: {}, questProgress: {}, questDone: {},
  hours: 17.7, paused: false, panel: null,
  power: 0, powerDir: 1, holding: false,
  landing: null, quality: 'good', flyT: 0, flyFrom: null,
  waitTimer: 0, nibbleTimer: 0, biteTimer: 0, pendingSpecies: null,
  fight: null, fightFish: null, caughtFish: null, lastRoll: null,
  shake: 0, reelClickT: 0, creakT: 0,
};
const dockPoint = new THREE.Vector3(-3.2, 1.2, 6.4);
const rodTipWorld = new THREE.Vector3();

function gearNames() {
  return { rod: GEAR.rods[state.owned.rod].name, bait: GEAR.baits[state.owned.bait].name };
}
function refreshHud() {
  hud.updateCounters({ ...state, gearNames: gearNames() });
  hud.updateSpot(SPOTS[state.spotIndex]);
}
function phaseAt(hours) {
  if (hours >= 5 && hours < 8) return 'dawn';
  if (hours >= 8 && hours < 16.5) return 'day';
  if (hours >= 16.5 && hours < 20) return 'dusk';
  return 'night';
}
function applyDayCycle() {
  const keys = [[5, 'dawn'], [8, 'day'], [16.5, 'dusk'], [20, 'night'], [29, 'dawn']];
  let h = state.hours < 5 ? state.hours + 24 : state.hours;
  let from = 'night', to = 'dawn', t = 0;
  for (let i = 0; i < keys.length - 1; i++) {
    if (h >= keys[i][0] && h < keys[i + 1][0]) {
      from = keys[i][1]; to = keys[i + 1][1];
      const span = keys[i + 1][0] - keys[i][0];
      t = Math.max(0, (h - keys[i][0] - (span - 0.8)) / 0.8);
      break;
    }
  }
  applyPhase(world, from, to, Math.min(1, t));
  hud.updateClock(state.hours, PHASES[phaseAt(state.hours)]);
}

function setMode(mode, hint) {
  state.mode = mode;
  if (hint) hud.setHint(hint);
  document.getElementById('status').textContent = hint ? hint.replace(/<[^>]+>/g, '') : '';
}

function chooseSpot(i) {
  if (!['idle', 'menu'].includes(state.mode)) return;
  state.spotIndex = (i + SPOTS.length) % SPOTS.length;
  audio.nibble();
  refreshHud();
  hud.showToast(`${SPOTS[state.spotIndex].name} — ${SPOTS[state.spotIndex].note}`, 1500);
}

function startCharge() {
  if (state.mode !== 'idle') return;
  state.power = 0;
  state.powerDir = 1;
  setMode('charging', 'Release <kbd>Space</kbd> in the green zone!');
}
function releaseCast() {
  if (state.mode !== 'charging') return;
  const spot = SPOTS[state.spotIndex];
  const stats = gearStats(state.owned);
  state.landing = castLanding(spot, state.power, stats.control, rand);
  state.quality = state.landing.quality;
  state.flyT = 0;
  state.flyFrom = rodTipWorld.clone();
  tackle.bobber.visible = true;
  tackle.hideArc();
  hud.hideMeter();
  audio.castWhoosh();
  setMode('flying', 'Away she goes…');
}
function landBobber() {
  const { x, z } = state.landing;
  tackle.bobber.position.set(x, 0.12, z);
  spawnSplash(world, x, z, state.quality === 'perfect' ? 1.25 : 0.9);
  audio.splash(state.quality === 'perfect');
  hud.showToast(castQualityText(state.quality), 1900);
  const appetite = { dawn: 0.65, day: 1, dusk: 0.6, night: 0.85 }[phaseAt(state.hours)];
  const qualityWait = { perfect: 0.55, good: 1, wild: 1.7 }[state.quality];
  state.waitTimer = (2.2 + rand() * 3.6) * appetite * qualityWait;
  state.nibbleTimer = 0.9 + rand() * 1.2;
  state.pendingSpecies = pickSpecies(SPOTS[state.spotIndex].id, phaseAt(state.hours),
    gearStats(state.owned).baitBoost, rand);
  setMode('waiting', 'Watch the bobber… strike only on the <b>!</b>');
}
function startBite() {
  state.biteTimer = (state.quality === 'perfect' ? 1.35 : 1.05)
    - (state.pendingSpecies ? state.pendingSpecies.rarity * 0.05 : 0);
  hud.showBite(true);
  audio.bitePlip();
  spawnSplash(world, tackle.bobber.position.x, tackle.bobber.position.z, 1.1, 0xffe14d);
  setMode('bite', '<b>NOW!</b> Press <kbd>Space</kbd> to hook it!');
}
function scareFish(reason) {
  hud.showBite(false);
  tackle.bobber.visible = false;
  tackle.hideLine();
  state.streak = 0;
  audio.escape();
  hud.showToast(reason, 2100);
  refreshHud();
  setMode('idle', 'Hold <kbd>Space</kbd> to charge your cast');
}
function hookFish() {
  hud.showBite(false);
  audio.hookSet();
  const roll = rollCatch(state.pendingSpecies, rand);
  state.lastRoll = roll;
  state.fight = new ReelFight(roll, gearStats(state.owned), rand);
  if (state.fightFish) scene.remove(state.fightFish);
  const len = 1.1 + Math.cbrt(roll.kg) * 0.95;
  state.fightFish = buildFishMesh(roll.species, len);
  scene.add(state.fightFish);
  spawnSplash(world, tackle.bobber.position.x, tackle.bobber.position.z, 1.7);
  audio.splash(true);
  hud.showToast(`Hooked a ${roll.species.name}!`, 1700);
  setMode('fighting', 'Hold <kbd>Space</kbd> to reel — ease off on runs!');
}
function landFish() {
  const roll = state.lastRoll;
  const isNew = !state.log[roll.species.id];
  const streakBonus = Math.round(roll.coins * Math.min(0.5, state.streak * 0.08));
  state.streak += 1;
  state.fish += 1;
  state.coins += roll.coins + streakBonus;
  state.coinsEarned += roll.coins + streakBonus;
  if (!state.best || roll.kg > state.best.kg) state.best = roll;
  const entry = state.log[roll.species.id] || { count: 0, bestKg: 0, coins: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, roll.kg);
  entry.coins += roll.coins + streakBonus;
  state.log[roll.species.id] = entry;
  // Quests.
  state.questProgress.species3 = Object.keys(state.log).length;
  if (roll.species.rarity >= 3) state.questProgress.rare = 1;
  if (roll.kg > 3) state.questProgress.heavy = 1;
  state.questProgress.streak4 = Math.max(state.questProgress.streak4 || 0, state.streak);
  for (const q of hud.QUESTS) {
    if (!state.questDone[q.id] && (state.questProgress[q.id] || 0) >= q.target) {
      state.questDone[q.id] = true;
      state.coins += q.reward;
      state.coinsEarned += q.reward;
      audio.questDone();
      hud.showToast(`Quest complete: ${q.text} +${q.reward} coins`, 2600);
    }
  }
  // The catch hangs beside the dock, dripping, while its card is up.
  if (state.fightFish) {
    state.caughtFish = state.fightFish;
    state.fightFish = null;
    state.caughtFish.position.set(-1.6, 2.5, 6.2);
    state.caughtFish.rotation.set(0, 0.5, -1.25);
  }
  tackle.bobber.visible = false;
  tackle.hideLine();
  hud.hideMeter();
  spawnSplash(world, -1.6, 5.2, 1.8);
  audio.catchJingle(roll.species.rarity);
  setTimeout(() => audio.coin(), 420);
  state.shake = 0.35;
  hud.showCatchCard(roll, isNew, streakBonus);
  refreshHud();
  setMode('caught', 'Press <kbd>Enter</kbd> to keep fishing');
}
function loseFight(kind) {
  if (state.fightFish) { scene.remove(state.fightFish); state.fightFish = null; }
  tackle.bobber.visible = false;
  tackle.hideLine();
  hud.hideMeter();
  state.streak = 0;
  if (kind === 'snapped') { audio.lineSnap(); state.shake = 0.5; }
  else audio.escape();
  hud.showToast(kind === 'snapped'
    ? 'SNAP! The line broke — ease off when it runs'
    : 'It shook free… keep the line tighter', 2400);
  refreshHud();
  setMode('idle', 'Hold <kbd>Space</kbd> to charge your cast');
}
function dismissCatch() {
  if (state.mode !== 'caught') return;
  hud.hideCatchCard();
  if (state.caughtFish) { scene.remove(state.caughtFish); state.caughtFish = null; }
  setMode('idle', 'Hold <kbd>Space</kbd> to charge your cast');
}

// Panels: catch log and tackle shop.
function openPanel(kind) {
  state.panel = kind;
  const panel = document.getElementById('panel');
  const body = document.getElementById('panel-body');
  panel.hidden = false;
  if (kind === 'log') {
    document.getElementById('panel-title').textContent = '📖 Catch Log';
    document.getElementById('panel-sub').textContent = renderLogPanel(body, state.log,
      { fish: state.fish, coinsEarned: state.coinsEarned });
  } else {
    document.getElementById('panel-title').textContent = '🛒 Tackle Shop';
    document.getElementById('panel-sub').textContent =
      renderShopPanel(body, state.owned, state.coins, buyGear);
  }
}
function closePanel() {
  state.panel = null;
  document.getElementById('panel').hidden = true;
}
function buyGear(kind, index) {
  const item = GEAR[{ rod: 'rods', bait: 'baits', line: 'lines' }[kind]][index];
  if (state.coins < item.price) { audio.denied(); return; }
  state.coins -= item.price;
  state.owned[kind] = index;
  audio.buy();
  hud.showToast(`Equipped ${item.name}!`, 1800);
  refreshHud();
  openPanel('shop');
}

function pressAction() {
  audio.wake();
  if (state.paused || state.panel) return;
  if (state.mode === 'menu') startGame();
  else if (state.mode === 'idle') startCharge();
  else if (state.mode === 'waiting') scareFish('Too soon! That was only a nibble…');
  else if (state.mode === 'bite') hookFish();
  else if (state.mode === 'caught') dismissCatch();
}
function releaseAction() {
  if (state.mode === 'charging') releaseCast();
}
function startGame() {
  document.getElementById('title-screen').style.display = 'none';
  audio.wake();
  setMode('idle', 'Hold <kbd>Space</kbd> to charge your cast');
  hud.showToast('Golden hour at Ember Lake — the big ones are feeding!', 2400);
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
  if (e.code === 'Space') { e.preventDefault(); state.holding = true; pressAction(); }
  else if (e.code === 'Enter') { audio.wake(); if (state.mode === 'menu') startGame(); else dismissCatch(); }
  else if (e.code === 'KeyA' || e.code === 'ArrowLeft') chooseSpot(state.spotIndex - 1);
  else if (e.code === 'KeyD' || e.code === 'ArrowRight') chooseSpot(state.spotIndex + 1);
  else if (e.code === 'Digit1') chooseSpot(0);
  else if (e.code === 'Digit2') chooseSpot(1);
  else if (e.code === 'Digit3') chooseSpot(2);
  else if (e.code === 'KeyL') state.panel === 'log' ? closePanel() : openPanel('log');
  else if (e.code === 'KeyB') state.panel === 'shop' ? closePanel() : openPanel('shop');
  else if (e.code === 'KeyH') toggleHelp();
  else if (e.code === 'KeyM') toggleMute();
  else if (e.code === 'KeyP') togglePause();
  else if (e.code === 'Escape') { closePanel(); document.getElementById('help-card').hidden = true; }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') { state.holding = false; releaseAction(); }
});
canvas.addEventListener('pointerdown', () => { state.holding = true; pressAction(); });
canvas.addEventListener('pointermove', (e) => {
  if (state.mode !== 'idle') return;
  const third = Math.floor((e.clientX / window.innerWidth) * 3);
  if (third !== state.spotIndex) { state.spotIndex = third; refreshHud(); }
});
window.addEventListener('pointerup', () => {
  if (state.holding) { state.holding = false; releaseAction(); }
});
function toggleHelp() {
  const card = document.getElementById('help-card');
  card.hidden = !card.hidden;
}
function toggleMute() {
  audio.wake();
  const muted = audio.toggleMute();
  document.getElementById('btn-mute').innerHTML = muted ? 'Muted <kbd>M</kbd>' : 'Sound <kbd>M</kbd>';
}
function togglePause() {
  state.paused = !state.paused;
  document.getElementById('paused').hidden = !state.paused;
}
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-log').addEventListener('click', () => openPanel('log'));
document.getElementById('btn-shop').addEventListener('click', () => openPanel('shop'));
document.getElementById('btn-help').addEventListener('click', toggleHelp);
document.getElementById('btn-mute').addEventListener('click', toggleMute);
document.getElementById('help-close').addEventListener('click', toggleHelp);
document.getElementById('panel-close').addEventListener('click', closePanel);
document.getElementById('catch-ok').addEventListener('click', dismissCatch);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---- Deterministic screenshot staging (?shot=cover|cast|catch|shop) ----
function seedLog(entries) {
  for (const [id, count, bestKg, coins] of entries) state.log[id] = { count, bestKg, coins };
}
function stageShot() {
  if (!shot) return;
  document.getElementById('title-screen').style.display = 'none';
  seedLog([['minnow', 5, 0.28, 74], ['dace', 4, 0.66, 96], ['perch', 3, 1.31, 168],
    ['trout', 2, 2.05, 214], ['bass', 2, 3.4, 342], ['koi', 1, 4.82, 640],
    ['carp', 3, 2.9, 318], ['pike', 1, 3.9, 288], ['catfish', 1, 5.2, 402]]);
  state.fish = 17; state.streak = 4;
  state.questProgress = { species3: 9, rare: 1, heavy: 1, streak4: 4 };
  state.questDone = { species3: true, rare: true, heavy: true, streak4: true };
  state.best = { species: SPECIES.find((s) => s.id === 'koi'), kg: 4.82 };

  if (shot === 'cover') {
    state.hours = 18.7; state.coins = 1840; state.coinsEarned = 2140;
    state.spotIndex = 2;
    const king = SPECIES.find((s) => s.id === 'golden');
    state.lastRoll = { species: king, kg: 6.42, cm: 88, coins: 1240, trophy: true };
    state.fight = new ReelFight(state.lastRoll, gearStats(state.owned), rand);
    state.fight.progress = 58; state.fight.tension = 74; state.fight.running = 0.8;
    state.fightFish = buildFishMesh(king, 2.9);
    state.fightFish.position.set(3.2, 2.45, -3.2);
    state.fightFish.rotation.set(0, -0.22, 0.38);
    scene.add(state.fightFish);
    tackle.bobber.visible = true;
    tackle.bobber.position.set(4.6, 0.15, -2.2);
    spawnSplash(world, 3.4, -3.4, 2.1);
    spawnSplash(world, 5.2, -1.6, 1.3);
    hud.showToast('👑 GOLDEN HOUR KING ON THE LINE!', 60000);
    hud.showMeter(fightMeterLabel(state.fight), 74, state.fight.hint(), false);
    setMode('fighting', 'Hold <kbd>Space</kbd> to reel — ease off on runs!');
  } else if (shot === 'cast') {
    state.hours = 7.2; state.coins = 640; state.coinsEarned = 890; state.fish = 9;
    state.spotIndex = 1; state.power = 74;
    tackle.bobber.visible = true;
    tackle.bobber.position.set(-0.6, 4.6, -4.5);
    tackle.bobber.scale.setScalar(1.7);
    hud.showMeter('CAST POWER', 74, 'Release in the green — perfect cast!', true);
    setMode('charging', 'Release <kbd>Space</kbd> in the green zone!');
  } else if (shot === 'catch') {
    state.hours = 18.4; state.coins = 1520; state.coinsEarned = 1960;
    state.spotIndex = 1;
    const koi = SPECIES.find((s) => s.id === 'koi');
    state.lastRoll = { species: koi, kg: 4.82, cm: 71, coins: 640, trophy: true };
    state.caughtFish = buildFishMesh(koi, 2.5);
    state.caughtFish.position.set(-0.4, 3.1, 4.8);
    state.caughtFish.rotation.set(0, 0.55, -1.2);
    scene.add(state.caughtFish);
    spawnSplash(world, -2.2, 4.6, 1.5);
    const card = document.getElementById('catch-card');
    card.style.left = '27%';
    hud.showCatchCard(state.lastRoll, true, 128);
    openPanel('log');
    setMode('caught', 'Press <kbd>Enter</kbd> to keep fishing');
  } else if (shot === 'shop') {
    state.hours = 21.35; state.coins = 980; state.coinsEarned = 1540; state.fish = 14;
    state.owned = { rod: 1, bait: 1, line: 0 };
    state.spotIndex = 0;
    tackle.bobber.visible = true;
    tackle.bobber.position.set(-9.5, 0.12, -3.5);
    const moon = buildFishMesh(SPECIES.find((s) => s.id === 'moonfish'), 2.3);
    moon.position.set(-8.6, 2.1, -6.4);
    moon.rotation.set(0, 0.3, 0.7);
    scene.add(moon);
    spawnSplash(world, -7.6, -5.2, 1.2, 0xb8d8ff);
    openPanel('shop');
    setMode('waiting', 'Watch the bobber… strike only on the <b>!</b>');
  }
  refreshHud();
  applyDayCycle();
}
stageShot();
refreshHud();
applyDayCycle();

const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  if (!state.paused) {
    elapsed += dt;
    if (!shot) {
      const before = state.hours;
      state.hours = (state.hours + dt * 0.055) % 24;
      if (state.hours < before) {
        hud.showToast(`New day at Ember Lake! Yesterday: ${state.fish} fish, ${state.coinsEarned} coins earned`, 4200);
        state.coinsEarned = 0; state.questProgress = {}; state.questDone = {};
        refreshHud();
      }
      applyDayCycle();
    }
    updateWorld(world, elapsed, dt, state.spotIndex);
    world.fisherman.userData.rodTip.getWorldPosition(rodTipWorld);

    // Rod bend follows the action.
    const tipPivot = world.fisherman.userData.tipPivot;
    const rodPivot = world.fisherman.userData.rodPivot;
    if (state.mode === 'charging') {
      rodPivot.rotation.x = -0.72 + state.power * 0.004;
      tipPivot.rotation.x = state.power * 0.003;
    } else if (state.mode === 'fighting' && state.fight) {
      rodPivot.rotation.x = -0.86;
      tipPivot.rotation.x = -state.fight.tension * 0.0075;
    } else {
      rodPivot.rotation.x += (-0.72 - rodPivot.rotation.x) * dt * 4;
      tipPivot.rotation.x += (Math.sin(elapsed * 1.6) * 0.03 - tipPivot.rotation.x) * dt * 4;
    }

    if (state.mode === 'charging' && !shot) {
      state.power += state.powerDir * dt * 95;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      const spot = SPOTS[state.spotIndex];
      const landing = castLanding(spot, state.power, gearStats(state.owned).control, () => 0.5);
      tackle.showArc(rodTipWorld, new THREE.Vector3(landing.x, 0.15, landing.z));
      hud.showMeter('CAST POWER', state.power,
        state.power >= 58 && state.power <= 80 ? 'PERFECT ZONE — release!' : 'Release in the green!',
        true);
    }
    if (shot === 'cast') {
      const spot = SPOTS[state.spotIndex];
      tackle.showArc(rodTipWorld, new THREE.Vector3(spot.x, 0.15, spot.z), 2.6);
      tackle.bobber.position.y = 4.6 + Math.sin(elapsed * 2) * 0.12;
    }

    if (state.mode === 'flying') {
      state.flyT += dt / 0.85;
      const t = Math.min(1, state.flyT);
      const target = new THREE.Vector3(state.landing.x, 0.12, state.landing.z);
      tackle.bobber.position.copy(state.flyFrom).lerp(target, t);
      tackle.bobber.position.y += Math.sin(t * Math.PI) * 4.6;
      tackle.bobber.rotation.z = t * 7;
      if (t >= 1) landBobber();
    }
    if (state.mode === 'waiting' && !shot) {
      tackle.bobber.position.y = 0.12 + Math.sin(elapsed * 2.4) * 0.07;
      state.nibbleTimer -= dt;
      state.waitTimer -= dt;
      if (state.nibbleTimer <= 0 && state.waitTimer > 0.5) {
        state.nibbleTimer = 0.9 + rand() * 1.4;
        tackle.bobber.position.y -= 0.22;
        spawnSplash(world, tackle.bobber.position.x, tackle.bobber.position.z, 0.45);
        audio.nibble();
      }
      if (state.waitTimer <= 0) startBite();
    }
    if (state.mode === 'bite') {
      tackle.bobber.position.y = -0.28 + Math.sin(elapsed * 22) * 0.06;
      if (!shot) {
        state.biteTimer -= dt;
        if (state.biteTimer <= 0) scareFish('It spat the hook! Strike faster on the !');
      }
    }
    if (state.mode === 'fighting' && state.fight && state.fightFish) {
      if (!shot) {
        const result = state.fight.update(dt, state.holding);
        if (state.holding) {
          state.reelClickT -= dt;
          if (state.reelClickT <= 0) { audio.reelClick(); state.reelClickT = 0.09; }
        }
        if (state.fight.tension > 68) {
          state.creakT -= dt;
          if (state.creakT <= 0) { audio.tensionCreak(state.fight.tension); state.creakT = 0.32; }
        }
        const spot = SPOTS[state.spotIndex];
        const p = state.fight.fishPosition(
          { x: state.landing ? state.landing.x : spot.x, z: state.landing ? state.landing.z : spot.z },
          dockPoint, elapsed);
        state.fightFish.position.set(p.x, p.y, p.z);
        state.fightFish.rotation.set(Math.sin(elapsed * 9) * 0.35,
          Math.atan2(dockPoint.x - p.x, dockPoint.z - p.z) + Math.PI / 2 + Math.sin(elapsed * 7) * 0.4,
          Math.sin(elapsed * 11) * 0.55);
        if (Math.random() < dt * 7) spawnSplash(world, p.x, p.z, 1.15);
        hud.showMeter(fightMeterLabel(state.fight), state.fight.tension, state.fight.hint(), false);
        if (result === 'landed') landFish();
        else if (result) loseFight(result);
      } else {
        // Cover staging: keep the king leaping on a taut line.
        state.fightFish.position.y = 2.45 + Math.sin(elapsed * 3.2) * 0.22;
        state.fightFish.rotation.z = 0.38 + Math.sin(elapsed * 5.5) * 0.14;
        if (Math.random() < dt * 5) spawnSplash(world, 3.4, -3.4, 1.6);
      }
    }
    if (state.caughtFish) {
      state.caughtFish.rotation.z = -1.25 + Math.sin(elapsed * 6) * 0.09;
    }

    // The line itself, rod tip to bobber or fish mouth.
    if (tackle.bobber.visible && state.mode !== 'fighting') {
      tackle.setLine(rodTipWorld, tackle.bobber.position.clone().add(new THREE.Vector3(0, 0.3, 0)),
        state.mode === 'bite' ? 70 : 12);
    } else if (state.mode === 'fighting' && state.fightFish) {
      const mouth = state.fightFish.localToWorld(state.fightFish.userData.mouthLocal.clone());
      tackle.setLine(rodTipWorld, mouth, state.fight ? state.fight.tension : 60);
    } else if (state.caughtFish) {
      tackle.setLine(rodTipWorld,
        state.caughtFish.position.clone().add(new THREE.Vector3(0.4, 0.9, 0)), 45);
    } else if (state.mode === 'menu' || state.mode === 'idle') {
      const dangle = rodTipWorld.clone().add(new THREE.Vector3(0.4, -2.6, -0.6));
      tackle.setLine(rodTipWorld, dangle, 4);
    }

    // Gentle camera sway toward the chosen spot, plus impact shake.
    state.shake = Math.max(0, state.shake - dt * 1.4);
    const spotX = SPOTS[state.spotIndex].x * 0.1;
    camera.position.x = 0.5 + spotX + Math.sin(elapsed * 0.24) * 0.35
      + (Math.random() - 0.5) * state.shake;
    camera.position.y = 5.6 + Math.sin(elapsed * 0.4) * 0.14
      + (Math.random() - 0.5) * state.shake;
    camera.lookAt(spotX * 1.6, 1.5, -9);
  }
  renderer.render(scene, camera);
}
animate();
