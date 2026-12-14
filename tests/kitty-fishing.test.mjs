import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Voyage, readLog, lines, places, fish, spots} from '../kitty-fishing/voyage.js';
import {NARRATION_CLIPS} from '../audio/ko/catalog.js';

function depart(game, zone=0){
  game.travel(zone);
  assert.equal(game.phase,'travel');
  game.tick(5);
  assert.equal(game.phase,'sail');
  assert.equal(game.zone,zone);
  assert.deepEqual(game.pos,spots[zone]);
}

function catchFish(game,roll){
  game.cast(1,()=>roll);
  game.tick(3);
  game.pull();
  game.tick(1.2);
  assert.equal(game.phase,'catch');
  const result=game.hooked;
  game.resume();
  return result;
}

test('depart before casting, keep the bite indefinitely and log a catch only once',()=>{
  const game=new Voyage();
  game.cast();
  assert.equal(game.phase,'dock');
  depart(game);
  game.cast(-1,()=>0);
  game.tick(.5);
  game.pull();
  game.steer(40,4);
  assert.equal(game.phase,'cast');
  assert.equal(game.direction,-1);
  game.tick(3);
  game.tick(2000);
  game.travel(-1);
  assert.equal(game.phase,'bite');
  game.pull();
  game.pull();
  assert.equal(game.found,0);
  game.tick(1.11);
  game.tick(3);
  game.pull();
  assert.equal(game.found,1);
  assert.deepEqual(game.log[0],{count:1,best:fish[0][1]});
  assert.deepEqual(game.pos,spots[0]);
});

test('all twelve fish can be collected in twelve casts and only larger catches set records',()=>{
  const game=new Voyage();
  for(const zone of places.keys()){
    depart(game,zone);
    for(let i=0;i<4;i++){
      const result=catchFish(game,0);
      assert.equal(result.id,zone*4+i);
      assert.ok(result.first);
    }
  }
  assert.equal(game.found,12);
  depart(game);
  const next=catchFish(game,.999999);
  assert.equal(next.id,3);
  assert.ok(next.newBest && !next.first);
  assert.equal(next.length,fish[3][2]);
  assert.notEqual(catchFish(game,0).id,3);
  const smaller=catchFish(game,.69);
  assert.equal(smaller.id,3);
  assert.ok(!smaller.newBest);
  assert.deepEqual(game.log[3],{count:3,best:fish[3][2]});
  const restored=new Voyage(readLog(JSON.stringify(game.log)));
  assert.deepEqual(restored.log,game.log);
  assert.equal(restored.phase,'dock');
});

test('sailing stays within the open water and returning to port allows a new departure',()=>{
  const game=new Voyage();
  depart(game);
  for(const [x,z] of [[100,-100],[-50,80]]){
    game.steer(x,z);
    for(let i=0;i<2200;i++)game.tick(1/60);
    assert.equal(game.speed,0);
    assert.equal(game.target,null);
    assert.ok(game.pos.x>=2.3 && game.pos.x<=75 && game.pos.z>=-3 && game.pos.z<=6);
    assert.equal(game.zone,x>0?2:0);
  }
  game.travel(-1);
  game.tick(5);
  assert.equal(game.phase,'dock');
  assert.deepEqual(game.pos,{x:0,z:0});
  depart(game,2);
});

test('bad records do not block a new game or remove other discoveries',()=>{
  assert.deepEqual(readLog('invalid json'),readLog(null));
  const game=new Voyage(readLog('[{"count":1,"best":31},{"count":-22,"best":31},false,{"best":null}]'));
  assert.equal(game.found,1);
  assert.equal(game.log[0].best,31);
  assert.equal(game.log.length,12);
});

test('every Korean cue, island and fish illustration is packaged locally',()=>{
  for(const line of Object.values(lines).flat()) assert.ok(NARRATION_CLIPS[line],line);
  for(const [type,items] of [['island',places],['fish',fish]]) for(const i of items.keys()){
    const data=readFileSync(new URL('../kitty-fishing/'+type+'-'+i+'.webp',import.meta.url));
    assert.equal(data.toString('ascii',8,12),'WEBP');
  }
  assert.ok(readFileSync(new URL('../images/play-fishing.webp',import.meta.url)).length>1000);
});
