import {KoreanNarrator} from '../narration.js';
import {lines} from './voyage.js';

export class FishingAudio {
  constructor(){
    this.voice = new KoreanNarrator();
    this.enabled = true;
    try { this.enabled = localStorage.getItem('kitty-sound') !== 'off'; } catch {}
    this.voice.setEnabled(this.enabled);
  }
  unlock(){
    if(!this.enabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if(!Audio) return;
    if(!this.context){
      const ctx = this.context = new Audio();
      this.gain = ctx.createGain();
      this.gain.connect(ctx.destination);
      this.voice.connect(ctx);
      this.noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const samples = this.noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=2*Math.random()-1;
      // A low, gently filtered motor and surf, with volume driven by boat speed.
      const waves=ctx.createBufferSource(), low=ctx.createBiquadFilter();
      this.motor=ctx.createOscillator();
      this.motor.type='triangle';
      waves.buffer=this.noise;
      waves.loop=true;
      low.frequency.value=715;
      this.sea=ctx.createGain();
      this.engine=ctx.createGain();
      this.sea.gain.value=this.engine.gain.value=0;
      waves.connect(low).connect(this.sea).connect(this.gain);
      this.motor.connect(this.engine).connect(this.gain);
      this.motor.start();
      waves.start();
    }
    if(this.context.state!=='running') this.context.resume().catch(()=>{});
  }
  toggle(){
    this.enabled=!this.enabled;
    this.unlock();
    this.voice.setEnabled(this.enabled);
    if(this.gain) this.gain.gain.value=this.enabled?1:0;
    try { localStorage.setItem('kitty-sound',this.enabled?'on':'off'); } catch {}
  }
  pause(){
    this.voice.stop();
    this.context?.suspend().catch(()=>{});
  }
  update(speed,t){
    if(!this.context || !this.enabled) return;
    const now=this.context.currentTime;
    this.motor.frequency.setTargetAtTime(56+speed*10+Math.sin(t*19),now,.09);
    this.engine.gain.setTargetAtTime(speed*.01,now,.12);
    this.sea.gain.setTargetAtTime(.048+.022*Math.sin(t*1.8)+speed*.032,now,.12);
  }
  say(line){
    if(!this.context || !this.enabled) return;
    this.voice.stop();
    this.voice.say(line);
  }
  prepare(id){
    if(this.context && this.enabled) for(const text of [lines.bite, lines.caught[id]]) {
      this.voice.load(text).catch(()=>{});
    }
  }
  notes(pitches,duration=.17){
    if(!this.context || !this.enabled) return;
    const ctx=this.context;
    pitches.forEach((hz,i)=>{
      const start=ctx.currentTime+i*duration*.7;
      const note=ctx.createOscillator(), envelope=ctx.createGain();
      note.frequency.value=hz;
      note.frequency.exponentialRampToValueAtTime(hz*1.04,start+.076);
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(.095,start+.015);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+duration*1.9);
      note.connect(envelope).connect(this.gain);
      note.start(start); note.stop(start+2*duration);
    });
  }
  splash(){
    if(!this.context || !this.enabled) return;
    const ctx=this.context, start=ctx.currentTime;
    const water=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
    water.buffer=this.noise;
    filter.frequency.setValueAtTime(3900,start);
    filter.frequency.exponentialRampToValueAtTime(470,start+.36);
    gain.gain.setValueAtTime(.24,start);
    gain.gain.exponentialRampToValueAtTime(.001,start+.57);
    water.connect(filter).connect(gain).connect(this.gain);
    water.start(); water.stop(start+.59);
    this.notes([494,306,651],.096);
  }
}
