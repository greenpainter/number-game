import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ForestGame } from '../dino-forest/game.js';
import { friends, lines } from '../dino-forest/friends.js';
import { approach, clear, distance, nearest, pond, route, spawn, walkable } from '../dino-forest/paths.js';
import { NARRATION_CLIPS } from '../audio/ko/catalog.js';

function advance(game, seconds = 10) {
  for (let i = 0; i < seconds * 40; i++) {
    game.step(.025);
    assert.ok(walkable(game.hero));
    for (const animal of game.animals) assert.ok(walkable(animal), animal.id);
  }
}

test('a tap on the water stops at the edge and a tap beyond it goes around', () => {
  const start = { x: pond.x, z: -3 }, goal = { x: pond.x, z: -13 };
  assert.ok(!clear(start, goal));
  const path = route(start, goal);
  assert.ok(path.length > 1);
  assert.deepEqual(path.at(-1), goal);
  let last = start;
  for (const p of path) {
    assert.ok(walkable(p) && clear(last, p));
    last = p;
  }
  const game = new ForestGame();
  game.walk(pond);
  advance(game);
  assert.ok(distance(game.hero, pond) > pond.h);
  assert.ok(distance(game.hero, nearest(pond)) < .01);
});

test('all four friends are reachable from each other and the edges of the forest', () => {
  const starts = [spawn, ...friends.map(approach), { x: -12.98, z: -10.04 }];
  for (let x = -13; x <= 13; x += 2) {
    for (const z of [10, -14]) starts.push(nearest({ x, z }));
  }
  for (const f of friends) {
    const target = approach(f);
    assert.ok(walkable(f) && clear(f, target));
    assert.ok(distance(target, f) > 3);
    for (const start of starts) {
      const path = route(start, target);
      assert.deepEqual(path.at(-1), target, f.id);
      assert.ok(path.every((p, i) => clear(path[i - 1] ?? start, p)));
    }
  }
});

test('a visit can be interrupted, friendship requires playing, and the crown is awarded once', () => {
  const events = [];
  const game = new ForestGame([], (type, data) => events.push([type, data]));
  game.visit('brachio');
  game.interact('feed');
  game.walk(spawn);
  advance(game);
  assert.equal(game.playing, false);
  assert.equal(game.met.size, 0);
  for (const [i, f] of friends.entries()) {
    game.visit(f.id);
    advance(game);
    assert.equal(game.playing, true);
    assert.equal(game.met.size, i);
    game.interact('trick');
    assert.equal(game.action.kind, f.effect);
    assert.equal(game.action.reward, i === friends.length - 1);
    advance(game, 4);
    assert.equal(game.action, null);
    game.interact('feed');
    assert.equal(game.action.reward, false);
    assert.equal(game.met.size, i + 1);
  }
  assert.equal(events.filter(([event]) => event === 'save').length, 4);
  assert.equal(events.filter(([, data]) => data === lines.crown).length, 1);
  assert.ok(new ForestGame([...game.met]).complete);
  assert.equal(new ForestGame(['trike', 'trike', 'unknown']).met.size, 1);
});

test('the companion follows around obstacles, then returns home when dismissed', () => {
  const game = new ForestGame();
  game.visit('trike');
  advance(game);
  game.interact('walk');
  const follower = game.companion;
  assert.equal(follower.id, 'trike');
  game.walk({ x: -7, z: -12 });
  advance(game);
  assert.ok(distance(follower, game.hero) < 3.6);
  game.release();
  advance(game);
  assert.equal(game.companion, null);
  assert.ok(distance(follower, friends[0]) < .01);
});

test('each dinosaur has a local portrait and all voices have a local recording', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url));
  for (const f of [...friends, {id:'rex'}]) {
    assert.equal(read('dino-forest/' + f.id + '.webp').toString('ascii', 8, 12), 'WEBP');
  }
  for (const text of [...Object.values(lines), ...friends.flatMap(f => [f.greeting, f.invitation])]) {
    assert.ok(read(NARRATION_CLIPS[text]).length > 1000, text);
  }
});
