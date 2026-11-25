import type { FlipBookEmits, FlipBookModels, FlipBookProps, FlipBookType } from './FlipBook.types';

/** A sample portrait page: paper with a frame and a big number, as SVG. */
const pageSvg = (number: number, width: number, height: number) => {
  const hue = (number * 67) % 360;
  const margin = Math.round(width * 0.047);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="hsl(${hue}, 60%, 94%)"/>`,
    `<rect x="${margin}" y="${margin}" width="${width - margin * 2}" height="${height - margin * 2}" rx="6" fill="none" stroke="hsl(${hue}, 45%, 55%)" stroke-width="3"/>`,
    `<text x="${width / 2}" y="${Math.round(height * 0.625)}" font-family="sans-serif" font-size="${Math.round(width * 0.53)}" font-weight="700" text-anchor="middle" fill="hsl(${hue}, 50%, 32%)">${number}</text>`,
    '</svg>',
  ].join('');
};

/** Pages numbered from 1, as SVG data URLs (300 × 400 by default). */
export const generateNumberedPages = (
  count: number,
  width = 300,
  height = 400
): readonly string[] =>
  Array.from(
    { length: count },
    (_, i) => `data:image/svg+xml,${encodeURIComponent(pageSvg(i + 1, width, height))}`
  );

/** Five numbered pages, open on the first; how many open depends on the width. */
export const flipBookMock: FlipBookProps = {
  pages: generateNumberedPages(5),
  page: 0,
};

/** One page open at a time. */
export const flipBookOnePageMock: FlipBookProps = { ...flipBookMock, openPages: 1 };

/** Six portrait pages, two open side by side, in pairs from the first. */
export const flipBookTwoPagesMock: FlipBookProps = {
  pages: generateNumberedPages(6, 420, 600),
  page: 0,
  openPages: 2,
  cover: false,
};

/** Six portrait pages, two open, the first alone on the right as a cover. */
export const flipBookTwoPagesWithCoverMock: FlipBookProps = {
  ...flipBookTwoPagesMock,
  cover: true,
};

/** Five landscape sheets bound at the top, like a notepad: one open at a time. */
export const flipBookTopMock: FlipBookProps = {
  pages: generateNumberedPages(5, 400, 300),
  page: 0,
  binding: 'top',
  openPages: 1,
};

/** Six landscape sheets bound at the top, two open like a wall calendar, the first alone as a cover. */
export const flipBookTopTwoPagesMock: FlipBookProps = {
  pages: generateNumberedPages(6, 400, 300),
  page: 0,
  binding: 'top',
  openPages: 2,
  cover: true,
};

export const generateMockData = (): FlipBookType => {
  const props: FlipBookProps = { ...flipBookMock, pages: generateNumberedPages(5) };
  const models: FlipBookModels = {};
  const emits: FlipBookEmits = {} as FlipBookEmits;

  return { props, models, emits } satisfies FlipBookType as FlipBookType;
};
