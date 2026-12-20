import { stage, hint, score, onReset, onMute, isPrimaryPress } from '../playroom/shell.js';
import {
  CUSTOMER_NAMES,
  MODE_ORDER,
  SHOP_MODES,
  correctSpeech,
  getCountingGood,
  getGroup,
  getMode,
  nativeCountWord,
  orderCaption,
  orderSpeech,
  withSubjectParticle,
  wrongSpeech,
} from './catalog.js';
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
} from './shop-state.js';
import { ShopSound, ShopVoice } from './voice.js';
import { FireworksCanvas } from './fireworks.js';
import {
  SHOP_REGISTER_SVG,
  SHOP_WINDOW_SVG,
  SPEAKER_WAVE_SVG,
  renderCustomerSvg,
  renderTreatSvg,
} from './shop-art.js';

function initialModeFromUrl() {
  try {
    const mode = new URLSearchParams(window.location.search).get('mode');
    if (mode && SHOP_MODES[mode]) return mode;
  } catch {
    // Ignore malformed query strings.
  }
  return 'number';
}

stage.innerHTML = `
  <section class="shop-scene" aria-label="상점 손님">
    <div class="shop-awning" aria-hidden="true"></div>
    <div class="shop-toolbar">
      <div class="mode-tabs" role="group" aria-label="상점 종류"></div>
      <div class="group-tabs" role="group" aria-label="가판 묶음"></div>
    </div>
    <div class="customer-stage">
      ${SHOP_WINDOW_SVG}
      <div class="customer-area">
        <button class="customer-button" type="button" aria-label="손님 주문 다시 듣기"></button>
        <div class="speech-area">
          <button class="speech-bubble" type="button" aria-label="주문 음성 다시 듣기"></button>
          <button class="hint-btn" type="button" aria-label="힌트 보기" aria-pressed="false" title="힌트 보기">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2Z"/>
            </svg>
            <span>힌트</span>
          </button>
        </div>
      </div>
      ${SHOP_REGISTER_SVG}
    </div>
  </section>
  <div class="counter-ledge" aria-hidden="true"></div>
  <section class="stall-area" aria-label="상점 가판대">
    <div class="counting-tray" hidden aria-label="개수 세기 쟁반">
      <div class="tray-head">
        <span class="tray-prompt"></span>
        <button class="tray-reset" type="button" hidden>다시 세기</button>
      </div>
      <div class="tray-items" role="group" aria-label="물건 눌러서 세기"></div>
    </div>
    <div class="stall-frame">
      <div class="stall-grid" role="group" aria-label="가판 물건 고르기"></div>
    </div>
  </section>
  <canvas class="fireworks-canvas" aria-hidden="true"></canvas>
  <div class="celebrate-banner" role="status" aria-live="polite">
    <strong>정답입니다!</strong>
    <span></span>
  </div>
  <div class="shop-welcome">
    <div class="welcome-card">
      <div class="welcome-mascot" aria-hidden="true">${renderCustomerSvg('rabbit', 'happy', '1')}</div>
      <span class="welcome-sign">OPEN · 꼬마 상점</span>
      <h2>어서 오세요!</h2>
      <p>손님 목소리를 듣고 가판에서 찾아 눌러 주세요.<br>맞추면 예쁜 폭죽이 팡팡 터져요!</p>
      <div class="welcome-modes" role="group" aria-label="처음 상점 고르기"></div>
      <button class="open-shop-btn" type="button">가게 문 열기!</button>
    </div>
  </div>
`;

const $ = selector => stage.querySelector(selector);
const modeTabsEl = $('.mode-tabs');
const groupTabsEl = $('.group-tabs');
const customerBtn = $('.customer-button');
const speechBubble = $('.speech-bubble');
const hintBtn = $('.hint-btn');
const countingTrayEl = $('.counting-tray');
const trayPromptEl = $('.tray-prompt');
const trayResetBtn = $('.tray-reset');
const trayItemsEl = $('.tray-items');
const stallGrid = $('.stall-grid');
const fireworksEl = $('.fireworks-canvas');
const bannerEl = $('.celebrate-banner');
const bannerSubEl = $('.celebrate-banner span');
const welcomeEl = $('.shop-welcome');
const welcomeModesEl = $('.welcome-modes');
const openShopBtn = $('.open-shop-btn');

