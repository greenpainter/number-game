// Each finger (or physical key) owns a voice, even on the same note.
export function bindPerformance(surface, { onPress, onRelease, onGesture }) {
  const doc = surface.ownerDocument;
  const view = doc.defaultView;
  const held = new Map();
  const removers = [];
  const touchAction = surface.style.touchAction;
  surface.style.touchAction = 'none';

  function listen(target, type, listener, options) {
    target.addEventListener(type, listener, options);
    removers.push(() => target.removeEventListener(type, listener, options));
  }

  function playable(target) {
    const note = target?.closest?.('[data-note]');
    return note && surface.contains(note) && !note.disabled ? note : null;
  }

  function end(id) {
    const contact = held.get(id);
    if (!contact) return;
    held.delete(id);
    if (contact.note) onRelease(contact.note, id);
  }

  function reset() {
    for (const id of held.keys()) {
      end(id);
      if (typeof id === 'number' && surface.hasPointerCapture(id)) {
        surface.releasePointerCapture(id);
      }
    }
  }

  function down(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    const { pointerId: id, clientX: x, clientY: y } = event;
    const note = playable(event.target);
    end(id);
    held.set(id, { note, x, y });
    // Start audio inside the gesture without waiting for hit testing or a frame.
    if (note) onPress(note, id, event);
    try {
      surface.setPointerCapture(id);
    } catch {
      // Window listeners also handle browsers that lose capture at the edge.
    }
  }

  function move(event) {
    const { pointerId: id, clientX: x, clientY: y } = event;
    const contact = held.get(id);
    if (!contact) return;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) return end(id);
    const dx = x - contact.x;
    const dy = y - contact.y;
    if (!dx && !dy) return;

    // A fast sweep can cross several strings in one frame. Sample the path
    // before changing key styles so the browser can reuse one layout.
    const steps = surface.hasAttribute('data-glide')
      ? Math.min(96, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 12))
      : 1;
    const notes = [];
    let previous = contact.note;
    for (let i = 1; i <= steps; i++) {
      const hit = doc.elementFromPoint(contact.x + dx * i / steps, contact.y + dy * i / steps);
      const note = playable(hit);
      if (note !== previous) notes.push(note);
      previous = note;
    }
    contact.x = x;
    contact.y = y;
    for (const note of notes) {
      if (contact.note) onRelease(contact.note, id);
      contact.note = note;
      if (note) onPress(note, id, event);
    }
  }

  function keyDown(event) {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input,textarea,select,[contenteditable],dialog,[role="dialog"]')) return;
    const id = 'key:' + event.code;
    const activate = event.code === 'Space' || event.code === 'Enter';
    const note = activate
      ? playable(event.target)
      : Array.from(surface.querySelectorAll('[data-note][data-code]'))
        .find(key => key.dataset.code === event.code && !key.disabled);
    if (!note) return;
    event.preventDefault();
    if (event.repeat || held.has(id)) return;
    held.set(id, { note });
    onPress(note, id, event);
  }

  listen(surface, 'pointerdown', down);
  listen(view, 'pointermove', move, true);
  listen(view, 'pointerup', event => end(event.pointerId), true);
  listen(view, 'pointercancel', event => end(event.pointerId), true);
  listen(surface, 'lostpointercapture', event => {
    if (event.target === surface) end(event.pointerId);
  });
  if (onGesture) {
    // Some iOS versions allow audio context resumption only from touch events.
    listen(surface, 'touchstart', onGesture, { passive: true });
    listen(surface, 'touchend', onGesture, { passive: true });
  }
  for (const type of ['contextmenu', 'dragstart', 'gesturestart', 'gesturechange', 'touchmove']) {
    listen(surface, type, event => event.preventDefault(), { passive: false });
  }
  listen(view, 'keydown', keyDown);
  listen(view, 'keyup', event => end('key:' + event.code));
  listen(view, 'blur', reset);
  listen(view, 'pagehide', reset);
  listen(doc, 'visibilitychange', () => { if (doc.hidden) reset(); });

  function cleanup() {
    reset();
    for (const remove of removers) remove();
    surface.style.touchAction = touchAction;
  }
  cleanup.reset = reset;
  return cleanup;
}
