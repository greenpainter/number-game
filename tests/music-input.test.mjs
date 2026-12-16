import assert from 'node:assert/strict';
import test from 'node:test';
import { bindPerformance } from '../music/input.js';

function emit(node, type, properties = {}, target = node) {
  const event = Object.assign(new Event(type, { cancelable: true }), properties);
  Object.defineProperty(event, 'target', { value: target });
  node.dispatchEvent(event);
  return event;
}

function instrument({ glide = false, overlays = [], nativeTouch = false } = {}) {
  const log = [], gestures = [], captured = new Set();
  const view = new EventTarget();
  if (nativeTouch) view.CSS = { supports: (k, v) => k === 'touch-action' && v === 'none' };
  const notes = ['A', 'S', 'D', 'F'].map((name, i) => ({
    dataset: { note: name, code: 'Key' + name },
    getBoundingClientRect: () => ({ left: i*32, right: (i+1)*32, top: 0, bottom: 100 }),
    closest(selector) { return selector === '[data-note]' ? this : null; },
  }));
  const doc = Object.assign(new EventTarget(), {
    defaultView: view,
    querySelectorAll: () => overlays,
    elementFromPoint: x => notes[Math.floor(x / 32)] ?? null,
  });
  const surface = Object.assign(new EventTarget(), {
    ownerDocument: doc,
    style: { touchAction: 'auto' },
    contains: note => notes.includes(note),
    hasAttribute: name => glide && name === 'data-glide',
    querySelectorAll: () => notes,
    setPointerCapture: id => captured.add(id),
    releasePointerCapture: id => captured.delete(id),
    hasPointerCapture: id => captured.has(id),
  });
  const cleanup = bindPerformance(surface, {
    onPress: (note, id, event) => log.push([id, '+' + note.dataset.note, event.type]),
    onRelease: (note, id) => log.push([id, '-' + note.dataset.note]),
    onGesture: event => gestures.push(event.type),
  });
  const down = (pointerId, clientX, extra) => emit(surface, 'pointerdown', {
    pointerId, clientX, clientY: 20, button: 0, pointerType: 'touch', ...extra,
  }, doc.elementFromPoint(clientX) ?? surface);
  const move = (pointerId, clientX, extra) => emit(view, 'pointermove', {
    pointerId, clientX, clientY: 20, pointerType: 'touch', ...extra,
  });
  return { down, move, doc, view, notes, surface, captured, log, gestures, cleanup };
}

test('all fingers sound on contact, including repeated strikes on a shared pad', () => {
  const { down, view, log, captured } = instrument();
  for (let id = 1; id <= 10; id++) {
    assert.ok(down(id, 12, { isPrimary: id === 1 }).defaultPrevented);
    assert.deepEqual(log.at(-1), [id, '+A', 'pointerdown']);
  }
  assert.equal(captured.size, 10);
  emit(view, 'pointerup', { pointerId: 3 });
  down(3, 12);
  emit(view, 'pointercancel', { pointerId: 4 });
  emit(view, 'pointerup', { pointerId: 4 });
  assert.deepEqual(log.slice(10), [[3, '-A'], [3, '+A', 'pointerdown'], [4, '-A']]);
});

test('glissando strikes every crossed note once and keeps other fingers independent', () => {
  const { down, move, view, log } = instrument({ glide: true });
  down(5, 15);
  down(6, 48);
  move(5, 112);
  move(5, 109);
  move(5, 150);
  emit(view, 'pointerup', { pointerId: 5 });
  emit(view, 'pointerup', { pointerId: 6 });
  assert.deepEqual(log, [
    [5, '+A', 'pointerdown'], [6, '+S', 'pointerdown'],
    [5, '-A'], [5, '+S', 'pointermove'], [5, '-S'], [5, '+D', 'pointermove'],
    [5, '-D'], [5, '+F', 'pointermove'], [5, '-F'], [6, '-S'],
  ]);
});

test('twelve fingers share measured key bounds, with no layout reads on contact or repeat moves', () => {
  const { down, move, notes, doc, view, log, surface } = instrument({ glide: true, nativeTouch: true });
  let reads = 0;
  for (const key of notes) {
    const original = key.getBoundingClientRect;
    key.getBoundingClientRect = () => { reads++; return original(); };
  }
  for (let i = 1; i <= 12; i++) down(i, 4);
  assert.equal(reads, 0);
  assert.equal(log.length, 12);
  assert.equal(emit(surface, 'touchmove').defaultPrevented, false);
  doc.elementFromPoint = () => assert.fail('no browser hit tests on glides');
  for (let i = 1; i <= 12; i++) {
    move(i, 119);
    move(i, 4);
  }
  assert.equal(reads, notes.length);
  assert.equal(log.filter(([, hit]) => hit.startsWith('+')).length, 12 * 7);
  emit(view, 'resize');
  move(1, 10);
  emit(view, 'scroll');
  move(2, 10);
  assert.equal(reads, 3 * notes.length);
});

