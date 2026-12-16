import { midi } from './instruments.js';

const rhythms = {
  drums: [
    ['쿵짝쿵짝', ['kick','snare','kick','snare','kick','kick','snare','crash']],
    ['두구두구', ['hat','kick','hat','snare','tom1','tom2','floor','ride']],
  ],
  percussion: [
    ['짝짝 리듬', ['clap','clap','bongo','conga','clap','clap','bongo','triangle']],
    ['찰랑찰랑', ['shaker','shaker','tambourine','claves','shaker','shaker','cowbell','clap']],
  ],
};
const songs = [
  ['작은 별', '115566544332215544332554433211556654433221'],
  ['비행기', '3212333222355321233322321'],
  ['환희의 송가', '334554321123322334554321123211'],
];

export function getLesson(id, index, root) {
  const collection = rhythms[id] || songs;
  const [title, sequence] = collection[index % collection.length];
  const notes = typeof sequence === 'string'
    ? Array.from(sequence, digit => midi(Number(digit) - 1, root))
    : sequence;
  return { title, notes };
}
