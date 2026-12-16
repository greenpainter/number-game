// Each recording contains evenly spaced notes, with a short silent tail per
// note. Decode just once per instrument. No fetch or decode in the touch path.
const strings = [48, 52, 55, 59, 62, 65, 69, 72, 76, 79, 83];
const banks = {
  drums: { seconds: 2.5, notes: ['kick', 'snare', 'tom1', 'tom2', 'floor', 'hat', 'crash', 'ride'] },
  percussion: { seconds: 2, notes: ['bongo', 'conga', 'tambourine', 'shaker', 'triangle', 'claves', 'cowbell'] },
  piano: { seconds: 4, notes: [49, 53, 57, 61, 65, 69, 73, 77, 81, 85] },
  harp: { seconds: 2.5, notes: strings },
  guitar: { seconds: 2.5, notes: strings },
  marimba: { seconds: 1.5, notes: [48, 55, 59, 65, 72, 79, 83] },
};

// [frequency multiplier, amplitude, decay in seconds]. The acoustic voices
// also have a playable sound while downloading or if a recording is missing.
const partials = {
  epiano: [[1, .35, 6], [2, .085, 1.5], [6.76, .085, .53], [1.004, .08, 3.8]],
  organ: [[1, .24, Infinity], [2, .13, Infinity], [3, .08, Infinity], [4, .045, Infinity], [6, .08, .08]],
  bells: [[1, .36, 3.2], [2.01, .086, 2.1], [2.77, .11, 1.6], [5.4, .068, .56]],
  kalimba: [[1, .5, 1.95], [1.011, .11, 1.6], [5.93, .16, .28], [10.8, .09, .075]],
  piano: [[1, .4, 5.6], [2.002, .16, 3], [3.01, .13, 1.4], [5.03, .09, .68]],
  marimba: [[1, .62, 1.55], [4, .15, .28], [9.95, .08, .1]],
  harp: [[1, .5, 3.2], [2, .13, 1.9], [3, .19, 1.35], [5, .08, .6]],
  guitar: [[1, .4, 3], [2, .22, 2], [3, .175, 1.65], [6, .11, .45]],
};
const damping = { piano: .044, epiano: .055, organ: .018 };
const drumPitch = { kick: 68, snare: 195, tom1: 198, tom2: 148, floor: 110, bongo: 312, conga: 142 };
const silence = () => {};
const clamp = value => Math.max(0, Math.min(1, value));
const semitones = n => 2 ** (n / 12);
const kickBoost = 1.65;

// The recorded bass drum is mostly at 73 Hz. Lift its beater and upper
// harmonics once at decode time so it also carries on small tablet speakers.
function shapeKick(buffer, duration) {
  const end = Math.min(buffer.length, Math.floor(buffer.sampleRate * duration));
  const amount = 1 - Math.exp(-2 * Math.PI * 320 / buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < end; i++) {
      low += amount * (data[i] - low);
      data[i] += 1.5 * (data[i] - low);
    }
  }
}

function prepareBank(instrument, buffer) {
  const bank = banks[instrument];
  const { notes, seconds } = bank;
  const data = buffer.getChannelData(0);
  // Some decoders preserve the encoder's leading silence.
  const onset = data.findIndex(x => Math.abs(x) > .015);
  const offset = Math.max(0, onset / buffer.sampleRate - .001);
  if (instrument === 'drums') shapeKick(buffer, seconds - .025);
  // Compute transposition, start and stop points before the first gesture.
  const zones = new Map();
  function zone(note, root) {
    const rate = note === root ? 1 : semitones(note - root);
    zones.set(note, { rate, start: offset + notes.indexOf(root) * seconds, duration: (seconds - .025) / rate });
  }
  if (typeof notes[0] === 'number') {
    for (let n = 0; n <= 127; n++) {
      zone(n, notes.reduce((a, b) => Math.abs(n - a) <= Math.abs(n - b) ? a : b));
    }
  } else {
    for (const drum of notes) zone(drum, drum);
  }
  return { ...bank, buffer, offset, zones };
}

