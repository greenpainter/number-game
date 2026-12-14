import { KoreanNarrator } from '../narration.js';

export class Sounds {
  constructor(enabled) {
    this.voice=new KoreanNarrator();
    this.voice.setEnabled(enabled);
  }
  unlock() {
    if (!this.voice.enabled || document.hidden) return;
    try {
      if (!this.context) {
        const Context=window.AudioContext || window.webkitAudioContext;
        this.context=new Context();
        this.bus=this.context.createGain();
        this.bus.connect(this.context.destination);
        this.voice.connect(this.context);
      }
      if(this.context.state!=='running')this.context.resume().catch(()=>{});
    } catch {
      // Movement, captions and the album also work with audio unavailable.
    }
  }
  enable(enabled) {
    this.voice.setEnabled(enabled);
    if(enabled)this.unlock();
    if(this.bus)this.bus.gain.value=enabled?1:0;
  }
  say(text) {
    if(!this.context || !this.voice.enabled || this.voice.current?.text===text) return;
    this.voice.stop();
    this.voice.say(text);
  }
  play(kind) {
    const ctx=this.context;
    if(!ctx||!this.voice.enabled||document.hidden)return;
    const notes={
      splash:[454,604], ping:[836,836], pearl:[784,988,1174,1568],
      hello:[659,880,988], win:[523,659,784,1046,1318,1568],
    }[kind];
    notes.forEach((note,i)=>{
      const o=ctx.createOscillator(),g=ctx.createGain();
      const start=ctx.currentTime+i*(kind==='ping'?.31:.094);
      const end=start+(kind==='splash'?.145:.428);
      o.frequency.setValueAtTime(kind==='splash'?note*.47:note,start);
      o.frequency.exponentialRampToValueAtTime(note,start+.065);
      g.gain.setValueAtTime(.0001,start);
      g.gain.exponentialRampToValueAtTime(.058,start+.016);
      g.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(g);g.connect(this.bus);
      o.onended=()=>{o.disconnect();g.disconnect()};
      o.start(start);o.stop(end);
    });
  }
}
