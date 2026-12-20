import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MODE_ORDER,
  SHOP_MODES,
  correctSpeech,
  getGroup,
  nativeCountWord,
  orderCaption,
  orderSpeech,
  withCopula,
  withSubjectParticle,
  wrongSpeech,
} from '../number-shop/catalog.js';
import {
  clearOopsMood,
  createShopState,
  nextCustomer,
  openShop,
  pickItem,
  requestHint,
  resetCountedTreats,
  selectGroup,
  selectMode,
  tapCountTreat,
} from '../number-shop/shop-state.js';
import { ShopVoice, selectKoreanVoice } from '../number-shop/voice.js';

test('every mode and shelf group has unique spoken prompts, zero (공), and natural Korean grammar', () => {
  assert.deepEqual(MODE_ORDER, ['number', 'counting', 'alphabet', 'hangul']);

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

  const group0to10 = getGroup('number', '0-10');
  assert.equal(group0to10.items.length, 11);
  const num0 = group0to10.items[0];
  const num1 = group0to10.items[1];
  const num2 = group0to10.items[2];
  const num3 = group0to10.items[3];
  assert.equal(num0.label, '0');
  assert.equal(num0.spoken, '공');
  assert.equal(orderSpeech('number', num0), '숫자 공, 주세요!');
  assert.equal(orderCaption('number', num0), "숫자 '공' 주세요!");
  assert.equal(orderSpeech('number', num1), '숫자 일, 주세요!');
  assert.equal(orderSpeech('number', num1, { greeting: true }), '안녕하세요! 숫자 일, 주세요!');
  assert.equal(orderCaption('number', num1), "숫자 '일' 주세요!");
  assert.equal(withCopula('공'), '공이에요');
  assert.equal(withCopula('일'), '일이에요');
  assert.equal(withCopula('이'), '이예요');
  assert.equal(withCopula('삼'), '삼이에요');
  assert.equal(withCopula('기역'), '기역이에요');
  assert.equal(withCopula('가'), '가예요');
  assert.equal(withSubjectParticle('사과'), '사과가');
  assert.equal(withSubjectParticle('귤'), '귤이');
  assert.equal(wrongSpeech('number', num3, num1), '그건 삼이에요. 숫자 일, 주세요!');
  assert.equal(wrongSpeech('number', num2, num1), '그건 이예요. 숫자 일, 주세요!');

  const count3 = getGroup('counting', '1-10').items[2];
  const count2 = getGroup('counting', '1-10').items[1];
  assert.equal(nativeCountWord(1), '하나');
  assert.equal(nativeCountWord(2), '둘');
  assert.equal(nativeCountWord(3), '셋');
  assert.equal(nativeCountWord(10), '열');
  assert.equal(
    orderSpeech('counting', count3, { goodId: 'apple' }),
    '사과가 몇 개일까요? 하나, 둘, 셋 세어 보세요!',
  );
  assert.equal(
    orderSpeech('counting', count3, { goodId: 'orange', greeting: true }),
    '안녕하세요! 귤이 몇 개일까요? 하나, 둘, 셋 세어 보세요!',
  );
  assert.equal(orderCaption('counting', count3, { goodId: 'apple' }), '사과가 몇 개일까요?');
  assert.equal(
    wrongSpeech('counting', count2, count3, { goodId: 'apple' }),
    '그건 두 개예요. 사과가 몇 개일까요? 하나씩 눌러 세어 보세요!',
  );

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
  assert.equal(state.groupId, '0-10');
  assert.equal(state.deck.length, 11);

  const beforeOpen = pickItem(state, state.target.id);
  assert.equal(beforeOpen.outcome, 'ignored');
  assert.equal(beforeOpen.state, state);

  state = openShop(state);
  assert.equal(state.opened, true);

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

  const hit = pickItem(miss2.state, miss2.state.target.id);
  assert.equal(hit.outcome, 'correct');
  assert.equal(hit.state.phase, 'celebrating');
  assert.equal(hit.state.customerMood, 'happy');
  assert.equal(hit.state.servedCount, 1);
  assert.equal(pickItem(hit.state, hit.state.target.id).outcome, 'ignored');

  let cursor = hit.state;
  const seen = new Set([cursor.target.id]);
  for (let i = 1; i < 11; i++) {
    const prevCustomer = cursor.customerId;
    cursor = nextCustomer(cursor, deterministic);
    assert.notEqual(cursor.customerId, prevCustomer);
    seen.add(cursor.target.id);
    cursor = pickItem(cursor, cursor.target.id).state;
  }
  assert.equal(seen.size, 11);
  assert.equal(cursor.roundCleared, 1);

  const lastTargetId = cursor.target.id;
  const newRound = nextCustomer(cursor, deterministic);
  assert.equal(newRound.deckIndex, 0);
  assert.notEqual(newRound.target.id, lastTargetId);
});

test('counting mode lets children tap treats to count 하나·둘·셋 and match the number tile', () => {
  let state = createShopState({ modeId: 'counting', groupId: '1-5', opened: true });
  assert.equal(state.modeId, 'counting');
  assert.equal(state.groupId, '1-5');
  assert.equal(state.deck.length, 5);

  // Force a multi-treat target to test sequential counting
  const multiIdx = state.deck.findIndex(item => item.count >= 3);
  state = { ...state, deckIndex: multiIdx, target: state.deck[multiIdx] };

  const t1 = tapCountTreat(state, 0);
  assert.equal(t1.action, 'counted');
  assert.equal(t1.count, 1);

  const t2 = tapCountTreat(t1.state, 2);
  assert.equal(t2.action, 'counted');
  assert.equal(t2.count, 2);

  // Re-tapping an already counted treat re-announces its ordinal position
  const recount = tapCountTreat(t2.state, 0);
  assert.equal(recount.action, 'recount');
  assert.equal(recount.count, 1);

  // Out-of-bounds slot is ignored
  const invalid = tapCountTreat(t2.state, 99);
  assert.equal(invalid.action, 'ignored');

  const cleared = resetCountedTreats(t2.state);
  assert.deepEqual(cleared.countedSlots, []);

  // Matching the target number tile celebrates and rotates goodId on nextCustomer
  const hit = pickItem(cleared, state.target.id);
  assert.equal(hit.outcome, 'correct');
  assert.equal(hit.state.phase, 'celebrating');

  const prevGood = hit.state.goodId;
  const next = nextCustomer(hit.state);
  assert.notEqual(next.goodId, prevGood);
  assert.deepEqual(next.countedSlots, []);
});

test('switching modes and shelf groups keeps score and resets the current order cleanly', () => {
  let state = createShopState({ modeId: 'number', opened: true });
  state = pickItem(state, state.target.id).state;
  assert.equal(state.servedCount, 1);

  const counting = selectMode(state, 'counting');
  assert.equal(counting.modeId, 'counting');
  assert.equal(counting.groupId, '1-10');
  assert.equal(counting.servedCount, 1);

  const alpha = selectMode(counting, 'alphabet');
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
  assert.equal(voice.speak('숫자 공, 주세요!', { immediate: true }), true);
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