function synthesize(voice, instrument, note, noise) {
  const { ctx, now } = voice;
  function envelope(volume, length, attack, delay = 0) {
    const start = now + delay;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(volume, start + attack);
    if (isFinite(length)) amp.gain.exponentialRampToValueAtTime(.0001, start + length);
    amp.connect(voice.gate);
    return amp;
  }
  function tone(hz, volume, length, drop = 1) {
    if (hz >= ctx.sampleRate / 2) return;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(hz * drop, now);
    if (drop !== 1) osc.frequency.exponentialRampToValueAtTime(hz, now + .042);
    osc.connect(envelope(volume, length, instrument === 'organ' ? .009 : .0015));
    voice.start(osc, length);
  }
  function burst(hz, volume, length, delay = 0) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = hz;
    source.connect(filter);
    filter.connect(envelope(volume, length, .001, delay));
    voice.start(source, length, 0, delay);
  }

  if (instrument === 'click') {
    tone(note ? 1380 : 960, .35, .065);
  } else if (partials[instrument]) {
    const hz = 440 * semitones(note - 69);
    for (const [ratio, volume, length] of partials[instrument]) tone(hz * ratio, volume, length);
  } else if (drumPitch[note]) {
    tone(drumPitch[note], .8, note === 'snare' ? .25 : .62, note === 'kick' ? 2.8 : 1.25);
    if (note === 'kick') tone(204, .19, .23, 1.6);
    burst(1400, note === 'snare' ? .75 : .24, note === 'snare' ? .34 : .035);
  } else if (note === 'clap') {
    burst(1000, .55, .045);
    burst(1200, .56, .05, .012);
    burst(940, .65, .26, .024);
  } else if (note === 'triangle' || note === 'cowbell' || note === 'claves') {
    const hz = { triangle: 3180, cowbell: 610, claves: 2030 }[note];
    const length = { triangle: 2.2, cowbell: .43, claves: .12 }[note];
    tone(hz, .39, length);
    tone(hz * 1.52, .23, length * .74);
  } else {
    const length = { crash: 1.6, ride: 1.25, hat: .18, tambourine: .48, shaker: .29 }[note];
    burst(note === 'crash' ? 3200 : 5600, .44, length);
    if (note === 'ride') tone(2310, .17, .85);
    if (note === 'tambourine') tone(4580, .1, .31);
  }
}

function sample(voice, buffer, zone) {
  const source = voice.ctx.createBufferSource();
  source.buffer = buffer;
  if (zone.rate !== 1) source.playbackRate.value = zone.rate;
  source.connect(voice.gate);
  voice.start(source, zone.duration, zone.start);
}

// A separate gate per finger means two fingers on one key can lift independently.
class Voice {
  constructor(ctx, master, gain, voices) {
    this.ctx = ctx;
    this.now = ctx.currentTime;
    this.gate = ctx.createGain();
    this.gate.gain.value = gain;
    this.gate.connect(master);
    this.voices = voices;
    this.sources = [];
    this.active = 0;
    this.ended = () => {
      if (--this.active === 0) {
        this.gate.disconnect();
        this.voices.delete(this);
      }
    };
  }

  start(source, duration, offset = 0, delay = 0) {
    const end = this.now + delay + duration;
    this.sources.push(source, end);
    this.active++;
    source.onended = this.ended;
    source.start(this.now + delay, offset);
    if (isFinite(end)) source.stop(end);
  }

  fade(start, decay) {
    this.gate.gain.cancelScheduledValues(start);
    this.gate.gain.setTargetAtTime(0, start, decay);
    const stop = start + 7 * decay;
    for (let i = 0; i < this.sources.length; i += 2) {
      if (stop < this.sources[i+1]) this.sources[i].stop(stop);
    }
  }
}

