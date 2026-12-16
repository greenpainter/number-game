import { InstrumentAudio } from '../music/audio.js';
import { members, phrase } from './score.js';

const instruments = ['piano','drums',null,null,'guitar','percussion'];
const levels = [.19,.33,.21,.1,.32,.21];

export class Orchestra {
  constructor(notify) {
    this.notify = notify;
    this.audio = new InstrumentAudio();
    this.enabled = new Set();
    this.step = 0;
    this.playing = false;
    this.lamps = [];
    for (const bank of instruments) if (bank) this.audio.prepare(bank);
  }

  unlock() {
    this.audio.unlock();
    const ctx = this.audio.ctx;
    if (!ctx || ctx === this.ctx) return;
    this.ctx = ctx;
    this.channels = members.map(() => this.channel());
  }

  channel() {
    const channel = this.ctx.createGain();
    channel.connect(this.audio.master);
    return channel;
  }

  silence(id) {
    if (!this.ctx) return;
    const channel = this.channels[id];
    channel.gain.setTargetAtTime(0,this.ctx.currentTime,.007);
    this.channels[id] = this.channel();
    setTimeout(() => channel.disconnect(),90);
  }

  toggle(id) {
    if (this.enabled.delete(id)) this.silence(id);
    else this.enabled.add(id);
  }

  note(id, note, at, span) {
    const ctx = this.ctx;
    const bank = this.audio.samples.get(instruments[id]);
    const zone = bank?.zones.get(note);
    const amp = ctx.createGain();
    amp.connect(this.channels[id]);
    let length = span;
    let source;
    if (zone) {
      length = Math.min(zone.duration,span);
      source = ctx.createBufferSource();
      source.buffer = bank.buffer;
      source.playbackRate.value = zone.rate;
    } else {
      // The reed and bass use pitched oscillators. Local samples may still be
      // loading on the first beat, so percussion also has an immediate voice.
      const drum = typeof note === 'string';
      const pitch = drum ? {kick:72,snare:230,hat:4400,shaker:3200}[note] : 440*2**((note-69)/12);
      source = ctx.createOscillator();
      source.type = id === 3 ? 'sawtooth' : 'triangle';
      source.frequency.setValueAtTime(pitch,at);
      if (drum) {
        source.frequency.exponentialRampToValueAtTime(pitch*.5,at+.07);
        length = .07;
      }
    }
    if (id === 3) {
      const reed = ctx.createBiquadFilter();
      reed.type = 'lowpass';
      reed.frequency.setValueAtTime(1250,at);
      reed.frequency.linearRampToValueAtTime(2300,at+.05);
      source.connect(reed).connect(amp);
    } else source.connect(amp);
    amp.gain.setValueAtTime(0,at);
    const level = levels[id] * (!zone && typeof note === 'string' ? .22 : 1);
    amp.gain.linearRampToValueAtTime(level, at + (zone ? .001 : .012));
    amp.gain.setTargetAtTime(0, at + length*.53, length*.095);
    source.start(at,zone?.start || 0);
    source.stop(at+length);
  }

  schedule() {
    const now = this.ctx.currentTime;
    if (this.next < now - .06) this.next = now;
    while (this.next < now + .09) {
      const step = this.step;
      const beat = 30/this.bpm;
      const parts = phrase(this.song,step);
      const players = [];
      for (const id of this.enabled) {
        if (!parts[id].length) continue;
        players.push(id);
        const length = id === 1 || id === 5 ? .48 : beat * (id === 3 && !phrase(this.song,step+1)[3].length ? 2 : 1.48);
        for (const note of parts[id]) this.note(id,note,this.next,length);
      }
      this.lamps.push({at:this.next, step, players});
      this.next += beat;
      this.step = (step+1)%32;
    }
    while (this.lamps.length && this.lamps[0].at <= now+.01) this.notify(this.lamps.shift());
  }

  play() {
    if (this.playing || !this.ctx || !this.enabled.size) return;
    this.playing = true;
    this.next = this.ctx.currentTime;
    this.schedule();
    this.timer = setInterval(() => this.schedule(),24);
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    for (const id of this.enabled) this.silence(id);
    this.lamps.length = 0;
  }
}
