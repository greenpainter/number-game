export const CUSTOMER_IDS = ['rabbit', 'cat', 'bear', 'puppy', 'panda', 'fox'];

export const CUSTOMER_NAMES = {
  rabbit: '토끼',
  cat: '고양이',
  bear: '곰돌이',
  puppy: '강아지',
  panda: '판다',
  fox: '여우',
};

const NUMBER_1_10 = [
  ['1', '일'],
  ['2', '이'],
  ['3', '삼'],
  ['4', '사'],
  ['5', '오'],
  ['6', '육'],
  ['7', '칠'],
  ['8', '팔'],
  ['9', '구'],
  ['10', '십'],
].map(([label, spoken], index) => ({
  id: `num-${label}`,
  label,
  spoken,
  colorIndex: index % 6,
}));

const NUMBER_11_20 = [
  ['11', '십일'],
  ['12', '십이'],
  ['13', '십삼'],
  ['14', '십사'],
  ['15', '십오'],
  ['16', '십육'],
  ['17', '십칠'],
  ['18', '십팔'],
  ['19', '십구'],
  ['20', '이십'],
].map(([label, spoken], index) => ({
  id: `num-${label}`,
  label,
  spoken,
  colorIndex: index % 6,
}));

const ALPHABET_ALL = [
  ['A', 'a', '에이'],
  ['B', 'b', '비'],
  ['C', 'c', '씨'],
  ['D', 'd', '디'],
  ['E', 'e', '이'],
  ['F', 'f', '에프'],
  ['G', 'g', '지'],
  ['H', 'h', '에이치'],
  ['I', 'i', '아이'],
  ['J', 'j', '제이'],
  ['K', 'k', '케이'],
  ['L', 'l', '엘'],
  ['M', 'm', '엠'],
  ['N', 'n', '엔'],
  ['O', 'o', '오'],
  ['P', 'p', '피'],
  ['Q', 'q', '큐'],
  ['R', 'r', '알'],
  ['S', 's', '에스'],
  ['T', 't', '티'],
  ['U', 'u', '유'],
  ['V', 'v', '브이'],
  ['W', 'w', '더블유'],
  ['X', 'x', '엑스'],
  ['Y', 'y', '와이'],
  ['Z', 'z', '제트'],
].map(([label, sub, spoken], index) => ({
  id: `alpha-${label}`,
  label,
  sub,
  spoken,
  colorIndex: index % 6,
}));

const HANGUL_GANADA = [
  '가', '나', '다', '라', '마', '바', '사',
  '아', '자', '차', '카', '타', '파', '하',
].map((label, index) => ({
  id: `han-${label}`,
  label,
  spoken: label,
  colorIndex: index % 6,
}));

const HANGUL_CONSONANTS = [
  ['ㄱ', '기역'],
  ['ㄴ', '니은'],
  ['ㄷ', '디귿'],
  ['ㄹ', '리을'],
  ['ㅁ', '미음'],
  ['ㅂ', '비읍'],
  ['ㅅ', '시옷'],
  ['ㅇ', '이응'],
  ['ㅈ', '지읒'],
  ['ㅊ', '치읓'],
  ['ㅋ', '키읔'],
  ['ㅌ', '티읕'],
  ['ㅍ', '피읖'],
  ['ㅎ', '히읗'],
].map(([label, spoken], index) => ({
  id: `han-c-${index}`,
  label,
  spoken,
  colorIndex: index % 6,
}));

const HANGUL_VOWELS = [
  ['ㅏ', '아'],
  ['ㅑ', '야'],
  ['ㅓ', '어'],
  ['ㅕ', '여'],
  ['ㅗ', '오'],
  ['ㅛ', '요'],
  ['ㅜ', '우'],
  ['ㅠ', '유'],
  ['ㅡ', '으'],
  ['ㅣ', '이'],
].map(([label, spoken], index) => ({
  id: `han-v-${index}`,
  label,
  spoken,
  colorIndex: index % 6,
}));

export const SHOP_MODES = {
  number: {
    id: 'number',
    label: '숫자',
    badge: '123',
    shopName: '숫자 상점',
    categoryWord: '숫자',
    accent: '#c94938',
    defaultGroup: '1-10',
    groups: [
      { id: '1-10', label: '1~10', items: NUMBER_1_10 },
      { id: '11-20', label: '11~20', items: NUMBER_11_20 },
    ],
  },
  alphabet: {
    id: 'alphabet',
    label: '알파벳',
    badge: 'ABC',
    shopName: '알파벳 상점',
    categoryWord: '알파벳',
    accent: '#276eb8',
    defaultGroup: 'a-z',
    groups: [
      { id: 'a-z', label: 'A~Z', items: ALPHABET_ALL },
      { id: 'a-m', label: 'A~M', items: ALPHABET_ALL.slice(0, 13) },
      { id: 'n-z', label: 'N~Z', items: ALPHABET_ALL.slice(13) },
    ],
  },
  hangul: {
    id: 'hangul',
    label: '한글',
    badge: '가나다',
    shopName: '한글 상점',
    categoryWord: '한글',
    accent: '#1d8259',
    defaultGroup: 'ganada',
    groups: [
      { id: 'ganada', label: '가~하', items: HANGUL_GANADA },
      { id: 'consonants', label: 'ㄱ~ㅎ', items: HANGUL_CONSONANTS },
      { id: 'vowels', label: 'ㅏ~ㅣ', items: HANGUL_VOWELS },
    ],
  },
};

export const MODE_ORDER = ['number', 'alphabet', 'hangul'];

export function getMode(modeId) {
  return SHOP_MODES[modeId] || SHOP_MODES.number;
}

export function getGroup(modeId, groupId) {
  const mode = getMode(modeId);
  return mode.groups.find(group => group.id === groupId) || mode.groups[0];
}

export function hasFinalConsonant(text) {
  if (!text) return false;
  const code = text.charCodeAt(text.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

export function withCopula(text) {
  return hasFinalConsonant(text) ? `${text}이에요` : `${text}예요`;
}

export function orderSpeech(modeId, item, { greeting = false } = {}) {
  const mode = getMode(modeId);
  const request = `${mode.categoryWord} ${item.spoken}, 주세요!`;
  return greeting ? `안녕하세요! ${request}` : request;
}

export function orderCaption(modeId, item) {
  const mode = getMode(modeId);
  return `${mode.categoryWord} '${item.spoken}' 주세요!`;
}

export function correctSpeech(servedCount = 1) {
  if (servedCount > 0 && servedCount % 5 === 0) {
    return '정답입니다! 정말 잘했어요!';
  }
  return '정답입니다!';
}

export function wrongSpeech(modeId, pickedItem, targetItem) {
  const mode = getMode(modeId);
  return `그건 ${withCopula(pickedItem.spoken)}. ${mode.categoryWord} ${targetItem.spoken}, 주세요!`;
}
