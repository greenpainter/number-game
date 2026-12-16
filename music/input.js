// Each finger (or physical key) owns a voice, even on the same note.
export function bindPerformance(surface, { onPress, onRelease, onGesture }) {
  const doc = surface.ownerDocument;
  const view = doc.defaultView;
  const held = new Map();
  const removers = [];
  const touchAction = surface.style.touchAction;
  surface.style.touchAction = 'none';

  // Pitched instruments have stationary buttons, even when their art moves.
  // Read their geometry once per layout, shared by every finger and every
  // interpolated point. Keep native hit testing for the irregular drum shapes.
  const overlays = doc.querySelectorAll('#range, #expand, #tempo-panel');
  let regions;
  let frame;
  function region(node, key) {
    const { left, right, top, bottom } = node.getBoundingClientRect();
    return { left, right, top, bottom, key };
  }
  function measure() {
    regions = [];
    if (!surface.hasAttribute('data-glide')) return;
    for (const key of surface.querySelectorAll('[data-note]')) {
      regions.push(region(key, key));
    }
    for (const control of overlays) {
      regions.push(region(control, null));
    }
  }

  function invalidate() {
    regions = null;
    if (frame == null && view.requestAnimationFrame) {
      frame = view.requestAnimationFrame(() => {
        frame = null;
        if (!regions) measure();
      });
    }
  }

  function hitTest(x, y) {
    // Black keys are drawn after the white keys, controls above both.
    for (let i = regions.length - 1; i >= 0; i--) {
      const { key, left, right, top, bottom } = regions[i];
      if (x >= left && x < right && y >= top && y < bottom) {
        return key?.disabled ? null : key;
      }
    }
    return null;
  }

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
    invalidate();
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

    // Never queue audio on the geometry refresh or a painting frame.
    const glide = surface.hasAttribute('data-glide');
    if (glide && !regions) measure();
    const steps = glide ? Math.min(96, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 12)) : 1;
    for (let i = 1; i <= steps; i++) {
      const note = glide
        ? hitTest(contact.x + dx * i / steps, contact.y + dy * i / steps)
        : playable(doc.elementFromPoint(x, y));
      if (note === contact.note) continue;
      if (contact.note) onRelease(contact.note, id);
      contact.note = note;
      if (note) onPress(note, id, event);
    }
    contact.x = x;
    contact.y = y;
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

  if (view.ResizeObserver) {
    const observer = new view.ResizeObserver(measure);
    observer.observe(surface);
    for (const control of overlays) observer.observe(control);
    removers.push(() => observer.disconnect());
  }
  listen(view, 'resize', invalidate);
  listen(view, 'scroll', invalidate, { capture: true, passive: true });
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
  const suppress = ['contextmenu', 'dragstart', 'gesturestart', 'gesturechange'];
  if (!view.CSS?.supports?.('touch-action', 'none')) suppress.push('touchmove');
  for (const type of suppress) {
    listen(surface, type, event => event.preventDefault(), { passive: false });
  }
  listen(view, 'keydown', keyDown);
  listen(view, 'keyup', event => end('key:' + event.code));
  listen(view, 'blur', reset);
  listen(view, 'pagehide', reset);
  listen(doc, 'visibilitychange', () => { if (doc.hidden) reset(); });

  function cleanup() {
    reset();
    if (frame != null) view.cancelAnimationFrame(frame);
    for (const remove of removers) remove();
    surface.style.touchAction = touchAction;
  }
  cleanup.reset = reset;
  return cleanup;
}
