interface ISlideOptions {
  /** The choices are one above the other */
  isVertical: boolean;
  /** Where the finger is along the bar, in the window's pixels: null once it left */
  onSlide: (finger: number | null) => void;
}

// how far a finger goes, in pixels, for a slide and not a tap
const distance = 8;
// how far from the bar it goes to take nothing
const reach = 64;
// how long the app has to take a choice, in milliseconds
const patience = 500;

const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high);

const distanceTo = (box: DOMRect, x: number, y: number) =>
  Math.hypot(
    x - clamp(x, box.left, box.right),
    y - clamp(y, box.top, box.bottom)
  );

/**
 * A finger slides along a bar, from one choice to the next, and takes the one it
 * is lifted on, as a tap does. On the way, the choice under it has the bar's
 * `data-active`: it looks chosen, and the mark follows it. Lifted away from the
 * bar, the finger takes none. Returns what stops it.
 */
export const slideOn = (
  bar: HTMLElement,
  { isVertical, onSlide }: ISlideOptions
) => {
  let start: { x: number; y: number } | null = null;
  let isSliding = false;
  // where the choices are as it starts: the one under the finger may get wider
  let choices: { element: HTMLElement; box: DOMRect }[] = [];
  // the app's own active choice, and the one that looks so
  let active: Element | null = null;
  let shown: Element | null = null;
  // what became of the last choice: the app took it, or it did not
  let settle = () => {};

  const show = (next: Element | null) => {
    if (next === shown) return;
    shown?.removeAttribute('data-active');
    next?.setAttribute('data-active', 'true');
    shown = next;
  };

  // The bar as the app has it: it may have taken another choice meanwhile.
  const restore = () => {
    settle();
    if (shown === active) return;
    shown?.removeAttribute('data-active');
    if (!bar.querySelector('[data-active]')) {
      active?.setAttribute('data-active', 'true');
    }
    shown = active;
  };

  const begin = () => {
    restore();
    isSliding = true;
    active = bar.querySelector('[data-active]');
    shown = active;
    choices = [...bar.querySelectorAll<HTMLElement>('button, label')]
      .filter((element) => !element.matches(':disabled, [data-disabled]'))
      .map((element) => ({ element, box: element.getBoundingClientRect() }));
  };

  const take = (choice: HTMLElement) => {
    // the app writes `data-active` itself on the choice that it takes. It does
    // not for a button that only opens a menu
    let isTaken = false;
    const changes = new MutationObserver(() => {
      isTaken = true;
    });
    changes.observe(choice, { attributeFilter: ['data-active'] });
    const waiting = window.setTimeout(restore, patience);
    settle = () => {
      settle = () => {};
      window.clearTimeout(waiting);
      if (isTaken || changes.takeRecords().length > 0) active = choice;
      changes.disconnect();
    };
    choice.click();
  };

  const handleDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    if (!bar.hasAttribute('data-slides')) return;
    start = { x: event.clientX, y: event.clientY };
  };

  const handleMove = (event: PointerEvent) => {
    if (!start || !event.isPrimary) return;
    const { clientX: x, clientY: y } = event;
    if (!isSliding) {
      const [across, along] = isVertical
        ? [Math.abs(x - start.x), Math.abs(y - start.y)]
        : [Math.abs(y - start.y), Math.abs(x - start.x)];
      if (Math.max(across, along) < distance) return;
      if (across > along) {
        // it scrolls the page, or swipes the bar
        start = null;
        return;
      }
      begin();
    }
    if (
      choices.length === 0 ||
      distanceTo(bar.getBoundingClientRect(), x, y) > reach
    ) {
      show(active);
      onSlide(null);
      return;
    }
    const nearest = choices.reduce((best, choice) =>
      distanceTo(choice.box, x, y) < distanceTo(best.box, x, y) ? choice : best
    );
    show(nearest.element);
    const [first, last] = [choices[0].box, choices[choices.length - 1].box];
    onSlide(
      isVertical
        ? clamp(y, first.top, last.bottom)
        : clamp(x, first.left, last.right)
    );
  };

  const end = (isLifted: boolean) => {
    start = null;
    if (!isSliding) return;
    isSliding = false;
    onSlide(null);
    if (isLifted && shown instanceof HTMLElement && shown !== active) {
      take(shown);
    } else {
      restore();
    }
  };
  const handleUp = () => end(true);
  const handleCancel = () => end(false);

  bar.addEventListener('pointerdown', handleDown);
  bar.addEventListener('pointermove', handleMove);
  bar.addEventListener('pointerup', handleUp);
  bar.addEventListener('pointercancel', handleCancel);

  return () => {
    restore();
    bar.removeEventListener('pointerdown', handleDown);
    bar.removeEventListener('pointermove', handleMove);
    bar.removeEventListener('pointerup', handleUp);
    bar.removeEventListener('pointercancel', handleCancel);
  };
};
