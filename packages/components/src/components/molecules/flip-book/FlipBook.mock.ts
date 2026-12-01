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

/*
 * Sample publications, drawn as SVG data URLs: what the book is for, with
 * invented content (no brand, place or person here exists). Each page is
 * built from a few small drawing helpers.
 */

const SERIF = 'Georgia, &quot;Iowan Old Style&quot;, serif';
const SANS = 'system-ui, -apple-system, &quot;Segoe UI&quot;, sans-serif';
const HAND = '&quot;Bradley Hand&quot;, &quot;Segoe Print&quot;, cursive';

interface TextStyle {
  readonly size: number;
  readonly fill: string;
  readonly weight?: number;
  readonly family?: string;
  readonly anchor?: 'start' | 'middle' | 'end';
  readonly spacing?: number;
  readonly italic?: boolean;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** An SVG page as a data URL. */
const page = (width: number, height: number, body: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`
  )}`;

/** One line of text, or several, one under the other. */
const text = (x: number, y: number, content: string | readonly string[], style: TextStyle) => {
  const rows = typeof content === 'string' ? [content] : content;
  const leading = Math.round(style.size * 1.35);
  return rows
    .map(
      (row, i) =>
        `<text x="${x}" y="${y + i * leading}" font-family="${style.family ?? SANS}" font-size="${style.size}" font-weight="${style.weight ?? 400}"${style.italic ? ' font-style="italic"' : ''} fill="${style.fill}" text-anchor="${style.anchor ?? 'start'}" letter-spacing="${style.spacing ?? 0}">${escapeXml(row)}</text>`
    )
    .join('');
};

/** Grey bars that read as body copy from afar. */
const copy = (x: number, y: number, width: number, rows: number, fill = '#cfd3dc', gap = 11) =>
  Array.from({ length: rows }, (_, i) => {
    const last = i === rows - 1;
    const w = last ? width * 0.55 : width * (0.86 + ((i * 37) % 14) / 100);
    return `<rect x="${x}" y="${y + i * gap}" width="${Math.round(Math.min(w, width))}" height="4" rx="2" fill="${fill}"/>`;
  }).join('');

/** The page number, at the foot of the page. */
const folio = (n: number, width: number, height: number, fill = '#8a8f9c') =>
  text(width / 2, height - 18, String(n), { size: 11, fill, anchor: 'middle', family: SERIF });

/** A picture book, portrait: a cat who keeps a lighthouse. Cover, six pages, back cover. */
export function pictureBookPages(width = 300, height = 400): readonly string[] {
  const sky = (top: string, bottom: string) =>
    `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>`;
  const sea = (y: number, fill: string) =>
    `<path d="M0 ${y} q ${width / 8} -10 ${width / 4} 0 t ${width / 4} 0 t ${width / 4} 0 t ${width / 4} 0 V ${height} H 0 Z" fill="${fill}"/>`;
  const lighthouse = (x: number, base: number, scale: number, light: boolean) => {
    const w = 26 * scale;
    const h = 120 * scale;
    return [
      light
        ? `<polygon points="${x},${base - h + 6 * scale} ${x - 150 * scale},${base - h - 40 * scale} ${x - 150 * scale},${base - h + 50 * scale}" fill="#fde68a" opacity="0.35"/>`
        : '',
      `<polygon points="${x - w / 2},${base} ${x + w / 2},${base} ${x + w / 3},${base - h} ${x - w / 3},${base - h}" fill="#f8fafc"/>`,
      `<rect x="${x - w / 2}" y="${base - h * 0.55}" width="${w}" height="${10 * scale}" fill="#dc2626"/>`,
      `<rect x="${x - w / 2}" y="${base - h * 0.3}" width="${w}" height="${10 * scale}" fill="#dc2626"/>`,
      `<rect x="${x - w / 2.4}" y="${base - h - 14 * scale}" width="${w / 1.2}" height="${14 * scale}" fill="${light ? '#fde68a' : '#94a3b8'}"/>`,
      `<polygon points="${x - w / 2},${base - h - 14 * scale} ${x + w / 2},${base - h - 14 * scale} ${x},${base - h - 30 * scale}" fill="#1e293b"/>`,
    ].join('');
  };
  const cat = (x: number, y: number, s: number, fill = '#0f172a') =>
    `<g fill="${fill}"><ellipse cx="${x}" cy="${y}" rx="${14 * s}" ry="${10 * s}"/><circle cx="${x + 12 * s}" cy="${y - 10 * s}" r="${7 * s}"/><polygon points="${x + 7 * s},${y - 15 * s} ${x + 9 * s},${y - 23 * s} ${x + 12 * s},${y - 16 * s}"/><polygon points="${x + 13 * s},${y - 16 * s} ${x + 17 * s},${y - 23 * s} ${x + 18 * s},${y - 14 * s}"/><path d="M${x - 13 * s} ${y} q ${-12 * s} ${-4 * s} ${-8 * s} ${-18 * s}" stroke="${fill}" stroke-width="${3 * s}" fill="none" stroke-linecap="round"/></g>`;
  const scene = (body: string, lines: readonly string[], n: number) =>
    page(
      width,
      height,
      [
        `<rect width="${width}" height="${height}" fill="#fffaf0"/>`,
        `<svg x="16" y="16" width="${width - 32}" height="${height * 0.6}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice"><rect width="${width}" height="${height}" fill="url(#s)"/>${body}</svg>`,
        text(24, height * 0.6 + 52, lines, { size: 15, fill: '#3b2f2f', family: SERIF }),
        folio(n, width, height),
      ].join('')
    );
  const story: readonly { body: string; lines: readonly string[] }[] = [
    {
      body:
        sky('#fcd9b8', '#fbe8d3') +
        sea(height * 0.7, '#7dd3fc') +
        lighthouse(width * 0.7, height * 0.72, 1.6, false) +
        cat(width * 0.3, height * 0.66, 2),
      lines: ['Every evening, Juniper the cat', 'climbed the hundred steps', 'to the lamp.'],
    },
    {
      body:
        sky('#bae6fd', '#e0f2fe') +
        sea(height * 0.62, '#38bdf8') +
        `<path d="M${width * 0.2} ${height * 0.6} h ${width * 0.3} l -20 22 h ${-width * 0.24} Z" fill="#7c2d12"/><polygon points="${width * 0.33},${height * 0.6} ${width * 0.33},${height * 0.4} ${width * 0.45},${height * 0.58}" fill="#fff"/>`,
      lines: ['She counted the ships', 'the way other cats', 'count mice.'],
    },
    {
      body:
        sky('#cbd5e1', '#e2e8f0') +
        `<rect y="${height * 0.35}" width="${width}" height="${height * 0.35}" fill="#f1f5f9" opacity="0.8"/>` +
        sea(height * 0.72, '#64748b') +
        lighthouse(width * 0.5, height * 0.74, 1.4, false),
      lines: ['One night the fog rolled in,', 'thick as a winter scarf.'],
    },
    {
      body:
        sky('#1e293b', '#334155') +
        lighthouse(width * 0.5, height * 0.95, 2.4, true) +
        cat(width * 0.55, height * 0.42, 1.4, '#fde68a'),
      lines: ['The lamp flickered. Juniper', 'pressed the switch', 'with her nose.'],
    },
    {
      body:
        sky('#0f172a', '#1e3a5f') +
        sea(height * 0.66, '#1e40af') +
        `<path d="M${width * 0.12} ${height * 0.64} h ${width * 0.22} l -14 16 h ${-width * 0.18} Z" fill="#fde68a"/>` +
        lighthouse(width * 0.82, height * 0.68, 1.3, true),
      lines: ['Far away, a little boat', 'turned towards the light.'],
    },
    {
      body:
        sky('#fde68a', '#fef3c7') +
        `<circle cx="${width * 0.75}" cy="${height * 0.25}" r="${width * 0.12}" fill="#fb923c"/>` +
        sea(height * 0.68, '#7dd3fc') +
        cat(width * 0.45, height * 0.64, 2.2),
      lines: ['By morning, the sailors', 'knew whom to thank.'],
    },
  ];
  const cover = page(
    width,
    height,
    [
      sky('#0f172a', '#1e3a5f'),
      `<rect width="${width}" height="${height}" fill="url(#s)"/>`,
      `<circle cx="${width * 0.78}" cy="${height * 0.16}" r="18" fill="#fef3c7"/>`,
      lighthouse(width * 0.7, height * 0.88, 1.3, true),
      sea(height * 0.86, '#1e40af'),
      cat(width * 0.32, height * 0.83, 2, '#fde68a'),
      text(width / 2, 70, ['The', 'Lighthouse Cat'], {
        size: 30,
        fill: '#fef3c7',
        family: SERIF,
        anchor: 'middle',
        weight: 700,
      }),
      text(width / 2, 140, 'A bedtime story', {
        size: 13,
        fill: '#bfdbfe',
        family: SERIF,
        anchor: 'middle',
        italic: true,
      }),
    ].join('')
  );
  const back = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#1e3a5f"/>`,
      cat(width / 2, height / 2, 2.4, '#fde68a'),
      text(width / 2, height / 2 + 70, 'The End', {
        size: 22,
        fill: '#fef3c7',
        family: SERIF,
        anchor: 'middle',
        italic: true,
      }),
    ].join('')
  );
  return [cover, ...story.map((s, i) => scene(s.body, s.lines, i + 1)), back];
}

