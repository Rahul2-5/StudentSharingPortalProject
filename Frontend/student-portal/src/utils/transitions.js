import { useSyncExternalStore } from 'react';

/**
 * What travels when the page changes. The class `top-panel` marks the indigo panel, which turns into
 * the next page's panel. Sheets travel when `carrySheets` names them: the sheet of a material that is
 * opened becomes the big one on its page, and flies back when the person returns.
 */

// A sheet is known by where it lies and by its material: { place, id }. `from` is the material whose
// page is open, when one page gives way to the next: its big sheet turns into the new one.
let carried = [];
const listeners = new Set();
const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const carrySheets = (sheets) => {
  carried = sheets;
  listeners.forEach((notify) => notify());
};

export const carriedSheets = () => carried;

/**
 * The style that lets a sheet travel, if it is one of those carried. Without places it takes the
 * sheet of its material from anywhere.
 */
export const useSheetStyle = (id, ...places) => {
  const sheets = useSyncExternalStore(subscribe, carriedSheets);
  const index = sheets.findIndex((sheet) => (
    places.length === 0 ? sheet.id === id || sheet.from === id : sheet.id === id && places.includes(sheet.place)
  ));
  return index < 0 ? undefined : { viewTransitionName: `sheet-${index + 1}` };
};

/**
 * Call before a page is left and once the next one is in place. A panel that is scrolled out of view
 * would race in from far away, so it stays put. `instant` is for a swipe back on a phone, where the
 * browser has moved the page already.
 */
export const settlePanels = (instant = false) => {
  document.documentElement.toggleAttribute('data-instant', instant);
  document.querySelectorAll('.top-panel').forEach((panel) => {
    const { top, bottom } = panel.getBoundingClientRect();
    panel.toggleAttribute('data-away', bottom < 96 || top > window.innerHeight);
  });
};

/**
 * While something travels the browser gives every click to the page itself, so a second click on the
 * menu would do nothing. This ends the movement and hands the clicks to what lies under them, in the
 * order they came. The second half of a double click is left out: it was meant for the page before.
 */
export const handOnClicks = () => {
  const page = document.documentElement;
  let waiting = [];
  let frames = 0;

  const handOn = () => {
    if (!waiting.length) return;
    document.getAnimations().forEach((animation) => {
      if (animation.effect?.pseudoElement?.startsWith('::view-transition')) animation.finish();
    });
    while (waiting.length) {
      const [click] = waiting;
      const under = document.elementFromPoint(click.clientX, click.clientY);
      if (!under || under === page) break;
      waiting.shift();
      under.closest('a[href], button, input, select, textarea, [tabindex]')?.focus({ preventScroll: true });
      under.dispatchEvent(new MouseEvent('click', click));
    }
    if (frames < 30) {
      frames += 1;
      requestAnimationFrame(handOn);
    } else {
      waiting = [];
    }
  };

  document.addEventListener('click', (click) => {
    // Only a person's own clicks, not the ones handed on from here.
    if (!click.isTrusted) return;
    if (click.target !== page) {
      // The movement is over, so this one would overtake those that still wait.
      handOn();
      waiting = [];
    } else if (click.detail < 2) {
      waiting.push(click);
      frames = 0;
      if (waiting.length === 1) handOn();
    }
  }, { capture: true });
};
