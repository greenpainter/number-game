import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NARRATION_CLIPS } from '../audio/ko/catalog.js';
import { friends, shells, seas, prompts, LAP, SPAN, nearest, readLog, seaAt } from '../submarine/reef.js';
import { Pilot, chooseFriend, viewport } from '../submarine/voyage.js';

function waitForArrival(p, width) {
  for(let i=0;i<480;i++) if(p.step(1/60,width))return;
  assert.fail('Pilot did not stop at the destination');
}

test('the two directions sail a full lap with no jump at the last reef',()=>{
  for(const sign of [-1,1]){
    const p=new Pilot();
    for(let n=1;n<=9;n++){
      p.sail(sign);
      const x=p.x;
      waitForArrival(p,13.33);
      assert.equal(seaAt(p.camera),(seas.length*3+sign*n)%seas.length);
      assert.ok(Math.abs(p.x-x)<=SPAN+3);
      assert.ok(Math.abs(p.x-sign*n*SPAN)<1.5);
    }
  }
  assert.equal(nearest(-1,LAP-2),LAP-1);
  assert.equal(nearest(LAP+1,-2),1);
});

test('a touch can redirect a cruise and the boat stays fully inside the dive limits',()=>{
  for(const [w,h] of [[768,1024],[1024,768],[1366,1024],[820,1180]]){
    const view=viewport(w,h), p=new Pilot();
    assert.ok(Math.abs(view.unit*view.w-w)<1e-8);
    p.sail(1);
    for(let i=0;i<34;i++)p.step(1/60,view.w);
    p.move(-1,view.h);
    waitForArrival(p,view.w);
    assert.equal(p.x,-1);
    assert.equal(p.face,-1);
    assert.ok(p.y+1.6<view.h);
    p.move(2,-5);
    waitForArrival(p,view.w);
    assert.ok(p.y>1);
    assert.equal(seaAt(p.x),0);
  }
});

test('a sonar hint finds each undiscovered animal and pearl once, then permits revisits',()=>{
  const list=[...friends,...shells], seen=new Set(),p=new Pilot();
  for(let n=0;n<list.length;n++){
    const target=chooseFriend(list,seen,p);
    assert.ok(!seen.has(target.id));
    seen.add(target.id);
    const radius=target.id==='whale'?2.18:1;
    p.visit({...target,radius,anchor:target.x});
    waitForArrival(p,8.55);
    const gap=nearest(target.x,p.x)-p.x;
    assert.ok(Math.abs(gap)>radius+1.7);
    assert.equal(p.face,Math.sign(gap));
  }
  assert.ok(seen.has(chooseFriend(list,seen,p).id));
});

test('the album ignores corrupt, repeated or unrelated progress',()=>{
  assert.deepEqual(readLog('{invalid'),{seen:new Set(),sound:true});
  assert.deepEqual(readLog('{"seen":["turtle","turtle","shell2","other"],"sound":false}'),
    {seen:new Set(['turtle','shell2']),sound:false});
});

test('each sea has four illustrated friends and a pearl, with recorded Korean guidance',()=>{
  assert.equal(seas.length,3);
  for(let i=0;i<seas.length;i++){
    assert.equal(friends.filter(f=>f.sea===i).length,4);
    assert.equal(shells.filter(f=>f.sea===i).length,1);
  }
  for(const f of [...friends,shells[0]]){
    assert.equal(seaAt(f.x),f.sea);
    const sticker=readFileSync(new URL('../submarine/stickers/'+f.id+'.webp',import.meta.url));
    assert.equal(sticker.toString('ascii',8,12),'WEBP');
  }
  for(const line of [...Object.values(prompts),...friends.map(f=>f.line),...seas.map(s=>s.line)]){
    assert.match(NARRATION_CLIPS[line],/^\.\/audio\/ko\/[a-f0-9]+\.mp3$/);
  }
});
