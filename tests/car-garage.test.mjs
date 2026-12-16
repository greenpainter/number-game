import test from 'node:test';
import assert from 'node:assert/strict';
import { arrive, repair, wash, paint, depart, vehicles, colors } from '../car-garage/workshop.js';

test('all three vehicles require two tire replacements, a wash and three paint sections', () => {
  vehicles.forEach((_,model)=>{
    const job=arrive(model);
    assert.equal(job.phase,'tires');
    assert.equal(repair(job,0,1,true),false);
    assert.equal(paint(job,1,0),false);
    assert.equal(wash(job,job.mud[0],job.mud[0]).length,0);
    for (const i of [0,1]) {
      for(let n=2;n>=0;n--) {
        assert.ok(repair(job,i,model));
        assert.equal(job.wheels[i].bolts,n);
      }
      assert.ok(!repair(job,i,999));
      assert.ok(repair(job,i,model,true));
      assert.equal(job.wheels[i].rim,model);
      assert.ok(!repair(job,i,1));
    }
    assert.equal(job.phase,'wash');
    for(const spot of job.mud) {
      assert.ok(wash(job,spot,spot).length);
      assert.equal(wash(job,spot,spot).length,0);
    }
    assert.equal(job.phase,'paint');
    assert.ok(!paint(job,0,colors.length));
    for(const section of [2,0,1]) {
      assert.equal(depart(job),false);
      assert.ok(paint(job,section,model));
    }
    assert.ok(paint(job,1,4));
    assert.deepEqual(job.finish,[model,4,model]);
    assert.ok(depart(job));
    assert.ok(!paint(job,2,5));
    assert.ok(!depart(job));
  });
});

test('a fast swipe clears every intervening splash without double counting',()=>{
  const job=arrive();
  job.phase='wash';
  const a={x:0,y:300}, b={x:1000,y:300};
  assert.deepEqual(wash(job,a,b),[0,2,4,6,8,9]);
  assert.deepEqual(wash(job,b,a),[]);
  assert.equal(job.phase,'wash');
});
