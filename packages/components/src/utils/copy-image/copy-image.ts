// Copying an image to the clipboard.
//
// Why always PNG: for WRITING, the Async Clipboard API of Chromium takes only
// `text/plain`, `text/html` and `image/png`. `image/jpeg` is refused with a
// `NotAllowedError` — the browser decodes the image again before handing it to
// the operating system (sanitisation), and PNG is the format of that exchange.
// No library gets around it: the ones that claim to "handle JPEG" do exactly
// the canvas→PNG done here.
//
// And why EVERYTHING goes through the canvas, PNG included: a strict Content
// Security Policy often lists `blob:` under `img-src` but not under
// `connect-src`, and there `fetch('blob:…')` is refused, so the original bytes
// cannot be had to pass along untouched. Loading into an `Image` is the path
// that is allowed — and it reuses what the browser has already decoded.
//
// The conversion does NOT lose picture: PNG is lossless and the pixels arrive
// decoded, so there is no second generation of loss beyond the one the original
// JPEG already carries. The dimensions are kept.
//
// Metadata (EXIF, GPS, ICC profile) is dropped, by design: what goes to the
// clipboard is the picture only. When the original file matters (provenance),
// the way is to download it, not to copy it.

/** A distinguishable error: the browser does not offer the feature; it is not a failure while using it. */
export class ClipboardUnavailableError extends Error {
  constructor(detail: string) {
    super(`Clipboard unavailable: ${detail}`);
    this.name = 'ClipboardUnavailableError';
  }
}

/**
 * Loads as an IMAGE, not as a connection.
 *
 * A Content Security Policy with `blob:` in `img-src` but not in `connect-src`
 * refuses `fetch('blob:…')` — "Refused to connect because it violates the
 * document's Content Security Policy". Loading into an `Image` is allowed: it
 * is what the `<img>` on the screen already does. Verified in a real Chromium
 * under such a policy; no test double would catch it.
 */
async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  // Same origin (a blob: of the page itself), so it does not taint the canvas.
  // Declared anyway, for the day the source is a remote file.
  img.crossOrigin = 'anonymous';
  img.src = src;
  await img.decode();
  return img;
}

async function toPng(src: string): Promise<Blob> {
  if (typeof OffscreenCanvas !== 'function') {
    throw new ClipboardUnavailableError(
      'this browser does not convert images to PNG (OffscreenCanvas)'
    );
  }

  const img = await loadImage(src);
  // NATURAL size: what is on the screen may be zoomed or cropped by CSS, and
  // copying delivers the whole picture, not the framing.
  const canvas = new OffscreenCanvas(img.naturalWidth, img.naturalHeight);
  const context = canvas.getContext('2d');
  if (!context) {
    throw new ClipboardUnavailableError('2d context not available');
  }
  context.drawImage(img, 0, 0);
  return canvas.convertToBlob({ type: 'image/png' });
}

/**
 * Copies the image at `src` to the clipboard, as PNG.
 *
 * `src` is the URL of the image — in a viewer, usually a same-origin `blob:`,
 * which avoids tainting the canvas and needs no authentication.
 *
 * It ALWAYS copies the whole source file, never the crop on display: the
 * framings of a viewer are focal-point presets over one and the same `src`, not
 * different files, so cropping would take a new render — and whoever copies
 * expects the picture, not the framing they happened to be looking at.
 *
 * @throws {ClipboardUnavailableError} when the browser does not offer the
 * feature — the caller uses it to tell this apart from a write error and show
 * the right feedback.
 */
export async function copyImageAsPng(src: string): Promise<void> {
  if (!navigator.clipboard?.write || typeof ClipboardItem !== 'function') {
    throw new ClipboardUnavailableError(
      'this browser does not allow writing images (it takes a secure context: HTTPS or localhost)'
    );
  }

  await navigator.clipboard.write([new ClipboardItem({ 'image/png': await toPng(src) })]);
}
