import { QUESTIONS } from '../data/questions.js';

export const byId = (id) => QUESTIONS.find((q) => q.id === id);

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Acak urutan opsi dan petakan ulang indeks jawaban & jebakan
export function prepare(q) {
  const order = shuffle(q.options.map((_, i) => i));
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    answerIndex: order.indexOf(q.answerIndex),
    trapIndexes: q.trapIndexes.map((i) => order.indexOf(i))
  };
}

// Anti-repeat: hindari soal baru-baru ini, utamakan yang paling jarang muncul
export function draw(profile, subtests, difficulty) {
  const pool = QUESTIONS.filter((q) => subtests.includes(q.subtest) && q.difficulty === difficulty);
  const last = profile.recent.at(-1);
  let choices = pool.filter((q) => !profile.recent.includes(q.id));
  if (!choices.length) choices = pool.filter((q) => q.id !== last);
  const least = Math.min(...choices.map((q) => profile.seen[q.id] || 0));
  const picked = shuffle(choices.filter((q) => (profile.seen[q.id] || 0) === least))[0];
  profile.recent = [...profile.recent.filter((id) => id !== picked.id), picked.id].slice(-8);
  return prepare(picked);
}
