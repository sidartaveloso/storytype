import { PAPERS } from '../../../utils/print-geometry/print-geometry';
import type { CellGeometry } from '../../../utils/print-geometry/print-geometry.types';
import type {
  PrintSheetGridCell,
  PrintSheetGridEmits,
  PrintSheetGridModels,
  PrintSheetGridProps,
  PrintSheetGridType,
} from './PrintSheetGrid.types';

/** A 70×100 sticker with 3mm bleed and a 4mm frame for the crop marks: 2×2 on A4. */
export const stickerCellMock: CellGeometry = { widthMm: 70, heightMm: 100, bleedMm: 3, frameMm: 4 };

/**
 * A printable fragment: one `<article>` and its `<style>`, drawn with the
 * `--storytype-print-*` colours so the black-and-white mode reaches it.
 */
export function stickerFragmentMock(code: string): string {
  return [
    '<style>',
    '.demo-sticker{box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;',
    'padding:6mm;background:#fff;border:1.5mm solid var(--storytype-print-ink);',
    'color:var(--storytype-print-ink);font:10pt system-ui,sans-serif}',
    '.demo-sticker__code{font-size:28pt;font-weight:800;color:var(--storytype-print-ink-2)}',
    '.demo-sticker__note{color:var(--storytype-print-muted)}',
    '</style>',
    `<article class="demo-sticker"><span>Vehicle</span><span class="demo-sticker__code">${code}</span>`,
    '<span class="demo-sticker__note">Keep visible on the windscreen</span></article>',
  ].join('');
}

/** A page for the `frame` cells, as a data URL: it draws itself at the size asked for. */
export const stickerPageUrlMock = `data:text/html,${encodeURIComponent(
  '<!doctype html><html lang="en"><title>Sticker</title><body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#eef4f8;font:12pt system-ui">Item page in a frame</body></html>'
)}`;

export const fragmentCellsMock: PrintSheetGridCell[] = [
  'AB-1201',
  'AB-1202',
  'AB-1203',
  'AB-1204',
  'AB-1205',
].map(code => ({ key: code, source: { kind: 'fragment', html: stickerFragmentMock(code) } }));

/** One cell of each kind: a fragment, an item page in a frame, and nothing to print. */
export const mixedCellsMock: PrintSheetGridCell[] = [
  { key: 'fragment', source: { kind: 'fragment', html: stickerFragmentMock('AB-1201') } },
  { key: 'frame', source: { kind: 'frame', url: stickerPageUrlMock } },
  { key: 'none', source: { kind: 'none' } },
];

export const printSheetGridDefaultMock: PrintSheetGridProps = {
  paper: PAPERS.a4,
  cell: stickerCellMock,
  cells: fragmentCellsMock,
};

export const printSheetGridBlackAndWhiteMock: PrintSheetGridProps = {
  ...printSheetGridDefaultMock,
  printMode: 'bw',
};

export const printSheetGridMixedMock: PrintSheetGridProps = {
  ...printSheetGridDefaultMock,
  cells: mixedCellsMock,
};

/** A 300mm-wide banner does not fit an A4. */
export const printSheetGridDoesNotFitMock: PrintSheetGridProps = {
  ...printSheetGridDefaultMock,
  cell: { widthMm: 300, heightMm: 100, bleedMm: 3, frameMm: 4 },
};

export const printSheetGridPortugueseMock: PrintSheetGridProps = {
  ...printSheetGridMixedMock,
  labels: { empty: 'Nada para imprimir', frameTitle: 'Item para impressão' },
};

export const generateMockData = (): PrintSheetGridType => {
  const props: PrintSheetGridProps = { ...printSheetGridDefaultMock };
  const models: PrintSheetGridModels = {};
  const emits: PrintSheetGridEmits = () => {};

  return { props, models, emits } satisfies PrintSheetGridType as PrintSheetGridType;
};
