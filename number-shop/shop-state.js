import { COUNTING_GOODS, CUSTOMER_IDS, getGroup, getMode } from './catalog.js';

export function shuffleItems(items, previousId = null, random = Math.random) {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && previousId && deck[0].id === previousId) {
    const swap = 1 + Math.floor(random() * (deck.length - 1));
    [deck[0], deck[swap]] = [deck[swap], deck[0]];
  }
  return deck;
}

function pickNextFrom(list, previousValue, random = Math.random) {
  const choices = list.filter(item => item !== previousValue);
  return choices[Math.floor(random() * choices.length)] || list[0];
}

const GOOD_IDS = COUNTING_GOODS.map(good => good.id);

export function createShopState({
  modeId = 'number',
  groupId,
  random = Math.random,
  opened = false,
} = {}) {
  const mode = getMode(modeId);
  const group = getGroup(mode.id, groupId || mode.defaultGroup);
  const deck = shuffleItems(group.items, null, random);
  return {
    opened,
    modeId: mode.id,
    groupId: group.id,
    phase: 'asking', // 'asking' | 'celebrating'
    deck,
    deckIndex: 0,
    target: deck[0],
    customerId: pickNextFrom(CUSTOMER_IDS, null, random),
    customerMood: 'asking', // 'asking' | 'happy' | 'oops'
    goodId: pickNextFrom(GOOD_IDS, null, random),
    countedSlots: [], // indices of tray treats tapped by the child while counting "하나, 둘, 셋~"
    servedCount: 0,
    roundCleared: 0,
    wrongAttempts: 0,
    hintVisible: false,
    lastPickedId: null,
    orderSerial: 1,
  };
}

export function openShop(state) {
  if (state.opened) return state;
  return {
    ...state,
    opened: true,
  };
}

export function selectMode(state, modeId, random = Math.random) {
  const mode = getMode(modeId);
  if (state.modeId === mode.id) return state;
  const next = createShopState({
    modeId: mode.id,
    groupId: mode.defaultGroup,
    random,
    opened: state.opened,
  });
  return {
    ...next,
    servedCount: state.servedCount,
    orderSerial: state.orderSerial + 1,
  };
}

export function selectGroup(state, groupId, random = Math.random) {
  const group = getGroup(state.modeId, groupId);
  if (state.groupId === group.id) return state;
  const next = createShopState({
    modeId: state.modeId,
    groupId: group.id,
    random,
    opened: state.opened,
  });
  return {
    ...next,
    servedCount: state.servedCount,
    orderSerial: state.orderSerial + 1,
  };
}

export function pickItem(state, itemId) {
  if (!state.opened || state.phase !== 'asking') {
    return { state, outcome: 'ignored', item: null };
  }
  const group = getGroup(state.modeId, state.groupId);
  const item = group.items.find(candidate => candidate.id === itemId);
  if (!item) {
    return { state, outcome: 'ignored', item: null };
  }
  if (item.id === state.target.id) {
    const servedCount = state.servedCount + 1;
    const finishedDeck = state.deckIndex + 1 >= state.deck.length;
    return {
      outcome: 'correct',
      item,
      finishedDeck,
      state: {
        ...state,
        phase: 'celebrating',
        customerMood: 'happy',
        servedCount,
        roundCleared: finishedDeck ? state.roundCleared + 1 : state.roundCleared,
        hintVisible: false,
        lastPickedId: item.id,
      },
    };
  }
  const wrongAttempts = state.wrongAttempts + 1;
  return {
    outcome: 'wrong',
    item,
    finishedDeck: false,
    state: {
      ...state,
      customerMood: 'oops',
      wrongAttempts,
      hintVisible: state.hintVisible || wrongAttempts >= 2,
      lastPickedId: item.id,
    },
  };
}

export function tapCountTreat(state, slotIndex) {
  const mode = getMode(state.modeId);
  if (!state.opened || state.phase !== 'asking' || mode.kind !== 'count') {
    return { state, action: 'ignored', count: state.countedSlots.length };
  }
  const totalTreats = state.target?.count || 0;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= totalTreats) {
    return { state, action: 'ignored', count: state.countedSlots.length };
  }
  const existingPos = state.countedSlots.indexOf(slotIndex);
  if (existingPos !== -1) {
    // Re-tapping an already counted treat re-announces its count number
    return {
      state,
      action: 'recount',
      count: existingPos + 1,
    };
  }
  const countedSlots = [...state.countedSlots, slotIndex];
  return {
    action: 'counted',
    count: countedSlots.length,
    state: {
      ...state,
      countedSlots,
      customerMood: 'asking',
    },
  };
}

export function resetCountedTreats(state) {
  if (!state.countedSlots.length || state.phase !== 'asking') return state;
  return {
    ...state,
    countedSlots: [],
  };
}

export function clearOopsMood(state) {
  if (state.phase !== 'asking' || state.customerMood !== 'oops') return state;
  return {
    ...state,
    customerMood: 'asking',
  };
}

export function requestHint(state) {
  if (!state.opened || state.phase !== 'asking') return state;
  if (state.hintVisible) return state;
  return {
    ...state,
    hintVisible: true,
  };
}

export function nextCustomer(state, random = Math.random) {
  const group = getGroup(state.modeId, state.groupId);
  let nextDeck = state.deck;
  let nextIndex = state.deckIndex + 1;
  if (nextIndex >= nextDeck.length) {
    nextDeck = shuffleItems(group.items, state.target?.id || null, random);
    nextIndex = 0;
  }
  return {
    ...state,
    phase: 'asking',
    deck: nextDeck,
    deckIndex: nextIndex,
    target: nextDeck[nextIndex],
    customerId: pickNextFrom(CUSTOMER_IDS, state.customerId, random),
    customerMood: 'asking',
    goodId: pickNextFrom(GOOD_IDS, state.goodId, random),
    countedSlots: [],
    wrongAttempts: 0,
    hintVisible: false,
    lastPickedId: null,
    orderSerial: state.orderSerial + 1,
  };
}
