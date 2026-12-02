import { afterEach, describe, expect, it } from 'vitest';
import {
  adoptFragmentCss,
  createFragmentCssSet,
  PRINT_FRAGMENT_STYLE_ATTRIBUTE,
  planFragmentCssSync,
  splitFragment,
} from './print-fragment';

const adopted = () => document.head.querySelectorAll(`[${PRINT_FRAGMENT_STYLE_ATTRIBUTE}]`);

afterEach(() => {
  for (const element of adopted()) element.remove();
});

describe('splitFragment — the CSS travels once, the markup per item', () => {
  it('separates the style blocks from the body', () => {
    expect(splitFragment('<style>.a{color:red}</style><article class="a">x</article>')).toEqual({
      css: '.a{color:red}',
      body: '<article class="a">x</article>',
    });
  });

  it('joins several style blocks and keeps the rest in order', () => {
    expect(splitFragment('<style>a{}</style><p>1</p><style>b{}</style><p>2</p>')).toEqual({
      css: 'a{}\nb{}',
      body: '<p>1</p><p>2</p>',
    });
  });

  it('handles a fragment with no style, and an empty one', () => {
    expect(splitFragment('<article>x</article>')).toEqual({
      css: '',
      body: '<article>x</article>',
    });
    expect(splitFragment('')).toEqual({ css: '', body: '' });
  });

  it('tolerates attributes and newlines in the style tag, and drops empty blocks', () => {
    expect(splitFragment('<style type="text/css">\n.a{}\n</style>\n<p>x</p>').css).toBe('.a{}');
    expect(splitFragment('<style> </style><p>x</p>')).toEqual({ css: '', body: '<p>x</p>' });
  });
});

describe('adoptFragmentCss — one stylesheet in the document, however many items use it', () => {
  const css = '.demo{color:red}';

  it('inserts the stylesheet once and keeps it while anyone uses it', () => {
    const first = adoptFragmentCss(css);
    const second = adoptFragmentCss(css);
    expect(adopted()).toHaveLength(1);
    expect(adopted()[0]?.textContent).toBe(css);

    first();
    expect(adopted()).toHaveLength(1);
    second();
    expect(adopted()).toHaveLength(0);
  });

  it('keeps different stylesheets side by side', () => {
    const releases = [adoptFragmentCss(css), adoptFragmentCss('.other{color:blue}')];
    expect(adopted()).toHaveLength(2);
    for (const release of releases) release();
  });

  it('adopts nothing for empty css, and releasing twice is harmless', () => {
    const release = adoptFragmentCss('');
    expect(adopted()).toHaveLength(0);
    release();
    release();
  });

  it('releasing twice does not take away a stylesheet someone else still uses', () => {
    const first = adoptFragmentCss(css);
    const second = adoptFragmentCss(css);
    first();
    first();
    expect(adopted()).toHaveLength(1);
    second();
  });

  it('brings a released stylesheet back when it is adopted again', () => {
    adoptFragmentCss(css)();
    const release = adoptFragmentCss(css);
    expect(adopted()).toHaveLength(1);
    release();
  });

  it('puts the stylesheet back if something removed it from the head while in use', () => {
    const first = adoptFragmentCss(css);
    for (const element of adopted()) element.remove();
    const second = adoptFragmentCss(css);
    expect(adopted()).toHaveLength(1);
    first();
    second();
    expect(adopted()).toHaveLength(0);
  });
});

describe('createFragmentCssSet — the stylesheets one owner (a sheet, a list) needs right now', () => {
  it('adopts what is new, keeps what stays, and releases what is gone', () => {
    const set = createFragmentCssSet();
    set.sync(['.a{}', '.b{}']);
    expect([...adopted()].map(e => e.textContent)).toEqual(['.a{}', '.b{}']);
    set.sync(['.b{}', '.c{}', '']);
    expect([...adopted()].map(e => e.textContent)).toEqual(['.b{}', '.c{}']);
    set.releaseAll();
    expect(adopted()).toHaveLength(0);
  });

  it('shares a stylesheet with other owners: releasing one set leaves it to the other', () => {
    const sheet = createFragmentCssSet();
    const list = createFragmentCssSet();
    sheet.sync(['.a{}']);
    list.sync(['.a{}', '.a{}']);
    expect(adopted()).toHaveLength(1);
    sheet.releaseAll();
    expect(adopted()).toHaveLength(1);
    list.releaseAll();
    expect(adopted()).toHaveLength(0);
  });

  it('can be synced again after releaseAll', () => {
    const set = createFragmentCssSet();
    set.sync(['.a{}']);
    set.releaseAll();
    set.sync(['.a{}']);
    expect(adopted()).toHaveLength(1);
    set.releaseAll();
  });
});

describe('planFragmentCssSync — which stylesheets to adopt and which to release', () => {
  it('adopts what is wanted and not held, releases what is held and not wanted', () => {
    expect(planFragmentCssSync(['.a{}', '.b{}'], ['.b{}', '.c{}'])).toEqual({
      adopt: ['.c{}'],
      release: ['.a{}'],
    });
  });

  it('skips empty and repeated styles', () => {
    expect(planFragmentCssSync([], ['', '.a{}', '.a{}'])).toEqual({ adopt: ['.a{}'], release: [] });
  });

  it('releases everything when nothing is wanted, and does nothing when nothing changes', () => {
    expect(planFragmentCssSync(['.a{}'], [])).toEqual({ adopt: [], release: ['.a{}'] });
    expect(planFragmentCssSync(['.a{}'], ['.a{}'])).toEqual({ adopt: [], release: [] });
  });
});
