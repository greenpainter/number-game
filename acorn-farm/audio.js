import { KoreanNarrator } from '../narration.js';

// Touch, animation callbacks and cooking timers all share one unlocked context.
export class FarmAudio {
  constructor(enabled, host = window) {
    this.host = host;
    this.voice = new KoreanNarrator(host);
    this.reset(enabled);
  }

  reset(enabled = this.voice.enabled) {
    this.voice.stop();
    this.voice.setEnabled(enabled);
    this.active = false;
    this.hint = this.lastLine = null;
  }

  unlock() {
    if (!this.voice.enabled || this.host.document.hidden) return;
    try {
      const Audio = this.host.AudioContext || this.host.webkitAudioContext;
      if (!this.context) {
        this.context = new Audio();
        this.voice.connect(this.context);
      }
      if (this.context.state !== 'running') this.context.resume().catch(() => {});
      this.active = true;
    } catch {
      // The farm remains playable when the device has no Web Audio support.
    }
  }

  say(line) {
    if (!this.active || !line || this.host.document.hidden) return;
    this.hint = null;
    const now = this.context.currentTime;
    // A child may tap the suggested action as soon as they hear it.
    if (line === this.lastLine && now - this.lastTime < 3 && this.voice.status !== 'audio-unavailable') return;
    this.lastLine = line;
    this.lastTime = now;
    this.voice.say(line);
  }

  // Called on idle frames only. Wait for the hint to settle so fast-growing
  // plants don't announce a step that has already passed.
  suggest(line) {
    if (!this.active || this.host.document.hidden) return;
    if (line !== this.hint) {
      this.hint = line;
      this.hintAt = this.context.currentTime + .8;
    }
    if (line !== this.lastLine && this.context.currentTime >= this.hintAt && !this.voice.current) {
      this.say(line);
    }
  }

  tone(hz = 510, duration = .13) {
    if (!this.active || this.host.document.hidden) return;
    const ctx = this.context, t = ctx.currentTime;
    const gain = ctx.createGain(), tone = ctx.createOscillator();
    tone.frequency.value = hz;
    gain.gain.value = this.voice.current ? .025 : .055;
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    tone.connect(gain);
    gain.connect(ctx.destination);
    tone.start();
    tone.stop(t + duration);
  }
}
