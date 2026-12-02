import type {
  FragmentCssSet,
  FragmentCssSyncPlan,
  ReleaseFragmentCss,
  SplitFragment,
} from './print-fragment.types';

/**
 * Inlining each fragment with its `<style>` puts one copy of the same
 * stylesheet in the document per item — two hundred cells, two hundred copies.
 * The markup differs per item, the CSS does not. So the CSS is lifted out and
 * adopted ONCE per distinct stylesheet, with a reference count: the last item
 * to let go removes it. The reach is the same as before (a `<style>` anywhere
 * in the document is global either way); only the number of copies changes.
 */

/** The attribute that marks the `<style>` elements adopted here. */
export const PRINT_FRAGMENT_STYLE_ATTRIBUTE = 'data-storytype-print-fragment';

const STYLE_TAG = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;

export function splitFragment(html: string): SplitFragment {
  const blocks: string[] = [];
  const body = html.replace(STYLE_TAG, (_whole, content: string) => {
    const css = content.trim();
    if (css) blocks.push(css);
    return '';
  });
  return { css: blocks.join('\n'), body: body.trim() };
}

const adopted = new Map<string, { element: HTMLStyleElement; count: number }>();

/**
 * Puts the stylesheet in `document.head` if it is not there yet, and returns
 * the function that releases it.
 */
export function adoptFragmentCss(css: string): ReleaseFragmentCss {
  if (!css) return () => {};

  const existing = adopted.get(css);
  if (existing) {
    existing.count += 1;
    // Something else emptied the head (a reload, another script, a test): the
    // count is still right, but the stylesheet is gone.
    if (!existing.element.isConnected) document.head.append(existing.element);
  } else {
    const element = document.createElement('style');
    element.setAttribute(PRINT_FRAGMENT_STYLE_ATTRIBUTE, '');
    element.textContent = css;
    document.head.append(element);
    adopted.set(css, { element, count: 1 });
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const entry = adopted.get(css);
    if (!entry) return;
    entry.count -= 1;
    if (entry.count > 0) return;
    entry.element.remove();
    adopted.delete(css);
  };
}

/**
 * The difference between the stylesheets held and those wanted now. Pure: no
 * document involved, so it is the part of a `sync` that is tested on its own.
 * Empty strings are skipped, repeats count once.
 */
export function planFragmentCssSync(
  held: Iterable<string>,
  wanted: Iterable<string>
): FragmentCssSyncPlan {
  const heldSet = new Set(held);
  const wantedSet = new Set([...wanted].filter(Boolean));
  return {
    adopt: [...wantedSet].filter(css => !heldSet.has(css)),
    release: [...heldSet].filter(css => !wantedSet.has(css)),
  };
}

export function createFragmentCssSet(): FragmentCssSet {
  const held = new Map<string, ReleaseFragmentCss>();

  function sync(styles: Iterable<string>): void {
    const plan = planFragmentCssSync(held.keys(), styles);
    for (const css of plan.release) {
      held.get(css)?.();
      held.delete(css);
    }
    for (const css of plan.adopt) held.set(css, adoptFragmentCss(css));
  }

  return { sync, releaseAll: () => sync([]) };
}