test('black keys take priority, controls and gaps are silent and redraw drops old bounds', () => {
  const overlays = [{ getBoundingClientRect: () => ({ left: 80, right: 99, top: 0, bottom: 100 }) }];
  const { down, move, notes, log, cleanup } = instrument({ glide: true, overlays });
  notes[3].getBoundingClientRect = () => ({ left: 22, right: 42, top: 0, bottom: 50 });
  down(1, 5);
  move(1, 30);
  move(1, 30, { clientY: 85 });
  move(1, 87, { clientY: 85 });
  move(1, 110, { clientY: 85 });
  assert.deepEqual(log.map(([, hit]) => hit), ['+A','-A','+F','-F','+A','-A','+S','-S','+D','-D']);
  cleanup.reset();
  notes.pop();
  down(1, 5);
  move(1, 30);
  assert.equal(log.length, 11);
  assert.equal(log.at(-1)[1], '+A');
});

test('drum slides play only sampled pads, with recovery if pointer capture fails', () => {
  const { down, move, surface, log } = instrument();
  surface.setPointerCapture = () => { throw new Error('no capture'); };
  down(7, 15, { pointerType: 'mouse', button: 2 });
  down(7, 15, { pointerType: 'mouse' });
  move(7, 105, { pointerType: 'mouse', buttons: 1 });
  move(7, 108, { pointerType: 'mouse', buttons: 0 });
  move(7, 15, { pointerType: 'mouse', buttons: 0 });
  assert.deepEqual(log, [
    [7, '+A', 'pointerdown'], [7, '-A'], [7, '+F', 'pointermove'], [7, '-F'],
  ]);
});

test('keyboard chords ignore auto-repeat, shortcuts, and focused app controls', () => {
  const { view, notes, log } = instrument();
  emit(view, 'keydown', { code: 'KeyA', ctrlKey: true });
  emit(view, 'keydown', { code: 'KeyA' }, { closest: () => true });
  assert.equal(emit(view, 'keydown', { code: 'Space' }).defaultPrevented, false);
  assert.ok(emit(view, 'keydown', { code: 'KeyA' }).defaultPrevented);
  emit(view, 'keydown', { code: 'KeyA', repeat: true });
  emit(view, 'keydown', { code: 'Space' }, notes[1]);
  emit(view, 'keyup', { code: 'KeyA' });
  emit(view, 'keyup', { code: 'Space' });
  assert.deepEqual(log, [
    ['key:KeyA', '+A', 'keydown'], ['key:Space', '+S', 'keydown'],
    ['key:KeyA', '-A'], ['key:Space', '-S'],
  ]);
});

test('lost capture, backgrounding, mode changes and disposal clear held voices', () => {
  const { down, surface, doc, view, log, cleanup, gestures, captured } = instrument();
  assert.equal(surface.style.touchAction, 'none');
  assert.ok(emit(surface, 'gesturestart').defaultPrevented);
  down(1, 10);
  emit(surface, 'touchstart');
  emit(surface, 'lostpointercapture', { pointerId: 1 });
  emit(surface, 'touchend');
  down(2, 12);
  doc.hidden = true;
  emit(doc, 'visibilitychange');
  down(3, 45);
  cleanup.reset();
  assert.equal(captured.has(3), false);
  emit(view, 'keydown', { code: 'KeyD' });
  emit(view, 'blur');
  down(4, 75);
  emit(view, 'pagehide');
  down(5, 102);
  cleanup();
  down(6, 15);
  emit(surface, 'touchstart');
  emit(view, 'keydown', { code: 'KeyA' });
  assert.equal(surface.style.touchAction, 'auto');
  assert.deepEqual(gestures, ['touchstart', 'touchend']);
  assert.deepEqual(log.filter(entry => entry[1].startsWith('-')), [
    [1, '-A'], [2, '-A'], [3, '-S'], ['key:KeyD', '-D'], [4, '-D'], [5, '-F'],
  ]);
  assert.equal(log.length, 12);
});
