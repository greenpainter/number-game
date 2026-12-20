import { CUSTOMER_IDS, getGroup, getMode } from './catalog.js';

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

function pickNextCustomer(previousCustomer, random = Math.random) {
  const choices = CUSTOMER_IDS.filter(id => id !== previousCustomer);
  return choices[Math.floor(random() * choices.length)] || CUSTOMER_IDS[0];
}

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
    customerId: pickNextCustomer(null, random),
    customerMood: 'asking', // 'asking' | 'happy' | 'oops'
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
    customerId: pickNextCustomer(state.customerId, random),
    customerMood: 'asking',
    wrongAttempts: 0,
    hintVisible: false,
    lastPickedId: null,
    orderSerial: state.orderSerial + 1,
  };
}
