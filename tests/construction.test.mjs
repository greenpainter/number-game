import assert from 'node:assert/strict';
import test from 'node:test';
import { newSite, projects, advance, destination, reach, boom, stick, nearTarget } from '../construction/site.js';

test('fill before driving, unload before lifting, assemble each building and cycle', () => {
  let s = newSite();
  for (const p of projects) {
    assert.equal(projects[s.index].name, p.name);
    for (let i=0;i<3;i++) {
      assert.equal(s.phase, 'dig');
      assert.equal(s.load, i);
      const load = advance(s);
      assert.equal(load.phase, 'load');
      assert.equal(load.load, i);
      s = advance(load);
    }
    assert.equal(s.phase, 'drive');
    s = advance(s);
    assert.equal(s.phase, 'dump');
    s = advance(s);
    assert.equal(s.load, 0);
    for (let i=0;i<p.floors;i++) {
      assert.equal(s.phase, 'build');
      assert.equal(s.floors, i);
      assert.equal(nearTarget(s, destination(s)), true);
      assert.equal(nearTarget(s, {x:200,y:210}), false);
      s = advance(s);
    }
    assert.equal(s.phase, 'done');
    s = advance(s);
  }
  assert.deepEqual(s,newSite());
});

test('excavator reaches both targets with rigid boom and stick and no joint singularities', () => {
  for (let s=newSite();s.phase!=='drive';s=advance(s)) {
    const target = destination(s);
    const {elbow,tip} = reach(target);
    assert.ok(Math.hypot(tip.x-target.x, tip.y-target.y)<1e-5);
    assert.ok(Math.abs(Math.hypot(elbow.x-315,elbow.y-396) - boom)<1e-5);
    assert.ok(Math.abs(Math.hypot(elbow.x-tip.x,elbow.y-tip.y) - stick)<1e-5);
    assert.ok(elbow.y < tip.y);
  }
  for (const x of [315,435,870,2000]) {
    const { a,b }=reach({x,y:396});
    assert.ok(Number.isFinite(a) && Number.isFinite(b));
  }
});
