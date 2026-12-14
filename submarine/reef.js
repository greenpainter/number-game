// Distances are in world units. A lap always returns to the first reef.
export const SPAN = 19;
export const seas = [
  { name: '산호 정원', line: '알록달록 산호 정원에 도착했어요!' },
  { name: '고래 만', line: '커다란 고래가 사는 고래 만이에요!' },
  { name: '별빛 동굴', line: '반짝반짝! 별빛 동굴에 들어왔어요.' },
];
export const LAP = SPAN * seas.length;
export const prompts = {
  hello: '바다 친구를 톡 눌러 봐요!',
  ping: '반짝이는 친구를 찾아볼까요?',
  book: '바다 도감이에요. 만나고 싶은 친구를 골라요.',
  found: '조개 속에 진주가 숨어 있었네!',
  pearls: '진주 세 개를 다 찾았어요! 잠수함에 별이 생겼어요!',
  complete: '우와! 바다 친구를 모두 만났어요. 멋진 탐험가예요!',
};

export const friends = [
  ['clown', '흰동가리', 2.15, 5.65, -1, '나는 흰동가리야. 말미잘 사이에 쏙 숨어!'],
  ['turtle', '바다거북', -4.35, 7.25, 1, '안녕, 바다거북이야. 앞발을 저어서 헤엄쳐!'],
  ['octopus', '문어', -3.55, 2.65, 1, '나는 문어야. 내 팔은 여덟 개야!'],
  ['tang', '블루탱', 4.87, 7.55, -1, '나는 블루탱이야. 노란 꼬리를 흔들어 볼게!'],
  ['whale', '혹등고래', 2.85, 6.3, -1, '나는 혹등고래야. 바닷속에서 노래를 불러!'],
  ['dolphin', '돌고래', -4.5, 7.1, 1, '난 돌고래야. 꼬리를 위아래로 흔들어!'],
  ['crab', '꽃게', -3.2, 1.85, 1, '나는 꽃게야. 옆으로 쏙쏙 걸어 다녀!'],
  ['puffer', '복어', 5.05, 3.05, -1, '나는 복어야. 공처럼 동그랗게 부풀어!'],
  ['jelly', '해파리', 2.2, 5.75, -1, '난 해파리야. 둥실둥실 물결을 타!'],
  ['ray', '가오리', -4.1, 7.1, 1, '나는 가오리야. 날개처럼 지느러미를 펄럭여!'],
  ['squid', '오징어', -3.7, 2.9, 1, '나는 오징어야. 물을 뿜으며 슝 나아가!'],
  ['angler', '초롱아귀', 5.4, 2.85, -1, '나는 초롱아귀야. 머리 위에 작은 불을 켜!'],
].map(([id, name, x, y, direction, line], index) => {
  const sea = Math.floor(index / 4);
  return { id, name, x: x + sea * SPAN, y, direction, line, sea };
});
export const shells = seas.map((_, sea) => ({
  id: 'shell' + sea, name: '진주조개', sea, x: sea * SPAN + 1.05, y: 1.28, direction: 1,
}));

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const wrap = n => n - Math.floor(n / LAP) * LAP;
export const nearest = (x, from) => from + wrap(x - from + LAP / 2) - LAP / 2;
export const seaAt = x => Math.floor(wrap(x + SPAN / 2) / SPAN);

export function readLog(value) {
  try {
    const data = JSON.parse(value);
    return {
      seen: new Set([...friends, ...shells].filter(f => Array.isArray(data?.seen) && data.seen.includes(f.id)).map(f => f.id)),
      sound: data?.sound !== false,
    };
  } catch {
    return { seen: new Set(), sound: true };
  }
}