const fireworks = new FireworksCanvas(fireworksEl, window);
const soundFx = new ShopSound(window);

let isMuted = false;
let state = createShopState({ modeId: initialModeFromUrl(), opened: false });
let nextCustomerTimer = 0;
let oopsTimer = 0;
let wrongTileTimer = 0;
let lastRenderedOrderSerial = 0;
let lastRenderedGroupKey = '';
let lastRenderedTrayKey = '';
let canSkipCelebration = false;
let skipTimer = 0;

const voice = new ShopVoice(window, {
  onSpeakingChange(speaking) {
    customerBtn.classList.toggle('speaking', speaking && state.phase === 'asking');
    speechBubble.classList.toggle('speaking', speaking && state.phase === 'asking');
  },
});

function clearTimers() {
  clearTimeout(nextCustomerTimer);
  clearTimeout(oopsTimer);
  clearTimeout(wrongTileTimer);
  clearTimeout(skipTimer);
  nextCustomerTimer = 0;
  oopsTimer = 0;
  wrongTileTimer = 0;
  skipTimer = 0;
  canSkipCelebration = false;
}

function updateTheme() {
  const mode = getMode(state.modeId);
  stage.dataset.mode = mode.id;
  document.body.style.setProperty('--play-accent', mode.accent);
}

function renderModeTabs() {
  modeTabsEl.innerHTML = MODE_ORDER.map(id => {
    const mode = SHOP_MODES[id];
    const active = id === state.modeId;
    return `<button class="mode-tab" type="button" data-mode="${id}" aria-pressed="${active}">
      <small>${mode.badge}</small>
      <span>${mode.label}</span>
    </button>`;
  }).join('');
}

function renderGroupTabs() {
  const mode = getMode(state.modeId);
  groupTabsEl.innerHTML = mode.groups.map(group => {
    const active = group.id === state.groupId;
    return `<button class="group-tab" type="button" data-group="${group.id}" aria-pressed="${active}">${group.label}</button>`;
  }).join('');
}

function renderWelcomeModes() {
  welcomeModesEl.innerHTML = MODE_ORDER.map(id => {
    const mode = SHOP_MODES[id];
    const active = id === state.modeId;
    return `<button class="welcome-mode-btn" type="button" data-mode="${id}" aria-pressed="${active}">
      <b>${mode.badge}</b>
      <span>${mode.shopName}</span>
    </button>`;
  }).join('');
}