/** A travel magazine, portrait: a cover, two spreads and the back cover. */
export function magazinePages(width = 420, height = 560): readonly string[] {
  const photo = (x: number, y: number, w: number, h: number, hue: number) =>
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="p${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},70%,78%)"/><stop offset="1" stop-color="hsl(${hue + 20},60%,55%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#p${hue})"/><circle cx="72" cy="28" r="9" fill="#fff7ed" opacity="0.9"/><path d="M0 70 Q 20 55 40 66 T 80 60 T 100 64 V100 H0Z" fill="hsl(${hue + 120},35%,32%)"/><path d="M0 82 Q 25 76 50 82 T 100 80 V100 H0Z" fill="hsl(${hue + 10},55%,40%)"/></svg>`;
  const cover = page(
    width,
    height,
    [
      photo(0, 0, width, height, 190),
      text(26, 78, 'SALTLINE', { size: 64, fill: '#ffffff', weight: 800, spacing: -2 }),
      text(28, 104, 'No. 12 · Islands issue', {
        size: 13,
        fill: '#ecfeff',
        weight: 600,
        spacing: 1,
      }),
      `<rect x="26" y="${height - 180}" width="230" height="4" fill="#fde047"/>`,
      text(26, height - 150, ['48 hours in', 'the outer isles'], {
        size: 28,
        fill: '#ffffff',
        weight: 800,
      }),
      text(26, height - 70, ['The last ferry captain', 'Tide tables, reinvented'], {
        size: 14,
        fill: '#ecfeff',
        weight: 600,
      }),
    ].join('')
  );
  const feature = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
      text(28, 60, 'TRAVEL', { size: 11, fill: '#0e7490', weight: 700, spacing: 2 }),
      text(28, 100, ['48 hours in', 'the outer isles'], {
        size: 32,
        fill: '#0f172a',
        weight: 800,
        family: SERIF,
      }),
      text(28, 190, ['Two ferries, one bicycle and a map', 'drawn on a napkin.'], {
        size: 14,
        fill: '#475569',
        italic: true,
        family: SERIF,
      }),
      copy(28, 240, 170, 22),
      copy(218, 240, 170, 22),
      text(28, 500, 'Words by M. Arden', { size: 11, fill: '#64748b' }),
      folio(3, width, height),
    ].join('')
  );
  const opener = page(
    width,
    height,
    [
      photo(0, 0, width, height * 0.78, 165),
      `<rect y="${height * 0.78}" width="${width}" height="${height * 0.22}" fill="#0f172a"/>`,
      text(28, height * 0.78 + 40, 'The harbour at dawn, before the first ferry.', {
        size: 13,
        fill: '#e2e8f0',
        italic: true,
        family: SERIF,
      }),
      folio(2, width, height, '#94a3b8'),
    ].join('')
  );
  const quote = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
      copy(28, 50, 170, 14),
      copy(218, 50, 170, 14),
      `<rect x="28" y="230" width="4" height="96" fill="#0e7490"/>`,
      text(
        46,
        258,
        ['“On the islands, the timetable', 'is a suggestion and the tide', 'is the law.”'],
        { size: 19, fill: '#0f172a', family: SERIF, italic: true }
      ),
      copy(28, 360, 170, 12),
      copy(218, 360, 170, 12),
      folio(4, width, height),
    ].join('')
  );
  const grid = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
      photo(28, 40, 176, 220, 200),
      photo(216, 40, 176, 220, 30),
      photo(28, 272, 364, 200, 175),
      text(28, 500, 'Clockwise: the lighthouse road, a fig tree, the outer harbour.', {
        size: 11,
        fill: '#64748b',
      }),
      folio(5, width, height),
    ].join('')
  );
  const back = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#0b1220"/>`,
      `<circle cx="${width * 0.78}" cy="120" r="40" fill="#e0e7ff" opacity="0.9"/>`,
      `<rect x="0" y="${height * 0.58}" width="${width}" height="6" fill="#334155"/>`,
      Array.from(
        { length: 7 },
        (_, i) =>
          `<rect x="${40 + i * 50}" y="${height * 0.58 - 34}" width="44" height="30" rx="4" fill="#1d4ed8"/><rect x="${48 + i * 50}" y="${height * 0.58 - 26}" width="12" height="9" fill="#fde68a"/><rect x="${66 + i * 50}" y="${height * 0.58 - 26}" width="12" height="9" fill="#fde68a"/>`
      ).join(''),
      text(28, height - 130, ['Sleep through', 'the coastline.'], {
        size: 30,
        fill: '#e0e7ff',
        weight: 800,
      }),
      text(28, height - 50, 'VANTOR RAIL · Night trains across the coast', {
        size: 12,
        fill: '#93c5fd',
        weight: 600,
        spacing: 1,
      }),
    ].join('')
  );
  return [cover, opener, feature, quote, grid, back];
}

