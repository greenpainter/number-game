import assert from 'node:assert/strict';
import test from 'node:test';
import { bindPerformance } from '../music/input.js';

function emit(node, type, properties = {}, target = node) {
  const event = Object.assign(new Event(type, { cancelable: true }), properties);
  Object.defineProperty(event, 'target', { value: target });
  node.dispatchEvent(event);
  return event;
}

function instrument({ glide = false } = {}) {
  const log = [], gestures = [], captured = new Set();
  const view = new EventTarget();
  const notes = ['A', 'S', 'D', 'F'].map(name => ({
    dataset: { note: name, code: 'Key' + name },
    closest(selector) { return selector === '[data-note]' ? this : null; },
  }));
  const doc = Object.assign(new EventTarget(), {
    defaultView: view,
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
