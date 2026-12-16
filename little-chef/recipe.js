export const recipes = [
  { name: '채소 피자', guest: '토끼', foods: ['tomato','mushroom','pepper'], action: 'toppings', button: '토핑 올리기', hint: '재료를 피자 위로 옮겨요', goal: 3 },
  { name: '당근 수프', guest: '고양이', foods: ['carrot','potato','onion'], action: 'stir', button: '휘젓기', hint: '숟가락으로 빙글빙글 저어요', goal: 8 },
  { name: '과일 팬케이크', guest: '판다', foods: ['banana','strawberry','kiwi'], action: 'flip', button: '뒤집기', hint: '팬케이크를 위로 쓱 밀어요', goal: 3 },
];

export function order(id = 0, served = 0) {
  return { id, served, step:'slice', cut:[], topping:[], progress:0 };
}

export function changeMeal(state, id) {
  if (!recipes[id] || id === state.id) return state;
  return order(id,state.served);
}

export function chop(state, n) {
  if (state.step !== 'slice' || !Number.isInteger(n) || n < 0 || n > 2 || state.cut.includes(n)) return state;
  const cut = [...state.cut,n];
  return { ...state, cut, step: cut.length === 3 ? recipes[state.id].action : 'slice' };
}

export function cook(state, n = 1) {
  const recipe = recipes[state.id];
  if (state.step === 'bake') return { ...state, step:'serve' };
  if (state.step !== recipe.action || !Number.isFinite(n)) return state;
  const pizza = state.step === 'toppings';
  if (pizza && (!Number.isInteger(n) || n < 0 || n > 2 || state.topping.includes(n))) return state;
  if (!pizza && n <= 0) return state;
  const topping = pizza ? [...state.topping, n] : state.topping;
  const progress = Math.min(recipe.goal, state.progress + (pizza || state.step === 'flip' ? 1 : n));
  return { ...state, progress, topping, step: progress === recipe.goal ? pizza ? 'bake' : 'serve' : state.step };
}

export function serve(state) {
  return state.step === 'serve' ? { ...state, step:'happy', served: state.served | 1 << state.id } : state;
}

export function nextGuest(state) {
  if (state.step !== 'happy') return state;
  const mask = state.served === 7 ? 0 : state.served;
  for (let i=1; i<=3; i++) {
    const id = (state.id+i)%3;
    if (!(mask & 1 << id)) return order(id,mask);
  }
}

export function servedCount(mask) {
  return recipes.filter((_,i) => mask & 1 << i).length;
}

// For quick swipes, test the whole line rather than just the sampled pointer.
export function touches(point, from, to, radius) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const fraction = ((point.x - from.x)*dx + (point.y - from.y)*dy) / (dx*dx + dy*dy || 1);
  const t = Math.min(1,Math.max(0,fraction));
  return Math.hypot(from.x + dx*t - point.x, from.y + dy*t - point.y) <= radius;
}
