import test from 'node:test';
import assert from 'node:assert/strict';
import { dinosaurs, expedition, stroke, uncover, assemble, fit } from '../fossil-dig/expedition.js';
import { picture, slots } from '../fossil-dig/bones.js';

test('every excavation has six unique matching bones and requires digging and assembly', () => {
  dinosaurs.forEach((_, species) => {
    const game=expedition(species);
    assert.equal(new Set(game.bones.map(b=>b.part)).size,6);
    assert.equal(slots[species].length,6);
    assemble(game);
    assert.equal(game.mode,'dig');
    for (const {part,x,y} of game.bones) {
      assert.match(picture(species,part), /<svg/);
      assert.ok(!fit(game,part,part));
      assert.equal(uncover(game,x,y).length,1);
      assert.equal(uncover(game,x,y).length,0);
    }
    assert.equal(game.mode,'ready');
    assemble(game);
    for (const {part} of game.bones) {
      assert.ok(!fit(game,part,(part+1)%6));
      assert.ok(fit(game,part,part));
      assert.ok(!fit(game,part,part));
    }
    assert.equal(game.placed,6);
    assert.equal(game.mode,'complete');
  });
});

test('fast sweeps reveal every crossed fossil and cleared soil cannot be counted twice', () => {
  const game=expedition();
  for (const y of [145,145,370]) {
    stroke({x:0,y},{x:1000,y},(x,y)=>uncover(game,x,y));
    assert.equal(game.found,y===145?3:6);
  }
});
