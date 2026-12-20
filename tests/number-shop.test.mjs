import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MODE_ORDER,
  SHOP_MODES,
  correctSpeech,
  getGroup,
  orderCaption,
  orderSpeech,
  withCopula,
  wrongSpeech,
} from '../number-shop/catalog.js';
import {
  clearOopsMood,
  createShopState,
  nextCustomer,
  openShop,
  pickItem,
  requestHint,
  selectGroup,
  selectMode,
} from '../number-shop/shop-state.js';
import { ShopVoice, selectKoreanVoice } from '../number-shop/voice.js';

test('every mode and shelf group has unique spoken prompts with natural Korean grammar', () => {
  assert.deepEqual(MODE_ORDER, ['number', 'alphabet', 'hangul']);

  for (const modeId of MODE_ORDER) {
    const mode = SHOP_MODES[modeId];
    assert.ok(mode.groups.length >= 2, modeId);
    for (const group of mode.groups) {
      const spokenSet = new Set();
      const idSet = new Set();
      for (const item of group.items) {
        assert.ok(!idSet.has(item.id), `duplicate id ${item.id}`);
        assert.ok(!spokenSet.has(item.spoken), `colliding spoken "${item.spoken}" in ${modeId}/${group.id}`);
        idSet.add(item.id);
        spokenSet.add(item.spoken);
      }
    }
  }

  const num1 = getGroup('number', '1-10').items[0];
  const num2 = getGroup('number', '1-10').items[1];
  const num3 = getGroup('number', '1-10').items[2];
  assert.equal(orderSpeech('number', num1), '숫자 일, 주세요!');
  assert.equal(orderSpeech('number', num1, { greeting: true }), '안녕하세요! 숫자 일, 주세요!');
  assert.equal(orderCaption('number', num1), "숫자 '일' 주세요!");
  assert.equal(withCopula('일'), '일이에요');
  assert.equal(withCopula('이'), '이예요');
  assert.equal(withCopula('삼'), '삼이에요');
  assert.equal(withCopula('기역'), '기역이에요');
  assert.equal(withCopula('가'), '가예요');
  assert.equal(wrongSpeech('number', num3, num1), '그건 삼이에요. 숫자 일, 주세요!');
  assert.equal(wrongSpeech('number', num2, num1), '그건 이예요. 숫자 일, 주세요!');

  const alphaG = getGroup('alphabet', 'a-z').items.find(i => i.label === 'G');
  const alphaZ = getGroup('alphabet', 'a-z').items.find(i => i.label === 'Z');
  assert.notEqual(alphaG.spoken, alphaZ.spoken);
  assert.equal(orderSpeech('alphabet', alphaG), '알파벳 지, 주세요!');
  assert.equal(orderSpeech('alphabet', alphaZ), '알파벳 제트, 주세요!');

  const hanGa = getGroup('hangul', 'ganada').items[0];
  const hanGiyeok = getGroup('hangul', 'consonants').items[0];
  assert.equal(orderSpeech('hangul', hanGa), '한글 가, 주세요!');
  assert.equal(orderSpeech('hangul', hanGiyeok), '한글 기역, 주세요!');

  assert.equal(correctSpeech(1), '정답입니다!');
  assert.equal(correctSpeech(5), '정답입니다! 정말 잘했어요!');
});

