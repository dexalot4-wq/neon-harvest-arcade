// Keyboard and mouse, read once per frame. Arrow keys or A/D steer; the pointer
// steers too, by where it sits across the field; Space, Enter or a click confirms
// (start, restart) and P pauses. Actions are edge-triggered: takeActions() returns
// each press once, so holding Space does not restart the game over and over.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  const keys = new Set();
  let pointerX = null;
  let pointerActive = false;
  let queued = 0;

  function press(action) {
    queued |= action;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      press(ACTION_CONFIRM);
      event.preventDefault();
    }
    if (event.code === 'KeyP') press(ACTION_PAUSE);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    pointerActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    pointerActive = true;
    press(ACTION_CONFIRM);
  });
  window.addEventListener('blur', () => {
    keys.clear();
  });

  return {
    // -1 left, 0 still, 1 right: keys win over the pointer when both are held.
    direction(skiffCentreX) {
      if (keys.has('ArrowLeft') || keys.has('KeyA')) return -1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) return 1;
      if (pointerActive && pointerX !== null) {
        if (pointerX < skiffCentreX - 10) return -1;
        if (pointerX > skiffCentreX + 10) return 1;
      }
      return 0;
    },
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
