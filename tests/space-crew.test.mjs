import assert from 'node:assert/strict';
import test from 'node:test';
import {Voyage, approach} from '../space-crew/mission.js';

test('launch requires all four unique parts and cannot restart during the countdown', () => {
  const game = new Voyage();
  for (const n of [3,1,2,0]) {
    assert.equal(game.launch(),false);
    assert.equal(game.fit(n),true);
    assert.equal(game.fit(n),false);
  }
  assert.equal(game.launch(),true);
  assert.equal(game.launch(),false);
  assert.equal(game.land(0),false);
});

test('each planet keeps partial progress and only three different pickups complete it', () => {
  const game = new Voyage();
  for (const n of [0,1,2,3]) game.fit(n);
  game.launch();
  game.orbit();
  for (const n of [2,1,0]) {
    assert.ok(game.land(n));
    assert.ok(game.collect(0));
    assert.ok(game.orbit());
    assert.ok(game.land(n));
    assert.equal(game.collect(0),false);
    assert.equal(game.collect(3),false);
    assert.ok(game.collect(1));
    assert.ok(game.collect(2));
    game.orbit();
    assert.equal(game.complete,3-n);
  }
});

test('rocket never overshoots and can turn during flight', () => {
  const p = approach({x:0,y:0},{x:30,y:40},25);
  assert.deepEqual(p,{x:15,y:20});
  assert.deepEqual(approach(p,{x:0,y:0},30),{x:0,y:0});
});