/** A product catalogue, portrait: solar lamps, two to a page. */
export function cataloguePages(width = 420, height = 560): readonly string[] {
  const ink = '#1c1917';
  const amber = '#b45309';
  const lamp = (cx: number, cy: number, kind: number) => {
    const shade = ['#fde68a', '#fed7aa', '#fef3c7', '#fcd34d'][kind % 4];
    return [
      `<ellipse cx="${cx}" cy="${cy + 70}" rx="46" ry="8" fill="#e7e5e4"/>`,
      kind % 2 === 0
        ? `<rect x="${cx - 4}" y="${cy}" width="8" height="70" fill="${ink}"/><path d="M${cx - 44} ${cy} Q ${cx} ${cy - 70} ${cx + 44} ${cy} Z" fill="${shade}"/>`
        : `<rect x="${cx - 30}" y="${cy - 40}" width="60" height="100" rx="30" fill="${shade}"/><rect x="${cx - 30}" y="${cy - 40}" width="60" height="100" rx="30" fill="none" stroke="${ink}" stroke-width="3"/><rect x="${cx - 14}" y="${cy - 58}" width="28" height="18" rx="6" fill="${ink}"/>`,
      `<circle cx="${cx}" cy="${cy + 4}" r="10" fill="#ffffff" opacity="0.8"/>`,
    ].join('');
  };
  const product = (y: number, name: string, price: string, note: string, kind: number) =>
    [
      `<rect x="24" y="${y}" width="${width - 48}" height="230" rx="16" fill="#fafaf9"/>`,
      lamp(110, y + 110, kind),
      text(200, y + 70, name, { size: 22, fill: ink, weight: 700 }),
      text(200, y + 96, note, { size: 12, fill: '#78716c' }),
      copy(200, y + 120, 170, 4, '#d6d3d1'),
      `<rect x="200" y="${y + 172}" width="92" height="34" rx="17" fill="${amber}"/>`,
      text(246, y + 194, price, { size: 14, fill: '#ffffff', weight: 700, anchor: 'middle' }),
    ].join('');
  const cover = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="${ink}"/>`,
      `<circle cx="${width / 2}" cy="${height * 0.42}" r="150" fill="#b45309" opacity="0.25"/>`,
      `<circle cx="${width / 2}" cy="${height * 0.42}" r="96" fill="#fde68a" opacity="0.9"/>`,
      text(width / 2, 70, 'LUMORA', {
        size: 26,
        fill: '#fde68a',
        weight: 800,
        spacing: 6,
        anchor: 'middle',
      }),
      text(width / 2, height - 110, 'Autumn collection', {
        size: 30,
        fill: '#fafaf9',
        weight: 700,
        anchor: 'middle',
        family: SERIF,
      }),
      text(width / 2, height - 78, 'Solar lamps for long evenings', {
        size: 14,
        fill: '#d6d3d1',
        anchor: 'middle',
      }),
    ].join('')
  );
  const pages = [
    ['Halo', '€ 89', 'Table lamp · 9 h of light', 0, 'Ember', '€ 64', 'Lantern · warm white', 1],
    ['Dune', '€ 120', 'Floor lamp · dimmable', 2, 'Moth', '€ 39', 'Pocket lantern · USB-C', 3],
    ['Tern', '€ 75', 'Wall lamp · motion sensor', 0, 'Kiln', '€ 99', 'Lantern · amber glass', 1],
  ] as const;
  const inner = pages.map(([a, ap, an, ak, b, bp, bn, bk], i) =>
    page(
      width,
      height,
      [
        `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
        product(30, a, ap, an, ak),
        product(276, b, bp, bn, bk),
        folio(i + 1, width, height),
      ].join('')
    )
  );
  return [cover, ...inner];
}

