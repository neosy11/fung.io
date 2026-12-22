// Aturan pertarungan murni: tidak menyentuh DOM maupun penyimpanan.
const BASE = 25;
export const multiplierFor = (combo) => [1, 1, 1.25, 1.5, 2][Math.min(combo, 4)];

export function strike({ question, time, combo, burst, build, attr, exam }) {
  const literacy = ['LBI', 'LBE', 'PBM', 'PPU'].includes(question.subtest);
  const nextCombo = combo + 1;
  const crit = exam && time <= question.targetTimeSec * 0.45;
  const burstNow = burst >= 100;
  let damage = BASE * multiplierFor(nextCombo);
  if (crit) damage *= 1.6;
  if (burstNow) damage *= 1.5;
  if ((build === 'analis' && !literacy) || (build === 'pembaca' && literacy)) damage *= 1.15;
  if (!literacy) damage *= 1 + (attr.atk ?? 0) / 500;
  return { damage: Math.round(damage), crit, burstUsed: burstNow, combo: nextCombo, burst: burstNow ? 0 : Math.min(100, burst + 25) };
}

export const counter = (attack, def) => Math.round(attack * (1 - ((def ?? 0) / 100) * 0.3));
