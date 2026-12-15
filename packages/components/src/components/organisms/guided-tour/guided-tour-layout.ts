import type { GuidedTourBox, GuidedTourLayout, GuidedTourSize } from './GuidedTour.types';

/** The room kept between the balloon and the edges of the screen. */
export const TOUR_MARGIN = 16;
/** How far the lit area goes past the target. */
export const TOUR_PADDING = 8;
/** The gap between the lit area and the balloon. */
export const TOUR_GAP = 12;

/** `document.querySelector` that finds nothing, rather than throwing, for a selector that does not parse. */
export function queryTourElement(
  selector: string,
  root: ParentNode = document
): HTMLElement | null {
  try {
    return root.querySelector<HTMLElement>(selector);
  } catch {
    return null;
  }
}

/**
 * The heading of the section the element opens: the heading right before it,
 * past up to two paragraphs (a subtitle, an intro). Lit with the target, so the
 * person sees which section the area belongs to.
 */
export function sectionHeadingOf(element: Element): Element | null {
  let sibling = element.previousElementSibling;
  for (let seen = 0; sibling && seen < 3; seen++) {
    if (/^H[1-6]$/.test(sibling.tagName) || sibling.getAttribute('role') === 'heading') {
      return sibling;
    }
    if (sibling.tagName !== 'P') return null;
    sibling = sibling.previousElementSibling;
  }
  return null;
}

/** The smallest box around all the boxes. */
export function unionOfBoxes(boxes: readonly GuidedTourBox[]): GuidedTourBox {
  const top = Math.min(...boxes.map(b => b.top));
  const left = Math.min(...boxes.map(b => b.left));
  const bottom = Math.max(...boxes.map(b => b.top + b.height));
  const right = Math.max(...boxes.map(b => b.left + b.width));
  return { top, left, width: right - left, height: bottom - top };
}

/** The balloon in the middle of the screen, with nothing lit. */
export function centerTheBalloon(
  balloon: GuidedTourSize,
  viewport: GuidedTourSize
): GuidedTourLayout {
  return {
    spotlight: null,
    balloon: {
      top: Math.max(TOUR_MARGIN, (viewport.height - balloon.height) / 2),
      left: Math.max(TOUR_MARGIN, (viewport.width - balloon.width) / 2),
    },
  };
}

/**
 * The lit area around the target and the balloon next to it: below when it
 * fits, above when it does not, and at the foot of the screen, over the end of
 * a tall target, when neither does. `topInset` is the bottom of a fixed header,
 * which the lit area never goes under.
 */
export function placeAroundTheTarget(
  target: GuidedTourBox,
  balloon: GuidedTourSize,
  viewport: GuidedTourSize,
  topInset = 0
): GuidedTourLayout {
  const top = Math.max(target.top - TOUR_PADDING, topInset + 4);
  let bottom = Math.min(target.top + target.height + TOUR_PADDING, viewport.height - 4);
  let balloonTop: number;
  if (viewport.height - bottom >= balloon.height + TOUR_MARGIN) {
    balloonTop = bottom + TOUR_GAP;
  } else if (top - topInset >= balloon.height + TOUR_MARGIN) {
    balloonTop = top - balloon.height - TOUR_GAP;
  } else {
    balloonTop = viewport.height - balloon.height - TOUR_MARGIN;
    bottom = Math.max(top + 40, balloonTop - TOUR_GAP);
  }
  const left = Math.max(4, target.left - TOUR_PADDING);
  const right = Math.min(viewport.width - 4, target.left + target.width + TOUR_PADDING);
  const balloonLeft = Math.min(
    Math.max(TOUR_MARGIN, target.left),
    viewport.width - balloon.width - TOUR_MARGIN
  );
  return {
    spotlight: { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) },
    balloon: { top: Math.max(TOUR_MARGIN, balloonTop), left: Math.max(TOUR_MARGIN, balloonLeft) },
  };
}

/**
 * Whether the target must be scrolled to: it is not wholly on screen below the
 * header, or it leaves no room for the balloon above or below it.
 */
export function targetNeedsScrolling(
  target: GuidedTourBox,
  balloon: GuidedTourSize,
  viewport: GuidedTourSize,
  topInset = 0
): boolean {
  const top = target.top - TOUR_PADDING;
  const bottom = target.top + target.height + TOUR_PADDING;
  if (top < topInset || bottom > viewport.height) return true;
  const room = balloon.height + TOUR_MARGIN + TOUR_GAP;
  return viewport.height - bottom < room && top - topInset < room;
}

/** The bottom of a header fixed at the top, or zero when there is none (or the target is in it). */
export function fixedHeaderBottom(selector: string | undefined, target: Element | null): number {
  if (!selector) return 0;
  const header = queryTourElement(selector);
  if (!header || (target && header.contains(target))) return 0;
  const { position } = getComputedStyle(header);
  if (position !== 'fixed' && position !== 'sticky') return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

/**
 * The element of the selector, as soon as it shows up: a screen may still be
 * loading, a menu still opening. `null` once the time is up.
 */
export function waitForTourElement(selector: string, timeout: number): Promise<HTMLElement | null> {
  const found = queryTourElement(selector);
  if (found || timeout <= 0 || typeof MutationObserver === 'undefined') {
    return Promise.resolve(found);
  }
  return new Promise(resolve => {
    const finish = (element: HTMLElement | null) => {
      observer.disconnect();
      clearTimeout(timer);
      resolve(element);
    };
    const observer = new MutationObserver(() => {
      const element = queryTourElement(selector);
      if (element) finish(element);
    });
    const timer = setTimeout(() => finish(queryTourElement(selector)), timeout);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  });
}

/** Whether the element is drawn: one hidden on this screen size (`display: none`) is not. */
export function isTourElementShown(element: Element): boolean {
  const check = (element as Element & { checkVisibility?: () => boolean }).checkVisibility;
  return typeof check === 'function' ? check.call(element) : true;
}