/** A café menu, portrait, on cream paper. */
export function menuPages(width = 360, height = 520): readonly string[] {
  const plum = '#7e22ce';
  const paper = '#fbf7f0';
  const section = (title: string, items: readonly (readonly [string, string, string])[]) =>
    page(
      width,
      height,
      [
        `<rect width="${width}" height="${height}" fill="${paper}"/>`,
        `<rect x="14" y="14" width="${width - 28}" height="${height - 28}" fill="none" stroke="${plum}" stroke-width="1" opacity="0.4"/>`,
        text(width / 2, 72, title, {
          size: 28,
          fill: plum,
          family: SERIF,
          anchor: 'middle',
          italic: true,
        }),
        `<path d="M${width / 2 - 40} 88 h 80" stroke="${plum}" stroke-width="1"/>`,
        ...items.map(([name, note, price], i) => {
          const y = 140 + i * 66;
          return [
            text(36, y, name, { size: 16, fill: '#1f1630', family: SERIF, weight: 700 }),
            `<path d="M${36 + name.length * 8.6} ${y - 4} H ${width - 78}" stroke="#c4b5d6" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/>`,
            text(width - 36, y, price, { size: 15, fill: plum, family: SERIF, anchor: 'end' }),
            text(36, y + 20, note, { size: 12, fill: '#6b5b7b', family: SERIF, italic: true }),
          ].join('');
        }),
      ].join('')
    );
  const cover = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#2e1065"/>`,
      `<rect x="14" y="14" width="${width - 28}" height="${height - 28}" fill="none" stroke="#f3e8ff" stroke-width="1" opacity="0.5"/>`,
      `<circle cx="${width / 2}" cy="${height * 0.38}" r="54" fill="none" stroke="#f3e8ff" stroke-width="2"/>`,
      text(width / 2, height * 0.38 + 18, 'B', {
        size: 54,
        fill: '#f3e8ff',
        family: SERIF,
        anchor: 'middle',
        weight: 700,
      }),
      text(width / 2, height * 0.62, 'Bramble & Co.', {
        size: 30,
        fill: '#f3e8ff',
        family: SERIF,
        anchor: 'middle',
        italic: true,
      }),
      text(width / 2, height * 0.62 + 30, 'Books · coffee · cake', {
        size: 13,
        fill: '#d8b4fe',
        anchor: 'middle',
        spacing: 2,
      }),
    ].join('')
  );
  return [
    cover,
    section('Coffee', [
      ['Espresso', 'Single origin, roasted on Tuesdays', '2.40'],
      ['Flat white', 'Double shot, silky milk', '3.60'],
      ['Cardamom latte', 'With a whisper of honey', '4.10'],
      ['Cold brew', 'Steeped for eighteen hours', '3.90'],
      ['Hot chocolate', 'Dark, thick, unapologetic', '3.80'],
    ]),
    section('Cakes', [
      ['Bramble crumble', 'Blackberries, oats, cream', '4.50'],
      ['Lemon drizzle', 'The one everybody asks for', '3.90'],
      ['Carrot & walnut', 'With orange cream cheese', '4.20'],
      ['Almond tart', 'Gluten free, still a tart', '4.40'],
      ['Scone', 'Clotted cream and jam, in that order', '3.20'],
    ]),
    section('Shelf picks', [
      ['The Quiet Harbour', 'A novel for rainy afternoons', '14.00'],
      ['Notes from a Kitchen', 'Recipes and small disasters', '22.00'],
      ['Moth & Lantern', 'Poems, slim and luminous', '11.50'],
      ['A Year of Bread', 'Fifty-two loaves, one oven', '19.00'],
      ['Little Owl Counts', 'For readers aged three and up', '8.50'],
    ]),
  ];
}

