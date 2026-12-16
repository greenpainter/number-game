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
    return { sampleRate, length, numberOfChannels: channels, getChannelData: () => data };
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

test('kick gains punch on both playback paths without boosting the other drums', async t => {
  const audio = setup(t);
  const gain = (note, velocity = 1) => {
    audio.play('drums', note, velocity);
    return [...audio.voices].at(-1).gate.gain.value;
  };
  const standard = gain('snare');
  const kick = gain('kick');
  assert.ok(kick >= standard * 1.5 && kick < standard * 2);
  await audio.prepare('drums');
  const bank = audio.samples.get('drums');
  const attack = bank.buffer.getChannelData(0)[1008];
  assert.ok(attack > .5, 'lift the attack when decoding');
  assert.equal(gain('kick'), kick);
  assert.equal(gain('kick', .5), kick / 2);
  assert.equal(gain('snare'), standard);
  assert.equal(bank.buffer.getChannelData(0)[1008], attack, 'never apply the filter again on a strike');
});
