const PREFERRED_KO_NAMES = [
  'yuna',
  'sora',
  'sunhi',
  'google 한국의',
  'heami',
  'seoyeon',
  'jiyun',
  'minji',
];

export function selectKoreanVoice(voices) {
  if (!Array.isArray(voices) || !voices.length) return null;
  const korean = voices.filter(voice => /^ko(?:[-_]|$)/i.test(voice.lang || ''));
  if (!korean.length) return null;

  const score = voice => {
    const name = (voice.name || '').toLowerCase();
    let points = 0;
    if (/^ko[-_]kr$/i.test(voice.lang || '')) points += 20;
    if (voice.localService) points += 12;
    const matchIndex = PREFERRED_KO_NAMES.findIndex(preferred => name.includes(preferred));
    if (matchIndex !== -1) points += 50 - matchIndex * 4;
    if (voice.default) points += 4;
    return points;
  };

  return [...korean].sort((a, b) => score(b) - score(a))[0];
}

export class ShopVoice {
  constructor(host = window, { onSpeakingChange } = {}) {
    this.host = host;
    this.onSpeakingChange = onSpeakingChange || (() => {});
    this.muted = false;
    this.speaking = false;
    this.currentUtterance = null;
    this.cachedVoice = null;
    this.speakTimer = 0;
    this.token = 0;
    this._refreshVoice = () => {
      const synth = this.host?.speechSynthesis;
      if (!synth?.getVoices) return;
      this.cachedVoice = selectKoreanVoice(synth.getVoices());
    };
    const synth = this.host?.speechSynthesis;
    if (synth) {
      this._refreshVoice();
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', this._refreshVoice);
      } else if ('onvoiceschanged' in synth) {
        synth.onvoiceschanged = this._refreshVoice;
      }
    }
  }

  get supported() {
    return Boolean(this.host?.speechSynthesis && this.host?.SpeechSynthesisUtterance);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) this.stop();
  }

  _setSpeaking(active) {
    if (this.speaking === active) return;
    this.speaking = active;
    this.onSpeakingChange(active);
  }

  stop() {
    this.token++;
    clearTimeout(this.speakTimer);
    this.speakTimer = 0;
    if (this.currentUtterance) {
      this.currentUtterance.onstart = null;
      this.currentUtterance.onend = null;
      this.currentUtterance.onerror = null;
      this.currentUtterance = null;
    }
    try {
      this.host?.speechSynthesis?.cancel();
    } catch {
      // Ignore platforms where cancel throws before first activation.
    }
    this._setSpeaking(false);
  }

  speak(text, { rate = 0.93, pitch = 1.12, immediate = false, onEnd } = {}) {
    if (!text) return false;
    if (this.muted || this.host?.document?.hidden || !this.supported) {
      onEnd?.();
      return false;
    }

    const synth = this.host.speechSynthesis;
    const wasBusy = Boolean(synth.speaking || synth.pending || this.currentUtterance);
    this.stop();
    const myToken = this.token;

    const run = () => {
      if (myToken !== this.token || this.muted || this.host?.document?.hidden) return;
      if (!this.cachedVoice) this._refreshVoice();
      try {
        const Utterance = this.host.SpeechSynthesisUtterance;
        const utterance = new Utterance(text);
        utterance.lang = this.cachedVoice?.lang || 'ko-KR';
        if (this.cachedVoice) utterance.voice = this.cachedVoice;
        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.volume = 1;

        this.currentUtterance = utterance;
        utterance.onstart = () => {
          if (myToken === this.token) this._setSpeaking(true);
        };
        const finish = () => {
          if (myToken !== this.token) return;
          this.currentUtterance = null;
          this._setSpeaking(false);
          onEnd?.();
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        // Kick off immediately; iPad WebKit needs synchronous speak inside user gestures.
        this._setSpeaking(true);
        synth.speak(utterance);
      } catch {
        if (myToken === this.token) {
          this.currentUtterance = null;
          this._setSpeaking(false);
          onEnd?.();
        }
      }
    };

    if (wasBusy && !immediate) {
      this.speakTimer = setTimeout(run, 45);
    } else {
      run();
    }
    return true;
  }

  destroy() {
    this.stop();
    const synth = this.host?.speechSynthesis;
    if (synth && typeof synth.removeEventListener === 'function') {
      synth.removeEventListener('voiceschanged', this._refreshVoice);
    }
  }
}

export class ShopSound {
  constructor(host = window) {
    this.host = host;
    this.muted = false;
    this.context = null;
    this.master = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.context) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.18, this.context.currentTime);
    }
  }

  unlock() {
    if (this.muted) return;
    const AudioCtx = this.host?.AudioContext || this.host?.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.context) {
      try {
        this.context = new AudioCtx({ latencyHint: 'interactive' });
        this.master = this.context.createGain();
        this.master.gain.value = this.muted ? 0 : 0.18;
        this.master.connect(this.context.destination);
      } catch {
        return;
      }
    }
    if (this.context.state !== 'running') {
      this.context.resume().catch(() => {});
    }
  }

  _tone(hzStart, hzEnd, duration, delay = 0, type = 'sine', gain = 0.8) {
    if (this.muted || !this.context || !this.master || this.host?.document?.hidden) return;
    const now = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hzStart, now);
    if (hzEnd !== hzStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, hzEnd), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _sparklePop(delay = 0) {
    if (this.muted || !this.context || !this.master || this.host?.document?.hidden) return;
    const ctx = this.context;
    const length = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800 + Math.random() * 1400;
    filter.Q.value = 1.6;

    const amp = ctx.createGain();
    const at = ctx.currentTime + delay;
    amp.gain.setValueAtTime(0.55, at);
    amp.gain.exponentialRampToValueAtTime(0.001, at + 0.14);

    noise.connect(filter).connect(amp).connect(this.master);
    noise.start(at);
  }

  playDoorbell() {
    this.unlock();
    this._tone(784, 784, 0.24, 0, 'sine', 0.7);
    this._tone(1046.5, 1046.5, 0.34, 0.12, 'triangle', 0.8);
  }

  playTap() {
    this.unlock();
    this._tone(520, 680, 0.08, 0, 'triangle', 0.6);
  }

  playCountNote(step = 1) {
    this.unlock();
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51];
    const hz = scale[Math.max(0, Math.min(scale.length - 1, step - 1))];
    this._tone(hz, hz, 0.22, 0, 'triangle', 0.72);
    this._tone(hz * 2, hz * 2, 0.12, 0.015, 'sine', 0.22);
  }

  playUnpick() {
    this.unlock();
    this._tone(460, 310, 0.11, 0, 'triangle', 0.48);
  }

  playOops() {
    this.unlock();
    this._tone(340, 240, 0.16, 0, 'triangle', 0.55);
    this._tone(240, 195, 0.18, 0.11, 'sine', 0.45);
  }

  playFireworks(grand = false) {
    this.unlock();
    // Rising whistle + pops + cheerful sparkling chime arpeggio
    this._tone(360, 1180, 0.22, 0, 'sine', 0.35);
    this._sparklePop(0.18);
    this._sparklePop(0.36);
    this._sparklePop(0.56);
    if (grand) {
      this._sparklePop(0.76);
      this._sparklePop(0.96);
    }
    const notes = grand
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((hz, i) => {
      this._tone(hz, hz, 0.38, 0.08 + i * 0.075, 'triangle', 0.75);
      this._tone(hz * 2, hz * 2, 0.24, 0.11 + i * 0.075, 'sine', 0.25);
    });
  }
}