test('shop state transitions enforce opening, reveal hints after two misses, and advance without immediate repeats', () => {
  let seed = 0.25;
  const deterministic = () => {
    seed = (seed * 1664525 + 1013904223) % 1;
    return Math.abs(seed);
  };

  let state = createShopState({ modeId: 'number', random: deterministic, opened: false });
  assert.equal(state.opened, false);
  assert.equal(state.modeId, 'number');
  assert.equal(state.groupId, '1-10');

  // Picking before opening is ignored
  const beforeOpen = pickItem(state, state.target.id);
  assert.equal(beforeOpen.outcome, 'ignored');
  assert.equal(beforeOpen.state, state);

  state = openShop(state);
  assert.equal(state.opened, true);

  // Two wrong guesses gently turn on hint
  const wrongItem = state.deck.find(item => item.id !== state.target.id);
  const miss1 = pickItem(state, wrongItem.id);
  assert.equal(miss1.outcome, 'wrong');
  assert.equal(miss1.state.customerMood, 'oops');
  assert.equal(miss1.state.wrongAttempts, 1);
  assert.equal(miss1.state.hintVisible, false);

  const calmed = clearOopsMood(miss1.state);
  assert.equal(calmed.customerMood, 'asking');

  const miss2 = pickItem(calmed, wrongItem.id);
  assert.equal(miss2.outcome, 'wrong');
  assert.equal(miss2.state.wrongAttempts, 2);
  assert.equal(miss2.state.hintVisible, true);

  // Correct pick enters celebrating state and blocks extra taps until nextCustomer
  const hit = pickItem(miss2.state, miss2.state.target.id);
  assert.equal(hit.outcome, 'correct');
  assert.equal(hit.state.phase, 'celebrating');
  assert.equal(hit.state.customerMood, 'happy');
  assert.equal(hit.state.servedCount, 1);
  assert.equal(pickItem(hit.state, hit.state.target.id).outcome, 'ignored');

  // Cycling through the entire 10-item deck visits every item once and never repeats back-to-back on reshuffle
  let cursor = hit.state;
  const seen = new Set([cursor.target.id]);
  for (let i = 1; i < 10; i++) {
    const prevCustomer = cursor.customerId;
    cursor = nextCustomer(cursor, deterministic);
    assert.notEqual(cursor.customerId, prevCustomer);
    seen.add(cursor.target.id);
    cursor = pickItem(cursor, cursor.target.id).state;
  }
  assert.equal(seen.size, 10);
  assert.equal(cursor.roundCleared, 1);

  const lastTargetId = cursor.target.id;
  const newRound = nextCustomer(cursor, deterministic);
  assert.equal(newRound.deckIndex, 0);
  assert.notEqual(newRound.target.id, lastTargetId);
});

test('switching modes and shelf groups keeps score and resets the current order cleanly', () => {
  let state = createShopState({ modeId: 'number', opened: true });
  state = pickItem(state, state.target.id).state;
  assert.equal(state.servedCount, 1);

  const alpha = selectMode(state, 'alphabet');
  assert.equal(alpha.modeId, 'alphabet');
  assert.equal(alpha.groupId, 'a-z');
  assert.equal(alpha.phase, 'asking');
  assert.equal(alpha.servedCount, 1);
  assert.equal(alpha.deck.length, 26);

  const alphaHalf = selectGroup(alpha, 'a-m');
  assert.equal(alphaHalf.groupId, 'a-m');
  assert.equal(alphaHalf.deck.length, 13);

  const hangul = selectMode(alphaHalf, 'hangul');
  assert.equal(hangul.modeId, 'hangul');
  assert.equal(hangul.groupId, 'ganada');
  assert.equal(hangul.deck.length, 14);

  const hinted = requestHint(hangul);
  assert.equal(hinted.hintVisible, true);
});

test('ShopVoice picks the best Korean voice and respects mute and hidden documents', () => {
  const chosen = selectKoreanVoice([
    { name: 'English US', lang: 'en-US', localService: true },
    { name: 'Generic KO', lang: 'ko-KR', localService: false },
    { name: 'Yuna', lang: 'ko-KR', localService: true },
  ]);
  assert.equal(chosen.name, 'Yuna');

  const spoken = [];
  let cancelled = 0;
  const speakingStates = [];
  class FakeUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const host = {
    document: { hidden: false },
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      speaking: false,
      pending: false,
      getVoices: () => [{ name: 'Yuna', lang: 'ko-KR', localService: true }],
      speak(u) {
        this.speaking = true;
        spoken.push(u);
      },
      cancel() {
        this.speaking = false;
        cancelled++;
      },
    },
  };

  const voice = new ShopVoice(host, {
    onSpeakingChange: active => speakingStates.push(active),
  });
  assert.equal(voice.speak('숫자 일, 주세요!', { immediate: true }), true);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].lang, 'ko-KR');
  assert.equal(spoken[0].voice.name, 'Yuna');

  spoken[0].onend();
  assert.equal(voice.speaking, false);

  voice.setMuted(true);
  assert.ok(cancelled >= 1);
  assert.equal(voice.speak('정답입니다!', { immediate: true }), false);
  assert.equal(spoken.length, 1);

  voice.setMuted(false);
  host.document.hidden = true;
  assert.equal(voice.speak('정답입니다!', { immediate: true }), false);
  assert.equal(spoken.length, 1);
});
