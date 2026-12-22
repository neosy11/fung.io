import { loadProfile, saveProfile } from './storage.js';
import { attributes } from './engine/stats.js';

export const BUILDS = {
  analis:  { name: 'Analis',      desc: 'Damage +15% di PU, PK, PM.' },
  pembaca: { name: 'Pembaca',     desc: 'MP +20 dan damage +15% di soal literasi.' },
  taktik:  { name: 'Ahli Taktik', desc: 'Biaya skill -3 dan Retreat +1.' }
};

export const state = { profile: loadProfile(), battle: null };

export const persist = () => saveProfile(state.profile);
export const level = (p) => 1 + Math.floor(p.xp / 100);

export function limits(p) {
  const a = attributes(p);
  return {
    hp: 100 + (level(p) - 1) * 5,
    mp: 50 + (p.build === 'pembaca' ? 20 : 0) + Math.round((a.focus ?? 0) / 5)
  };
}

export function skillCost(p, skill) {
  const base = skill === 'sight' ? 15 : 10;
  return Math.max(4, base - p.upgrades[skill] * 3 - (p.build === 'taktik' ? 3 : 0));
}

export const retreatUses = (p) => 1 + p.upgrades.retreat + (p.build === 'taktik' ? 1 : 0);

export function healFull() {
  const l = limits(state.profile);
  state.profile.hp = l.hp;
  state.profile.mp = l.mp;
  persist();
}
