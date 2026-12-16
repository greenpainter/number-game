import assert from 'node:assert/strict';
import test from 'node:test';
import {songs, members, tempo, phrase} from '../animal-band/score.js';
import {Orchestra} from '../animal-band/orchestra.js';

test('each of three tunes loops after four bars and any animal can start playing alone', () => {
  assert.equal(songs.length,3);
  assert.equal(members.length,6);
  for (const song of songs) {
    assert.equal(song.melody.length,32);
    assert.ok(phrase(song,0).every(part => part.length));
    for(let step=0;step<32;step++) {
      const parts = phrase(song,step);
      assert.deepEqual(parts,phrase(song,step+32));
      assert.equal(parts.length,6);
      for(const note of parts.flat()) {
        assert.ok(['kick','snare','hat','shaker'].includes(note) || (note>=36 && note<=84));
      }
    }
  }
  assert.equal(tempo(500),176);
  assert.equal(tempo(-1),60);
});

test('late joiners play on the existing clock, tempo changes do not restart the score', () => {
  const events = [];
  const band = new Orchestra(() => {});
  band.ctx = {currentTime:0};
  band.note = (id,note,at) => events.push({id,note,at});
  band.next = 0;
  band.song = songs[0];
  band.bpm = 120;
  band.toggle(1);
  band.schedule();
  assert.deepEqual(events,[{id:1,note:'kick',at:0}]);
  band.toggle(4);
  band.ctx.currentTime = .22;
  band.schedule();
  assert.deepEqual(events.slice(1).map(e => e.at),[.25,.25]);
  band.bpm = 60;
  band.ctx.currentTime = .47;
  band.schedule();
  assert.equal(band.next,1);
  assert.equal(band.step,3);
});
