// Tackle shop gear and the catch log: what the day was worth, on one panel.
import { SPECIES, starsFor } from './fish-species.js';

export const GEAR = {
  rods: [
    { name: 'Bamboo Rod', icon: '🎋', price: 0, control: 0.35, reelSpeed: 1.0,
      desc: 'Grandad’s spare. Casts wander a little.' },
    { name: 'Willow Rod', icon: '🌿', price: 260, control: 0.62, reelSpeed: 1.18,
      desc: 'Straighter casts, faster winding.' },
    { name: 'Carbon Comet', icon: '☄️', price: 720, control: 0.85, reelSpeed: 1.38,
      desc: 'Lands where you point. Reels like a winch.' },
    { name: 'Sunset Legend', icon: '🌇', price: 1600, control: 1.0, reelSpeed: 1.6,
      desc: 'The dock goes quiet when this rod bends.' },
  ],
  baits: [
    { name: 'Garden Worm', icon: '🪱', price: 0, boost: 1.0,
      desc: 'Honest bait for honest fish.' },
    { name: 'Honey Dough', icon: '🍯', price: 180, boost: 1.7,
      desc: 'Rarer fish come sniffing.' },
    { name: 'Glow Shrimp', icon: '🦐', price: 520, boost: 2.6,
      desc: 'Night and deep fish cannot resist.' },
    { name: 'Golden Lure', icon: '✨', price: 1200, boost: 4.0,
      desc: 'Legendary fish dream about this lure.' },
  ],
  lines: [
    { name: 'Twine Line', icon: '🧵', price: 0, bonus: 0,
      desc: 'Snaps if you bully a big fish.' },
    { name: 'Braided Line', icon: '🪢', price: 220, bonus: 14,
      desc: 'Forgives 14 extra tension.' },
    { name: 'Dragon Silk', icon: '🐉', price: 640, bonus: 28,
      desc: 'Forgives 28 extra tension. Nearly unbreakable.' },
  ],
};

export function gearStats(owned) {
  return {
    control: GEAR.rods[owned.rod].control,
    reelSpeed: GEAR.rods[owned.rod].reelSpeed,
    baitBoost: GEAR.baits[owned.bait].boost,
    lineBonus: GEAR.lines[owned.line].bonus,
  };
}

export function renderLogPanel(body, log, totals) {
  const caught = SPECIES.filter((s) => log[s.id]).length;
  body.innerHTML = '<div class="log-grid">' + SPECIES.map((s) => {
    const entry = log[s.id];
    if (!entry) {
      return `<div class="log-cell uncaught"><div class="lc-name">? ? ?</div>
        <div class="lc-stars">${starsFor(s.rarity)}</div>
        <div class="lc-meta">Not caught yet — try other spots &amp; times</div></div>`;
    }
    return `<div class="log-cell"><div class="lc-name">${s.emoji} ${s.name}</div>
      <div class="lc-stars">${starsFor(s.rarity)}</div>
      <div class="lc-meta">×${entry.count} caught · best ${entry.bestKg.toFixed(2)} kg<br>
      earned ${entry.coins} coins</div></div>`;
  }).join('') + '</div>';
  return `${caught}/${SPECIES.length} species · ${totals.fish} fish · ${totals.coinsEarned} coins earned today`;
}

export function renderShopPanel(body, owned, coins, onBuy) {
  body.innerHTML = '';
  const sections = [
    ['Rods — cast control & reel speed', 'rods', 'rod'],
    ['Bait — attracts rarer fish', 'baits', 'bait'],
    ['Line — tension forgiveness', 'lines', 'line'],
  ];
  for (const [title, key, ownedKey] of sections) {
    const head = document.createElement('h3');
    head.textContent = title;
    head.style.cssText = 'margin:14px 0 2px;color:#aee6ff;font-size:15px';
    body.appendChild(head);
    GEAR[key].forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'shop-row' + (i === owned[ownedKey] ? ' owned' : '');
      const state = i === owned[ownedKey] ? 'EQUIPPED'
        : i < owned[ownedKey] ? 'OWNED'
        : `${item.price} ●`;
      row.innerHTML = `<div class="sr-icon">${item.icon}</div>
        <div class="sr-main"><div class="sr-name">${item.name}</div>
        <div class="sr-desc">${item.desc}</div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = state;
      btn.disabled = i <= owned[ownedKey] || coins < item.price;
      btn.addEventListener('click', () => onBuy(ownedKey, i));
      row.appendChild(btn);
      body.appendChild(row);
    });
  }
  return `You have ${coins} coins to spend`;
}