export class InstrumentAudio {
  constructor() {
    this.volume = 1;
    this.voices = new Set();
    this.samples = new Map();
    this.pending = new Map();
  }

  initialize() {
    if (this.ctx && this.ctx.state !== 'closed') return this.ctx;
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    let ctx;
    try {
      ctx = new Context({ latencyHint: 'interactive' });
    } catch {
      return; // A later gesture can retry if the device is temporarily busy.
    }
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    // Double the quiet, headroom-preserving input and soften chord peaks
    // without adding compressor look-ahead to the touch-to-sound path.
    const limiter = ctx.createWaveShaper();
    limiter.curve = Float32Array.from({ length: 1025 }, (_, i) => {
      const x = i / 256 - 2;
      if (Math.abs(x) < .6) return x;
      return Math.sign(x) * (.6 + .4 * Math.tanh((Math.abs(x) - .6) / .4));
    });
    this.master.connect(limiter);
    limiter.connect(ctx.destination);
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    return ctx;
  }

  // Call synchronously inside a user gesture, including after an interruption.
  unlock() {
    const ctx = this.initialize();
    if (!ctx || ctx.state === 'running') return;
    ctx.resume().catch(silence);
    const silent = ctx.createBufferSource();
    silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    silent.connect(ctx.destination);
    silent.start();
  }

  async prepare(instrument) {
    const ctx = this.initialize();
    if (!ctx || !banks[instrument] || this.samples.has(instrument)) return;
    if (this.pending.has(instrument)) return this.pending.get(instrument);
    const request = fetch(new URL(`./sounds/${instrument}.mp3`, import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error(response.statusText);
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => {
        this.samples.set(instrument, prepareBank(instrument, buffer));
      })
      .catch(silence) // The synth keeps working and the next visit retries.
      .finally(() => this.pending.delete(instrument));
    this.pending.set(instrument, request);
    return request;
  }

  play(instrument, note, velocity = 1) {
    if (partials[instrument]) {
      note = Number(note);
      if (!Number.isFinite(note) || note < 0 || note > 127) return silence;
    } else if (instrument !== 'click' && !banks[instrument]?.notes.includes(note)
      && !(instrument === 'percussion' && note === 'clap')) {
      return silence;
    }
    if (this.ctx?.state !== 'running') this.unlock();
    if (!this.ctx || this.ctx.state === 'closed' || velocity <= 0) return silence;
    // Bound CPU use on fast strums. Prefer a decaying tail over a held key.
    if (this.voices.size >= 32) {
      let oldest;
      for (const voice of this.voices) {
        oldest ??= voice;
        if (voice.released) { oldest = voice; break; }
      }
      oldest.fade(this.ctx.currentTime, .002);
      this.voices.delete(oldest);
    }
    const gain = .22 * clamp(velocity) * (instrument === 'drums' && note === 'kick' ? kickBoost : 1);
    const voice = new Voice(this.ctx, this.master, gain, this.voices);
    const bank = this.samples.get(instrument);
    const zone = bank?.zones.get(note);
    if (zone) sample(voice, bank.buffer, zone);
    else synthesize(voice, instrument, note, this.noise);
    this.voices.add(voice);
    const decay = damping[instrument];
    voice.released = !decay;
    if (!decay) return silence;
    return () => {
      if (voice.released || !this.voices.has(voice)) return;
      voice.released = true;
      // Even a very short tap or a key crossed within one move event sounds.
      voice.fade(Math.max(this.ctx.currentTime, voice.now + .065), decay);
    };
  }

  click(accent = false) {
    this.play('click', accent);
  }

  stopAll() {
    for (const voice of this.voices) voice.fade(this.ctx.currentTime, .002);
    this.voices.clear();
  }

  setVolume(volume) {
    this.volume = clamp(volume);
    if (this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, .006);
  }
}