function renderCountingTray(bouncedSlot = -1) {
  const mode = getMode(state.modeId);
  const isCounting = mode.kind === 'count';
  countingTrayEl.hidden = !isCounting;
  if (!isCounting) {
    lastRenderedTrayKey = '';
    return;
  }

  const good = getCountingGood(state.goodId);
  const total = state.target.count;
  const trayKey = `${state.orderSerial}:${state.goodId}:${total}`;
  if (lastRenderedTrayKey !== trayKey) {
    lastRenderedTrayKey = trayKey;
    trayItemsEl.dataset.total = String(total);
    trayItemsEl.innerHTML = Array.from({ length: total }, (_, idx) => `
      <button class="treat-btn" type="button" data-slot="${idx}" aria-label="${good.name} ${idx + 1}">
        ${renderTreatSvg(good.id)}
      </button>
    `).join('');
  }

  const countedCount = state.countedSlots.length;
  trayResetBtn.hidden = countedCount === 0 || state.phase !== 'asking';

  if (state.phase === 'celebrating') {
    trayPromptEl.textContent = `${good.name} ${state.target.phrase}(${total}) 맞췄어요!`;
  } else if (countedCount > 0) {
    const spokenTrail = state.countedSlots
      .map((_, i) => nativeCountWord(i + 1))
      .join(', ');
    trayPromptEl.textContent = `${spokenTrail}! (${countedCount}개)`;
  } else {
    trayPromptEl.textContent = `${good.name}를 하나씩 눌러 세어 보고 아래 숫자를 골라요!`;
  }

  for (const btn of trayItemsEl.querySelectorAll('.treat-btn')) {
    const slot = Number(btn.dataset.slot);
    const countedIndex = state.countedSlots.indexOf(slot);
    const isCounted = countedIndex !== -1;
    const showHintNum = !isCounted && (state.hintVisible || state.phase === 'celebrating');
    btn.classList.toggle('is-counted', isCounted || state.phase === 'celebrating');
    btn.classList.toggle('is-hint-only', showHintNum);

    let badge = btn.querySelector('.treat-badge');
    if (isCounted || showHintNum) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'treat-badge';
        btn.append(badge);
      }
      badge.textContent = String(isCounted ? countedIndex + 1 : slot + 1);
    } else if (badge) {
      badge.remove();
    }

    if (slot === bouncedSlot) {
      btn.classList.remove('pop-bounce');
      void btn.offsetWidth;
      btn.classList.add('pop-bounce');
    }
  }
}

function renderStall() {
  const group = getGroup(state.modeId, state.groupId);
  const groupKey = `${state.modeId}:${state.groupId}`;
  if (lastRenderedGroupKey !== groupKey) {
    lastRenderedGroupKey = groupKey;
    stallGrid.dataset.count = String(group.items.length);
    stallGrid.innerHTML = group.items.map(item => `
      <button class="stall-item" type="button" data-item-id="${item.id}" data-color="${item.colorIndex}" aria-label="${item.spoken}">
        <span class="item-label">${item.label}</span>
        ${item.sub ? `<span class="item-sub" aria-hidden="true">${item.sub}</span>` : ''}
      </button>
    `).join('');
  }

  for (const tile of stallGrid.querySelectorAll('.stall-item')) {
    const id = tile.dataset.itemId;
    const isTarget = state.target && id === state.target.id;
    tile.classList.toggle('hint-glow', state.phase === 'asking' && state.hintVisible && isTarget);
    tile.classList.toggle('is-correct', state.phase === 'celebrating' && isTarget);
    if (state.phase !== 'asking') {
      tile.classList.remove('is-wrong');
    }
  }
}

function renderCustomerAndBubble() {
  const mode = getMode(state.modeId);
  const customerName = CUSTOMER_NAMES[state.customerId] || '친구';
  const showGift = state.phase === 'celebrating' ? state.target.label : '';
  customerBtn.innerHTML = renderCustomerSvg(state.customerId, state.customerMood, showGift);
  customerBtn.classList.toggle('happy', state.customerMood === 'happy');
  customerBtn.classList.toggle('oops', state.customerMood === 'oops');
  customerBtn.setAttribute('aria-label', `${customerName} 손님 주문 다시 듣기`);

  if (lastRenderedOrderSerial !== state.orderSerial) {
    lastRenderedOrderSerial = state.orderSerial;
    customerBtn.classList.remove('entering');
    void customerBtn.offsetWidth;
    customerBtn.classList.add('entering');
  }

  speechBubble.classList.toggle('celebrating', state.phase === 'celebrating');
  hintBtn.setAttribute('aria-pressed', String(state.hintVisible));
  hintBtn.disabled = !state.opened || state.phase !== 'asking';

  if (state.phase === 'celebrating') {
    speechBubble.innerHTML = `
      <span class="bubble-icon" aria-hidden="true">★</span>
      <span class="bubble-copy">
        <span class="bubble-main"><span class="bubble-badge">${state.target.label}</span>정답입니다!</span>
        <span class="bubble-sub">고마워요!</span>
      </span>`;
    return;
  }

  const revealText = mode.kind === 'count' || isMuted || !voice.supported || state.hintVisible;
  const mainLine = revealText
    ? orderCaption(state.modeId, state.target, { goodId: state.goodId })
    : '다시 듣기';
  const subLine = isMuted
    ? '스피커를 켜면 들려요'
    : mode.kind === 'count'
      ? '하나, 둘, 셋 세어 봐요!'
      : '손님 목소리를 들어봐요';

  speechBubble.innerHTML = `
    <span class="bubble-icon">${SPEAKER_WAVE_SVG}</span>
    <span class="bubble-copy">
      <span class="bubble-main">${mainLine}</span>
      <span class="bubble-sub">${subLine}</span>
    </span>`;
}

