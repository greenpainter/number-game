// Record instrument events only. No microphone permission or audio encoding.
export class Recorder {
  constructor(audio, render, finished) {
    this.audio = audio;
    this.render = render;
    this.finished = finished;
    this.events = [];
  }

  start() {
    this.recording = true;
    this.take = [];
    this.startTime = performance.now();
  }

  note(instrument, note, velocity) {
    if (!this.recording) return;
    const at = performance.now() - this.startTime;
    const event = { at, instrument, note, velocity };
    this.take.push(event);
    return () => { event.end ??= performance.now() - this.startTime; };
  }

  finish() {
    this.recording = false;
    if (!this.take.length) return false;
    const end = performance.now() - this.startTime;
    for (const e of this.take) e.end ??= end;
    this.events = this.take;
    return true;
  }

  play() {
    this.playing = true;
    const active = new Set();
    this.active = active;
    const origin = performance.now() - this.events[0].at;
    let index = 0;
    const advance = () => {
      const now = performance.now() - origin;
      while (index < this.events.length && this.events[index].at <= now + 1) {
        const event = this.events[index++];
        const release = this.audio.play(event.instrument, event.note, event.velocity);
        const clear = this.render(event);
        active.add({ end: Math.max(event.at + 45, event.end), release, clear });
      }
      let next = this.events[index]?.at ?? Infinity;
      for (const voice of active) {
        if (voice.end <= now + 1) {
          voice.release();
          voice.clear();
          active.delete(voice);
        } else {
          next = Math.min(next, voice.end);
        }
      }
      if (isFinite(next)) {
        this.timeout = setTimeout(advance, Math.max(0, origin + next - performance.now()));
      } else {
        this.stop();
        this.finished();
      }
    };
    advance();
  }

  stop() {
    clearTimeout(this.timeout);
    this.playing = false;
    for (const voice of this.active || []) {
      voice.release();
      voice.clear();
    }
    this.active = null;
  }
}
