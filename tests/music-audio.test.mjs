import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { InstrumentAudio } from '../music/audio.js';

const drums = ['kick', 'snare', 'tom1', 'tom2', 'floor', 'hat', 'crash', 'ride'];
const percussion = ['bongo', 'conga', 'tambourine', 'shaker', 'triangle', 'claves', 'cowbell', 'clap'];

function param() {
  return {
    setValueAtTime(value) { this.value = value; },
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
    cancelScheduledValues() {},
    setTargetAtTime(value, time) { this.target = value; this.when = time; },
  };
}

// Track the Web Audio timeline without needing speakers or wall-clock timers.
class TestContext {
  sampleRate = 48000;
  currentTime = 2;
  state = 'suspended';
  sources = [];
  constructor(options) { this.options = options; }
  async resume() { this.state = 'running'; }
  createGain() { return { gain: param(), connect() {}, disconnect() {} }; }
  createWaveShaper() { return { connect() {} }; }
  createBiquadFilter() { return { frequency: param(), connect() {} }; }
  createBuffer(channels, length, sampleRate) {
    const data = new Float32Array(length);
    return { sampleRate, getChannelData: () => data };
  }
  async decodeAudioData() {
    const buffer = this.createBuffer(1, 2048, this.sampleRate);
    buffer.getChannelData(0)[1008] = .5; // 20ms encoder padding + 1ms attack
    return buffer;
  }
  createBufferSource() {
    const source = {
      playbackRate: param(), connect() {},
      start(time, offset) { this.time = time; this.offset = offset; },
      stop(time) { this.end = time; },
    };
    this.sources.push(source);
    return source;
  }
  createOscillator() { return Object.assign(this.createBufferSource(), { frequency: param() }); }
}

function setup(t) {
  const original = globalThis.AudioContext;
  globalThis.AudioContext = TestContext;
  t.after(() => {
    if (original) globalThis.AudioContext = original;
    else delete globalThis.AudioContext;
  });
  t.mock.method(globalThis, 'fetch', async url => ({
    ok: true, arrayBuffer: async () => readFileSync(url).buffer,
  }));
  return new InstrumentAudio();
}

test('ten simultaneous keys start immediately and even identical pitches have independent dampers', async t => {
  const audio = setup(t);
  await Promise.all([audio.prepare('piano'), audio.prepare('piano')]);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(audio.ctx.options.latencyHint, 'interactive');
  const release = [60, 60, 64, 67, 72, 76, 79, 81, 83, 84].map(note => audio.play('piano', note));
  assert.equal(audio.ctx.state, 'running');
  const sources = audio.ctx.sources.slice(-10);
  for (const source of sources) assert.equal(source.time, 2);
  const originalEnd = sources[1].end;
  release[0]();
  assert.ok(sources[0].end > 2.06 && sources[0].end < 2.5);
  assert.equal(sources[1].end, originalEnd);
  audio.ctx.currentTime = 2.6;
  release[1]();
  assert.ok(sources[1].end > 2.6 && sources[1].end < originalEnd);
  audio.stopAll();
  assert.ok(sources.slice(2).every(source => source.end < 2.62));
  assert.equal(audio.voices.size, 0);
});

test('recordings are local and pitch-shifted notes stop before the next attack', async t => {
  const audio = setup(t);
  for (const [id, root, step] of [
    ['piano', 49, 4], ['marimba', 48, 1.5], ['harp', 48, 2.5], ['guitar', 48, 2.5],
  ]) {
    await audio.prepare(id);
    audio.play(id, root + 1);
    const source = audio.ctx.sources.at(-1);
    assert.ok(Math.abs(source.offset - .02) < .00001, id);
    assert.equal(source.playbackRate.value, 2 ** (1 / 12));
    const duration = (source.end - source.time) * source.playbackRate.value;
    assert.ok(duration < step && duration > step - .05);
  }
  for (const [id, notes] of [['drums', drums], ['percussion', percussion.slice(0, -1)]]) {
    await audio.prepare(id);
    const offsets = new Set();
    for (const note of notes) {
      const release = audio.play(id, note);
      const source = audio.ctx.sources.at(-1);
      offsets.add(source.offset);
      const end = source.end;
      release();
      assert.equal(source.end, end, 'a short tap should let the drum ring');
      assert.equal(source.buffer, audio.samples.get(id).buffer);
      source.onended();
    }
    assert.equal(offsets.size, notes.length);
  }
});

test('all instruments work without waiting for files and rapid swipes keep a bounded voice count', async t => {
  const audio = setup(t);
  fetch.mock.mockImplementation(async () => { throw new Error('offline'); });
  await audio.prepare('drums');
  audio.unlock();
  for (const [id, notes] of [
    ['drums', drums], ['percussion', percussion],
    ...['piano', 'epiano', 'organ', 'bells', 'kalimba', 'harp', 'guitar', 'marimba'].map(id => [id, [48, 84]]),
  ]) {
    for (const note of notes) {
      const before = audio.ctx.sources.length;
      audio.play(id, note)();
      assert.ok(audio.ctx.sources.length > before, id + ' ' + note);
    }
  }
  audio.stopAll();
  audio.play('organ', 60);
  const held = audio.ctx.sources.at(-5);
  for (let i = 0; i < 120; i++) audio.play('harp', 60 + i % 15)();
  assert.equal(audio.voices.size, 32);
  assert.equal(held.end, undefined, 'steal old tails before held keys');
  audio.ctx.state = 'interrupted';
  audio.click(true);
  assert.equal(audio.ctx.state, 'running');
  audio.setVolume(0);
  assert.equal(audio.master.gain.target, 0);
  audio.stopAll();
  assert.ok(held.end < 2.02);
});
