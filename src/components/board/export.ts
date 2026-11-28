/**
 * "Save as image" (CLAUDE.md §9.2, Phase 2+): standalone SVG / PNG of the current
 * board, including the pieces in hand. Computed styles are inlined (the on-page SVG
 * relies on CSS variables) and the piece glyph paths referenced from the page sprite are
 * copied in, so the file needs no fonts for the pieces.
 *
 * A <canvas> is used only to rasterise the export to PNG — never to render the board.
 */
const STYLE_PROPS = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linecap',
  'opacity',
  'font-family',
  'font-size',
  'font-weight',
] as const;

const HAND_ROW = 30;

/** Copy the sprite paths that `<use>` elements in `svg` point at into its <defs>. */
function inlineGlyphs(svg: SVGSVGElement): void {
  const ids = new Set<string>();
  svg.querySelectorAll('use').forEach((u) => {
    const ref = u.getAttribute('href') ?? '';
    if (ref.startsWith('#')) ids.add(ref.slice(1));
  });
  if (ids.size === 0) return;
  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    svg.prepend(defs);
  }
  for (const id of ids) {
    const src = document.getElementById(id);
    if (src) defs.append(src.cloneNode(true));
  }
}

function inlineStyles(source: Element, target: Element): void {
  const cs = getComputedStyle(source);
  const style = STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';');
  target.setAttribute('style', style);
  const sc = source.children;
  const tc = target.children;
  for (let i = 0; i < sc.length; i++) {
    const s = sc.item(i);
    const t = tc.item(i);
    if (s && t) inlineStyles(s, t);
  }
}

const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface ExportInput {
  readonly svg: SVGSVGElement;
  readonly topText: string;
  readonly bottomText: string;
}

/** Build a standalone SVG document string. */
export async function buildExportSvg({
  svg,
  topText,
  bottomText,
}: ExportInput): Promise<{ text: string; width: number; height: number }> {
  const clone = svg.cloneNode(true);
  if (!(clone instanceof SVGSVGElement)) throw new Error('unexpected clone');
  inlineStyles(svg, clone);
  inlineGlyphs(clone);
  clone.removeAttribute('class');
  clone.removeAttribute('role');
  const vb = svg.viewBox.baseVal;
  const width = vb.width;
  const height = vb.height + HAND_ROW * 2;
  clone.setAttribute('x', '0');
  clone.setAttribute('y', String(HAND_ROW));
  clone.setAttribute('width', String(vb.width));
  clone.setAttribute('height', String(vb.height));
  const root = getComputedStyle(document.documentElement);
  const bg = root.getPropertyValue('--color-bg').trim() || '#ffffff';
  const fg = root.getPropertyValue('--color-text').trim() || '#000000';
  const text = (y: number, s: string): string =>
    `<text x="8" y="${y}" font-size="14" font-family="'ST Sans JP',sans-serif" fill="${fg}">${escapeXml(s)}</text>`;
  const doc =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * 2}" height="${height * 2}">` +
    `<rect width="100%" height="100%" fill="${bg}"/>` +
    text(HAND_ROW - 10, topText) +
    new XMLSerializer().serializeToString(clone) +
    text(height - 10, bottomText) +
    `</svg>`;
  return { text: doc, width, height };
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveSvg(input: ExportInput, filename: string): Promise<void> {
  const { text } = await buildExportSvg(input);
  download(new Blob([text], { type: 'image/svg+xml' }), `${filename}.svg`);
}

export async function savePng(input: ExportInput, filename: string): Promise<void> {
  const { text, width, height } = await buildExportSvg(input);
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('image load failed'));
      img.src = url;
    });
    const scale = 3;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (blob) download(blob, `${filename}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
