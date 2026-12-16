import assert from 'node:assert/strict';
import test from 'node:test';
import { adjacent, connect, mapAt, maps, ready, suggestedRoute } from '../train-kingdom/rail.js';

test('all five train maps can be completed one hint at a time, with every passenger', () => {
  for (const i of maps.keys()) {
    const map = mapAt(i);
    assert.equal(map.cells.length, 45);
    let route = [map.start];
    for (let n = 0; !ready(map,route) && n < 45; n++) {
      const solution = suggestedRoute(map, route);
      assert.ok(ready(map, solution), map.name);
      const next = solution[route.length];
      assert.ok(adjacent(route.at(-1),next));
      route = connect(map,route,next);
    }
    assert.equal(new Set(route).size,route.length);
    assert.ok(ready(map, route));
  }
});

test('tracks cannot walk through a pond or miss passengers, and tapping old track undoes a detour', () => {
  const map = mapAt(0);
  const start = [map.start];
  assert.equal(connect(map,start,map.cells.indexOf('p')),start);
  const path = connect(map,start,22);
  assert.deepEqual(path,[18,19,20,21,22]);
  assert.deepEqual(connect(map,path,19),[18,19]);
  assert.equal(ready(map,[18,26]),false);
  assert.equal(adjacent(17,18),false);
  assert.ok(ready(map,connect(map,path,26)));
  for (const i of maps.keys()) {
    const m = mapAt(i);
    const path = suggestedRoute(m,[m.start]);
    assert.ok(ready(m,suggestedRoute(m,path.slice(0,3))));
  }
});