const MONTHS = ['January', 'February', 'March', 'April'] as const;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/**
 * A wall calendar, landscape, to bind at the top: a cover, then for each month
 * its picture (above) and its grid of days (below).
 */
export function calendarPages(width = 480, height = 320, year = 2027): readonly string[] {
  const night = (hue: number, n: number) =>
    page(
      width,
      height,
      [
        `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,14%)"/><stop offset="1" stop-color="hsl(${hue + 30},45%,30%)"/></linearGradient></defs>`,
        `<rect width="${width}" height="${height}" fill="url(#n)"/>`,
        ...Array.from(
          { length: 24 },
          (_, i) =>
            `<circle cx="${(i * 97) % width}" cy="${(i * 53) % (height * 0.5)}" r="${1 + (i % 2)}" fill="#e0e7ff" opacity="0.8"/>`
        ),
        `<circle cx="${width * (0.2 + n * 0.18)}" cy="${height * 0.22}" r="20" fill="#f8fafc"/>`,
        `<path d="M0 ${height * 0.72} Q ${width * 0.25} ${height * 0.6} ${width * 0.5} ${height * 0.7} T ${width} ${height * 0.66} V ${height} H 0Z" fill="hsl(${hue + 10},35%,10%)"/>`,
        `<rect x="0" y="${height * 0.74}" width="${width}" height="4" fill="#475569"/>`,
        ...Array.from(
          { length: 6 },
          (_, i) =>
            `<rect x="${30 + i * 66}" y="${height * 0.74 - 30}" width="60" height="28" rx="5" fill="#1d4ed8"/><rect x="${38 + i * 66}" y="${height * 0.74 - 23}" width="16" height="9" fill="#fde68a"/><rect x="${60 + i * 66}" y="${height * 0.74 - 23}" width="16" height="9" fill="#fde68a"/>`
        ),
        text(width - 24, height - 22, `${MONTHS[n] ?? ''} · the night line`, {
          size: 12,
          fill: '#c7d2fe',
          anchor: 'end',
          italic: true,
          family: SERIF,
        }),
      ].join('')
    );
  const grid = (month: number) => {
    const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cell = (width - 48) / 7;
    const cells = Array.from({ length: days }, (_, i) => {
      const slot = first + i;
      const x = 24 + (slot % 7) * cell + cell - 8;
      const y = 104 + Math.floor(slot / 7) * 34;
      const weekend = slot % 7 >= 5;
      return text(x, y, String(i + 1), {
        size: 15,
        fill: weekend ? '#1d4ed8' : '#0f172a',
        anchor: 'end',
        weight: weekend ? 700 : 400,
      });
    });
    return page(
      width,
      height,
      [
        `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
        text(24, 44, `${MONTHS[month] ?? ''} ${year}`, { size: 24, fill: '#0b1220', weight: 800 }),
        text(width - 24, 44, 'VANTOR RAIL', {
          size: 11,
          fill: '#1d4ed8',
          weight: 700,
          anchor: 'end',
          spacing: 2,
        }),
        ...WEEKDAYS.map((d, i) =>
          text(24 + i * ((width - 48) / 7) + (width - 48) / 7 - 8, 74, d, {
            size: 10,
            fill: '#64748b',
            anchor: 'end',
            weight: 600,
          })
        ),
        `<path d="M24 82 H ${width - 24}" stroke="#e2e8f0"/>`,
        ...cells,
      ].join('')
    );
  };
  const cover = page(
    width,
    height,
    [
      `<rect width="${width}" height="${height}" fill="#0b1220"/>`,
      `<rect x="0" y="${height * 0.66}" width="${width}" height="5" fill="#334155"/>`,
      ...Array.from(
        { length: 7 },
        (_, i) =>
          `<rect x="${20 + i * 66}" y="${height * 0.66 - 32}" width="60" height="30" rx="5" fill="#1d4ed8"/><rect x="${28 + i * 66}" y="${height * 0.66 - 24}" width="16" height="9" fill="#fde68a"/>`
      ),
      text(24, 70, String(year), { size: 56, fill: '#e0e7ff', weight: 800, spacing: -2 }),
      text(24, 100, 'Twelve nights across the coast', {
        size: 15,
        fill: '#93c5fd',
        italic: true,
        family: SERIF,
      }),
      text(24, height - 24, 'VANTOR RAIL', { size: 12, fill: '#e0e7ff', weight: 700, spacing: 3 }),
    ].join('')
  );
  return [cover, ...MONTHS.flatMap((_, m) => [night(220 + m * 12, m), grid(m)])];
}

/** A field notepad, portrait, to bind at the top: ruled pages with handwritten notes. */
export function notepadPages(width = 320, height = 420): readonly string[] {
  const ruled = (notes: readonly string[], date: string) =>
    page(
      width,
      height,
      [
        `<rect width="${width}" height="${height}" fill="#fffdf5"/>`,
        `<rect width="${width}" height="26" fill="#0f766e"/>`,
        ...Array.from(
          { length: 6 },
          (_, i) => `<circle cx="${40 + i * 48}" cy="13" r="5" fill="#ccfbf1"/>`
        ),
        ...Array.from(
          { length: 13 },
          (_, i) =>
            `<path d="M16 ${92 + i * 26} H ${width - 16}" stroke="#bfdbfe" stroke-width="1"/>`
        ),
        `<path d="M48 40 V ${height - 16}" stroke="#fca5a5" stroke-width="1"/>`,
        text(width - 20, 70, date, { size: 15, fill: '#0f766e', family: HAND, anchor: 'end' }),
        // Size 19 gives a 26 px leading: each note sits on its ruled line.
        text(58, 114, notes, { size: 19, fill: '#1e3a8a', family: HAND }),
      ].join('')
    );
  return [
    ruled(
      [
        'Pond A — north edge',
        'pH 7.2 · 14 °C',
        'water clear, two herons',
        'sample 3 taken at 09:40',
      ],
      'Mon 4 Oct'
    ),
    ruled(
      [
        'Pond B — after the rain',
        'pH 6.8 · 12 °C',
        'cloudy, reeds flattened',
        'sensor 7 needs a clean',
      ],
      'Tue 5 Oct'
    ),
    ruled(
      ['Stream crossing', 'flow up since Monday', 'pH 7.0 · 11 °C', 'frog spawn by the bridge!'],
      'Wed 6 Oct'
    ),
    ruled(
      [
        'Summary for the week',
        '• all sites within range',
        '• replace sensor 7',
        '• order more sample jars',
      ],
      'Fri 8 Oct'
    ),
  ];
}

/** A picture book, one page at a time on a narrow screen and two on a wide one. */
export const flipBookPictureBookMock: FlipBookProps = { pages: pictureBookPages(), page: 0 };

/** A magazine, two pages open, the cover alone. */
export const flipBookMagazineMock: FlipBookProps = {
  pages: magazinePages(),
  page: 0,
  openPages: 2,
  cover: true,
};

/** A product catalogue, two pages open, the cover alone. */
export const flipBookCatalogueMock: FlipBookProps = {
  pages: cataloguePages(),
  page: 0,
  openPages: 2,
  cover: true,
};

/** A café menu, one page at a time, with a softer turn. */
export const flipBookMenuMock: FlipBookProps = {
  pages: menuPages(),
  page: 0,
  openPages: 1,
  gloss: 0.3,
};

/** A wall calendar bound at the top: the picture above, the month below. */
export const flipBookCalendarMock: FlipBookProps = {
  pages: calendarPages(),
  page: 0,
  binding: 'top',
  openPages: 2,
  cover: true,
};

/** A field notepad bound at the top, one sheet at a time. */
export const flipBookNotepadMock: FlipBookProps = {
  pages: notepadPages(),
  page: 0,
  binding: 'top',
  openPages: 1,
};

export const generateMockData = (): FlipBookType => {
  const props: FlipBookProps = { ...flipBookMock, pages: generateNumberedPages(5) };
  const models: FlipBookModels = {};
  const emits: FlipBookEmits = {} as FlipBookEmits;

  return { props, models, emits } satisfies FlipBookType as FlipBookType;
};
