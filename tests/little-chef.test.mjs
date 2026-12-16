import assert from 'node:assert/strict';
import test from 'node:test';
import { recipes, order, changeMeal, chop, cook, serve, nextGuest, servedCount, touches } from '../little-chef/recipe.js';

test('slice every ingredient once, cook each dish and serve only when ready', () => {
  let state = order();
  for (const recipe of recipes) {
    assert.equal(recipes[state.id],recipe);
    assert.equal(serve(state),state);
    assert.equal(cook(state),state);
    assert.equal(chop(state,-1),state);
    for (const i of [2,0,1]) {
      state = chop(state,i);
      assert.equal(chop(state,i),state);
    }
    assert.equal(state.step,recipe.action);
    assert.equal(serve(state),state);
    if (recipe.action === 'toppings') {
      state = cook(state,2);
      assert.equal(cook(state,2),state);
      state = cook(cook(state,0),1);
      assert.equal(state.step,'bake');
      state = cook(state);
    } else {
      for (let i=0;i<recipe.goal;i++) state = cook(state);
    }
    assert.equal(state.step,'serve');
    state = serve(state);
    assert.equal(serve(state),state);
    assert.equal(state.step,'happy');
    assert.equal(servedCount(state.served),state.id+1);
    state = nextGuest(state);
  }
  assert.deepEqual(state,order());
});

test('recipe selection keeps earned checks and stops guests repeating until all are served', () => {
  const pancake = changeMeal(order(1,1), 2);
  assert.equal(pancake.served, 1);
  assert.equal(changeMeal(pancake,99),pancake);
  assert.equal(changeMeal(pancake,2),pancake);
  const served = serve({ ...pancake, step: 'serve' });
  assert.equal(served.served,5);
  assert.equal(nextGuest(served).id,1);
});

test('fast slicing detects intermediate ingredients and ignores gestures outside the board', () => {
  for (const x of [205,480,755]) {
    assert.ok(touches({x,y:200},{x:890,y:200},{x:85,y:205},129));
    assert.ok(!touches({x,y:200},{x:10,y:20},{x:900,y:25},129));
    assert.ok(touches({x,y:200},{x,y:190},{x,y:190},129));
  }
});

test('stirring with a circular slide handles partial turns and caps the final step', () => {
  const soup = [0,1,2].reduce(chop,order(1));
  assert.equal(cook(soup,-5),soup);
  const half = cook(soup,4.5);
  assert.equal(half.progress,4.5);
  const complete = cook(half,4.5);
  assert.equal(complete.progress,8);
  assert.equal(complete.step,'serve');
});