function updateHeaderStatus() {
  const mode = getMode(state.modeId);
  const good = getCountingGood(state.goodId);
  score(`★ ${state.servedCount}`);
  if (!state.opened) {
    hint('가게 문을 열고 손님의 주문을 들어 보세요.');
  } else if (isMuted) {
    hint('소리가 꺼져 있어요. 오른쪽 위 스피커를 눌러 켜 주세요.');
  } else if (state.phase === 'celebrating') {
    if (mode.kind === 'count') {
      hint(`정답입니다! ${good.name} ${state.target.phrase}(${state.target.count}) 맞췄어요!`);
    } else {
      hint(`정답입니다! ${mode.categoryWord} '${state.target.spoken}' 선물을 드렸어요!`);
    }
  } else if (mode.kind === 'count') {
    hint(`${mode.shopName} · ${withSubjectParticle(good.name)} 몇 개인지 세어 보고 숫자를 눌러 줘요.`);
  } else {
    hint(`${mode.shopName} · 손님 목소리를 듣고 가판에서 눌러 줘요.`);
  }
}

function render(bouncedSlot = -1) {
  updateTheme();
  welcomeEl.hidden = state.opened;
  if (!state.opened) renderWelcomeModes();
  renderModeTabs();
  renderGroupTabs();
  renderCustomerAndBubble();
  renderCountingTray(bouncedSlot);
  renderStall();
  updateHeaderStatus();
}

function speakCurrentOrder({ greeting = false, immediate = false } = {}) {
  if (!state.opened || state.phase !== 'asking') return;
  const line = orderSpeech(state.modeId, state.target, {
    greeting,
    goodId: state.goodId,
  });
  voice.speak(line, { rate: 0.92, pitch: 1.12, immediate });
}

function animateFlyingItem(sourceButton, label) {
  if (!sourceButton || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const from = sourceButton.getBoundingClientRect();
  const to = customerBtn.getBoundingClientRect();
  if (!from.width || !to.width) return;

  const flyer = document.createElement('div');
  flyer.className = 'flying-tile';
  flyer.textContent = label;
  const size = Math.min(96, Math.max(64, from.width * 0.85));
  flyer.style.width = `${size}px`;
  flyer.style.height = `${size}px`;
  flyer.style.left = `${from.left + (from.width - size) / 2}px`;
  flyer.style.top = `${from.top + (from.height - size) / 2}px`;
  document.body.append(flyer);

  const dx = to.left + to.width * 0.55 - (from.left + from.width / 2);
  const dy = to.top + to.height * 0.55 - (from.top + from.height / 2);

  const anim = flyer.animate(
    [
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.55 - 48}px) scale(1.18) rotate(-8deg)`, opacity: 1, offset: 0.52 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.55) rotate(10deg)`, opacity: 0 },
    ],
    { duration: 420, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)', fill: 'forwards' },
  );
  anim.onfinish = () => flyer.remove();
}

function showBanner(subText) {
  bannerSubEl.textContent = subText;
  bannerEl.classList.remove('show');
  void bannerEl.offsetWidth;
  bannerEl.classList.add('show');
}

