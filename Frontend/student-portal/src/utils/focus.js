const LIMIT = 3000;

/**
 * Some buttons take themselves off the page: approving an upload removes its row. Once the pressed
 * button is really gone, `move` sends the keyboard focus on. Slow devices need several frames for
 * that. If the focus has gone somewhere else in the meantime, it stays there.
 */
export const focusAfterRemoval = (move, pressed = document.activeElement) => {
  const until = performance.now() + LIMIT;
  const look = () => {
    const held = document.activeElement;
    const free = !held || held === document.body || held.matches('[role=dialog]');
    if (!free && held !== pressed) return;
    if (pressed && pressed !== document.body && pressed.isConnected) {
      if (performance.now() < until) window.requestAnimationFrame(look);
      return;
    }
    move();
  };
  window.requestAnimationFrame(look);
};
