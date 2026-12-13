import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { FarmAudio } from '../acorn-farm/audio.js';
import { guide, menu, result } from '../acorn-farm/voice.js';
import { NARRATION_CLIPS } from '../audio/ko/catalog.js';

const settle = () => new Promise(resolve => setImmediate(resolve));

function setup(enabled = true) {
  const sources = [], requests = [];
  const host = {
    document: { hidden: false },
    fetch: async url => {
      requests.push(url);
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
    },
    webkitAudioContext: class {
      currentTime = 0;
      state = 'suspended';
      async resume() { this.state = 'running'; }
      async decodeAudioData(data) { return data; }
      createBufferSource() {
        return {
          connect() {}, disconnect() {},
          start() { sources.push(this); },
          stop() { this.stopped = true; },
        };
      }
    },
  };
  const audio = new FarmAudio(enabled, host);
  return { audio, host, requests, sources };
}

test('both farm modes use recorded prompts from the shared Korean catalog', () => {
  for (const lines of [guide, result]) {
    for (const action of ['plant', 'harvest', 'feed', 'take']) assert.equal(lines[action].length, 3);
  }
  assert.equal(guide.cook.length, 4);
  assert.equal(result.ready.length, 4);
  for (const line of [guide, result, menu].flatMap(group => Object.values(group).flat())) {
    assert.match(NARRATION_CLIPS[line], /^\.\/audio\/ko\/[a-f0-9]+\.mp3$/, line);
  }
});

test('wait for a gesture, then announce only the stable hint once and share the context', async () => {
  const { audio, requests, sources } = setup();
  audio.suggest(guide.water);
  audio.say(guide.cooking);
  assert.equal(requests.length, 0);
  audio.unlock();
  const ctx = audio.context;
  audio.suggest(guide.check);
  ctx.currentTime = .7;
  audio.suggest(guide.harvest[0]);
  ctx.currentTime = 1;
  audio.suggest(guide.harvest[0]);
  assert.equal(requests.length, 0);
  ctx.currentTime = 1.6;
  audio.suggest(guide.harvest[0]);
  await settle();
  assert.equal(ctx.state, 'running');
  assert.equal(sources.length, 1);
  assert.ok(requests[0].pathname.endsWith(NARRATION_CLIPS[guide.harvest[0]].slice(1)));
  sources[0].onended();
  ctx.currentTime = 3.4;
  audio.unlock();
  audio.say(guide.harvest[0]);
  ctx.currentTime = 9;
  audio.suggest(guide.harvest[0]);
  await settle();
  assert.equal(audio.context, ctx);
  assert.equal(sources.length, 1);
});

test('mute, home and mode changes stop playing and queued lines until the next enabled touch', async () => {
  const { audio, host, sources, requests } = setup(false);
  audio.unlock();
  audio.say(guide.well);
  assert.equal(requests.length, 0);
  audio.reset(true);
  audio.unlock();
  audio.say(guide.well);
  await settle();
  audio.say(guide.water);
  const ended = sources[0].onended;
  audio.reset(false);
  ended();
  audio.unlock();
  audio.say(guide.pat);
  assert.ok(sources[0].stopped);
  assert.equal(requests.length, 1);
  audio.reset(true);
  audio.unlock();
  audio.say(result.harvest[1]);
  await settle();
  host.document.hidden = true;
  audio.reset();
  assert.ok(sources[1].stopped);
  host.document.hidden = false;
  audio.say(result.ready[1]);
  assert.equal(requests.length, 2);
  audio.unlock();
  audio.say(result.ready[1]);
  await settle();
  assert.equal(sources.length, 3);
});

test('farm home link is in the main controls outside the parent dialog and journal', () => {
  const html = readFileSync(new URL('../acorn-farm/index.html', import.meta.url), 'utf8');
  const nav = html.match(/<nav id="actions"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav, /<a class="farm-home[^"]*" href="\.\.\/"[^>]*aria-label="홈/);
});