function advanceToNextCustomer({ immediate = false } = {}) {
  clearTimers();
  bannerEl.classList.remove('show');
  state = nextCustomer(state);
  render();
  soundFx.playDoorbell();
  speakCurrentOrder({ immediate });
}

function handleOpenShop(chosenModeId) {
  soundFx.unlock();
  if (chosenModeId && chosenModeId !== state.modeId) {
    state = createShopState({ modeId: chosenModeId, opened: true });
  } else {
    state = openShop(state);
  }
  render();
  soundFx.playDoorbell();
  // Speak synchronously inside the click handler to unlock iPad WebKit SpeechSynthesis.
  speakCurrentOrder({ greeting: true, immediate: true });
}

function handleTapTreat(slotIndex) {
  soundFx.unlock();
  if (!state.opened || state.phase !== 'asking') return;
  const result = tapCountTreat(state, slotIndex);
  if (result.action === 'ignored') return;
  state = result.state;
  render(slotIndex);
  soundFx.playCountNote(result.count);
  voice.speak(`${nativeCountWord(result.count)}!`, {
    rate: 0.96,
    pitch: 1.15,
    immediate: true,
  });
}

function handlePickItem(itemId, sourceButton) {
  soundFx.unlock();
  if (!state.opened) {
    handleOpenShop();
    return;
  }
  if (state.phase === 'celebrating') {
    if (canSkipCelebration) advanceToNextCustomer({ immediate: true });
    return;
  }

  const result = pickItem(state, itemId);
  if (result.outcome === 'ignored') return;

  if (result.outcome === 'correct') {
    clearTimers();
    state = result.state;
    const grand = state.servedCount % 5 === 0 || result.finishedDeck;
    render();

    animateFlyingItem(sourceButton, result.item.label);

    const stageRect = stage.getBoundingClientRect();
    const custRect = customerBtn.getBoundingClientRect();
    const originX = custRect.width
      ? custRect.left + custRect.width * 0.5 - stageRect.left
      : stageRect.width * 0.5;
    const originY = custRect.height
      ? custRect.top + custRect.height * 0.35 - stageRect.top
      : stageRect.height * 0.28;

    fireworks.celebrate({ originX, originY, grand });
    soundFx.playFireworks(grand);
    const mode = getMode(state.modeId);
    if (mode.kind === 'count') {
      const good = getCountingGood(state.goodId);
      showBanner(`${good.name} ${result.item.phrase}(${result.item.count}) 성공!`);
    } else {
      showBanner(`${mode.categoryWord} '${result.item.spoken}' 성공!`);
    }
    voice.speak(correctSpeech(state.servedCount), {
      rate: 0.98,
      pitch: 1.2,
      immediate: true,
    });

    skipTimer = setTimeout(() => {
      canSkipCelebration = true;
    }, 950);

    nextCustomerTimer = setTimeout(() => {
      advanceToNextCustomer();
    }, grand ? 2650 : 2150);
    return;
  }

  // Wrong answer: gentle wiggle, soft boop, encouraging voice guidance
  clearTimeout(oopsTimer);
  clearTimeout(wrongTileTimer);
  state = result.state;
  render();
  soundFx.playOops();

  if (sourceButton) {
    sourceButton.classList.remove('is-wrong');
    void sourceButton.offsetWidth;
    sourceButton.classList.add('is-wrong');
    wrongTileTimer = setTimeout(() => sourceButton.classList.remove('is-wrong'), 420);
  }

  voice.speak(wrongSpeech(state.modeId, result.item, state.target, { goodId: state.goodId }), {
    rate: 0.94,
    pitch: 1.08,
    immediate: true,
  });

  oopsTimer = setTimeout(() => {
    state = clearOopsMood(state);
    renderCustomerAndBubble();
  }, 1100);
}

// Event bindings
openShopBtn.addEventListener('click', () => handleOpenShop(state.modeId));

