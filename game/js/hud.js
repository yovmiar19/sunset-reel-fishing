// HUD updates: counters, clock, quests, meters, toasts and the catch card.
import { starsFor } from './fish-species.js';

const $ = (id) => document.getElementById(id);

export const QUESTS = [
  { id: 'species3', text: 'Catch 3 different species', target: 3, reward: 120 },
  { id: 'rare', text: 'Land a ★★★+ rare fish', target: 1, reward: 200 },
  { id: 'heavy', text: 'Land a fish over 3 kg', target: 1, reward: 180 },
  { id: 'streak4', text: 'Build a streak of 4', target: 4, reward: 150 },
];

export function updateCounters(state) {
  $('hud-coins').textContent = `● ${state.coins.toLocaleString()} coins`;
  $('hud-fish').textContent = `🎣 Fish ${state.fish}`;
  $('hud-best').textContent = state.best
    ? `Best ${state.best.species.name} ${state.best.kg.toFixed(2)}kg` : 'Best —';
  $('hud-gear').textContent = `${state.gearNames.rod} · ${state.gearNames.bait}`;
  $('quest-fill').style.width = `${Math.min(100, state.coinsEarned / 12)}%`;
  $('quest-goal').textContent = state.coinsEarned >= 1200
    ? 'Day goal smashed! 1,200+ coins earned 🏆'
    : `Day goal: earn 1,200 coins (${state.coinsEarned} so far)`;
  $('quest-list').innerHTML = QUESTS.map((q) => {
    const p = Math.min(q.target, state.questProgress[q.id] || 0);
    const done = state.questDone[q.id];
    return `<li class="${done ? 'done' : ''}">${done ? '✓' : '○'} ${q.text} (${p}/${q.target}) +${q.reward}●</li>`;
  }).join('');
  $('streak').textContent = state.streak > 1
    ? `🔥 Streak ×${state.streak} — bonus coins on every catch`
    : `Streak ×${state.streak}`;
}

export function updateClock(hours, phase) {
  const hh = Math.floor(hours);
  const mm = Math.floor((hours - hh) * 60);
  $('hud-clock').textContent =
    `${phase.icon} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${phase.label}`;
}

export function updateSpot(spot) {
  $('spot-name').textContent = spot.name;
  $('spot-note').textContent = spot.note;
}

export function setHint(html) { $('action-hint').innerHTML = html; }

let toastTimer = null;
export function showToast(text, ms = 2200) {
  const toast = $('toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms);
}

export function showMeter(label, value, hint, showZone) {
  $('meter-card').hidden = false;
  $('meter-label').textContent = label;
  $('meter-needle').style.left = `calc(${Math.min(100, value)}% - 3px)`;
  $('meter-fill').style.width = `${Math.min(100, value)}%`;
  $('meter-hint').textContent = hint;
  $('meter-zone').style.display = showZone ? 'block' : 'none';
}
export function hideMeter() { $('meter-card').hidden = true; }

export function showBite(on) { $('bite-mark').hidden = !on; }

export function showCatchCard(roll, isNew, streakBonus) {
  $('catch-new').style.display = isNew ? 'inline-block' : 'none';
  $('catch-emoji').textContent = roll.species.emoji;
  $('catch-name').textContent = roll.species.name;
  $('catch-stars').textContent = starsFor(roll.species.rarity);
  $('catch-stats').textContent =
    `${roll.kg.toFixed(2)} kg · ${roll.cm} cm · +${roll.coins + streakBonus} coins`
    + (roll.trophy ? ' · TROPHY!' : '');
  $('catch-flavour').textContent = roll.species.flavour;
  $('catch-card').hidden = false;
}
export function hideCatchCard() { $('catch-card').hidden = true; }
