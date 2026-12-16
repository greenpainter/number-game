import { test } from 'node:test';
import assert from 'node:assert/strict';
import { block, starter, columns, designs, covers, fits, matches, restore, size, snap } from '../magnet-blocks/blocks.js';

test('every magnet template has reachable, non-overlapping cells and rotations', () => {
  for (const {plan} of designs) {
    const pieces = plan.map(block);
    assert.deepEqual(restore(pieces), pieces);
    for (const piece of pieces) {
      assert.ok(matches({...piece,color:0},piece));
      assert.ok(covers(piece,piece.x,piece.y));
      assert.ok(!fits(pieces,piece));
    }
  }
  assert.equal(restore([block([0,0,11,1])]), undefined);
  assert.equal(restore([block([0,0,1,0]),block([0,1,1,0])]), undefined);
  assert.equal(restore({}), undefined);
  assert.equal(restore([{x:1}]), undefined);
});

test('loose magnets drop, but a side neighbor can support a bridge', () => {
  const square = block([0,1,3,0]);
  const bar = block([2,2,0,0]);
  assert.equal(snap([],square,5.5,4.5).y,0);
  const board = [square,{...square,y:1},{...square,x:6}];
  const bridge = snap(board,bar,5,4);
  assert.equal(bridge.y,1);
  assert.equal(bridge.x,4);
  assert.equal(snap(board,bar,4,1),undefined);
  const vertical = {...bar,turn:1};
  assert.deepEqual(size(vertical),[1,2]);
  assert.equal(snap(board,vertical,99,6).x,columns-1);
  assert.ok(!matches(bar,vertical));
});

test('the physics simulation moves blocks independently without changing the saved design', async () => {
  const { default: Matter } = await import('../magnet-blocks/vendor/matter.min.js');
  globalThis.window = { Matter };
  globalThis.Path2D = class {};
  try {
    const {releaseMagnets} = await import('../magnet-blocks/tumble.js');
    const pieces = starter.map(block);
    const game = releaseMagnets(pieces,columns);
    assert.ok(game.advance(24));
    for (let i=0;i<160;i++) game.advance(16);
    game.bounce(1,1);
    assert.ok(game.advance(30));
    assert.deepEqual(pieces,starter.map(block));
    game.clear();
  } finally {
    delete globalThis.window;
    delete globalThis.Path2D;
  }
});