welcomeModesEl.addEventListener('click', event => {
  const button = event.target.closest('.welcome-mode-btn');
  if (!button) return;
  soundFx.playTap();
  state = createShopState({ modeId: button.dataset.mode, opened: false });
  render();
});

modeTabsEl.addEventListener('click', event => {
  const button = event.target.closest('.mode-tab');
  if (!button) return;
  const modeId = button.dataset.mode;
  soundFx.unlock();
  if (modeId === state.modeId) {
    if (state.opened && state.phase === 'asking') speakCurrentOrder({ immediate: true });
    return;
  }
  clearTimers();
  fireworks.clear();
  bannerEl.classList.remove('show');
  voice.stop();
  state = selectMode(state, modeId);
  render();
  soundFx.playDoorbell();
  if (state.opened) speakCurrentOrder({ immediate: true });
});

groupTabsEl.addEventListener('click', event => {
  const button = event.target.closest('.group-tab');
  if (!button) return;
  const groupId = button.dataset.group;
  soundFx.unlock();
  if (groupId === state.groupId) {
    if (state.opened && state.phase === 'asking') speakCurrentOrder({ immediate: true });
    return;
  }
  clearTimers();
  fireworks.clear();
  bannerEl.classList.remove('show');
  voice.stop();
  state = selectGroup(state, groupId);
  render();
  soundFx.playTap();
  if (state.opened) speakCurrentOrder({ immediate: true });
});

function replayOrAdvance() {
  soundFx.unlock();
  if (!state.opened) {
    handleOpenShop();
    return;
  }
  if (state.phase === 'celebrating') {
    if (canSkipCelebration) advanceToNextCustomer({ immediate: true });
    return;
  }
  soundFx.playTap();
  speakCurrentOrder({ immediate: true });
}

customerBtn.addEventListener('click', replayOrAdvance);
speechBubble.addEventListener('click', replayOrAdvance);

hintBtn.addEventListener('click', () => {
  soundFx.unlock();
  if (!state.opened || state.phase !== 'asking') return;
  state = requestHint(state);
  render();
  soundFx.playTap();
  speakCurrentOrder({ immediate: true });
});

trayItemsEl.addEventListener('pointerdown', event => {
  if (!isPrimaryPress(event)) return;
  const treat = event.target.closest('.treat-btn');
  if (!treat) return;
  event.preventDefault();
  handleTapTreat(Number(treat.dataset.slot));
});

trayItemsEl.addEventListener('click', event => {
  if (event.detail !== 0) return;
  const treat = event.target.closest('.treat-btn');
  if (!treat) return;
  handleTapTreat(Number(treat.dataset.slot));
});

trayResetBtn.addEventListener('click', () => {
  soundFx.playUnpick();
  state = resetCountedTreats(state);
  render();
});

stallGrid.addEventListener('pointerdown', event => {
  if (!isPrimaryPress(event)) return;
  const tile = event.target.closest('.stall-item');
  if (!tile) return;
  event.preventDefault();
  handlePickItem(tile.dataset.itemId, tile);
});

stallGrid.addEventListener('click', event => {
  if (event.detail !== 0) return;
  const tile = event.target.closest('.stall-item');
  if (!tile) return;
  handlePickItem(tile.dataset.itemId, tile);
});

onMute(muted => {
  isMuted = muted;
  voice.setMuted(muted);
  soundFx.setMuted(muted);
  renderCustomerAndBubble();
  updateHeaderStatus();
});

onReset(() => {
  clearTimers();
  fireworks.clear();
  bannerEl.classList.remove('show');
  voice.stop();
  const wasOpened = state.opened;
  state = createShopState({
    modeId: state.modeId,
    groupId: state.groupId,
    opened: wasOpened,
  });
  render();
  if (wasOpened) {
    soundFx.playDoorbell();
    speakCurrentOrder({ immediate: true });
  }
});

window.addEventListener('pagehide', () => {
  clearTimers();
  voice.stop();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) voice.stop();
});

render();
