import test from 'node:test';
import assert from 'node:assert/strict';
import { instruments, drawInstrument, midi } from '../music/instruments.js';
import { getLesson } from '../music/lessons.js';
import { Recorder } from '../music/recorder.js';

function attributes(html, name) {
  return Array.from(html.matchAll(new RegExp(name + '="([^"]+)"', 'g')), match => match[1]);
}

test('ten instruments have playable targets for every lesson, screen size and octave', () => {
  assert.equal(Object.keys(instruments).length, 10);
  for (const id of Object.keys(instruments)) {
    const fixed = ['drums','guitar','percussion'].includes(id);
    for (const [count, root] of [[15,60], [15,48], [8,48], [8,60], [8,72]]) {
      const start = fixed ? 60 : root;
      const html = drawInstrument(id, count, start, count === 8);
      const notes = attributes(html, 'data-note');
      assert.ok(notes.length >= 8, id);
      const shortcuts = attributes(html, 'data-code');
      assert.equal(new Set(shortcuts).size, shortcuts.length, id);
      for (let song = 0; song < 3; song++) {
        const lesson = getLesson(id, song, start);
        for (const note of lesson.notes) assert.ok(notes.includes(String(note)), `${id} ${lesson.title} ${note}`);
      }
    }
  }
});

test('each keyboard has two full chromatic octaves, and harp goes up in C major', () => {
  for (const id of ['piano', 'organ', 'epiano']) {
    const notes = attributes(drawInstrument(id, 15, 60), 'data-note').map(Number);
    assert.deepEqual(notes.sort((a,b) => a-b), Array.from({length:25}, (_, i) => 60+i));
  }
  assert.deepEqual(attributes(drawInstrument('harp', 15, 60), 'data-note').map(Number),
    [60,62,64,65,67,69,71,72,74,76,77,79,81,83,84]);
  assert.equal(midi(7, 48), 60);
});

test('recording keeps chords and overlapping instruments, clips held notes, and ignores empty takes', t => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  const tape = new Recorder();
  tape.start();
  now = 100;
  const off = tape.note('piano', 60, 1);
  const held = tape.note('piano', 64, .8);
  now = 350;
  off();
  tape.note('drums', 'kick', 1);
  now = 400;
  assert.equal(tape.finish(), true);
  now = 800;
  held();
  tape.start();
  assert.equal(tape.finish(), false);
  assert.deepEqual(tape.events, [
    { at: 100, end: 350, instrument: 'piano', note: 60, velocity: 1 },
    { at: 100, end: 400, instrument: 'piano', note: 64, velocity: .8 },
    { at: 350, end: 400, instrument: 'drums', note: 'kick', velocity: 1 },
  ]);
});

test('playback starts on the first chord, and stopping cancels the next hit', t => {
  let now = 0;
  t.mock.method(performance, 'now', () => now);
  const log = [];
  const audio = { play(id, note) { log.push(note); return () => log.push(-note); } };
  const tape = new Recorder(audio, () => () => {}, () => {});
  tape.start();
  now = 1234;
  tape.note('piano', 60, 1);
  tape.note('piano', 64, 1);
  now = 1444;
  tape.note('piano', 67, 1);
  tape.finish();
  tape.play();
  assert.deepEqual(log, [60, 64]);
  tape.stop();
  assert.equal(tape.playing, false);
  assert.deepEqual(log, [60, 64, -60, -64]);
});
