export const members = [
  ['고양이','피아노'], ['곰','드럼'], ['개구리','베이스'],
  ['토끼','색소폰'], ['여우','기타'], ['병아리','마라카스'],
];
// 32 eighth notes. Each phrase belongs to the same clock, even when a player joins late.
export const songs = [
  { title:'숲속 행진곡', bpm:116, roots:[48,53,55,48],
    melody:[64,0,67,67,72,0,67,0,69,69,72,69,65,0,0,0,67,0,71,74,71,0,67,65,64,67,64,62,60,0,0,0] },
  { title:'달빛 산책', bpm:84, roots:[45,53,48,55],
    melody:[69,0,0,72,76,0,72,0,69,0,0,67,65,0,64,65,67,0,64,0,60,0,0,62,67,0,71,0,67,0,0,0] },
  { title:'신나는 소풍', bpm:144, roots:[53,55,48,48],
    melody:[65,69,72,0,65,69,72,0,67,71,74,0,71,74,79,0,76,0,72,67,64,0,67,0,72,71,72,74,72,0,0,0] },
];

export function phrase(song, step) {
  const tick = step % 32;
  const n = tick % 8;
  const root = song.roots[Math.floor(tick / 8)];
  const third = root === 45 ? 3 : 4;
  const chord = [root+12, root+12+third, root+19];
  const stroll = song === songs[1];
  const picnic = song === songs[2];
  return [
    stroll ? [chord[[0,1,2,1,0,1,2,1][n]]] : n % 4 === 0 ? chord : [],
    [n === 0 || n === 4 || (picnic && n === 3) ? 'kick' : n === 2 || n === 6 ? 'snare' : 'hat'],
    n % (stroll ? 4 : 2) === 0 ? [root + (n === 4 ? 7 : 0)] : [],
    song.melody[tick] ? [song.melody[tick]] : [],
    n % 2 || tick === 0 ? [chord[Math.floor(n/2) % 3]] : [],
    n % 2 || picnic || tick === 0 ? ['shaker'] : [],
  ];
}

export function tempo(value) { return Math.max(60,Math.min(176,Math.round(value))); }
