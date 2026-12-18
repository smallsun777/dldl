export type Palette = Record<string, string>;

export function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
  }
  return canvas;
}

/**
 * Renders an ASCII pixel grid onto a crisp offscreen canvas.
 * '.' or ' ' are transparent.
 */
export function renderPixelGrid(
  rows: string[],
  palette: Palette,
  scale = 1
): HTMLCanvasElement {
  const height = rows.length;
  const width = rows[0]?.length ?? 16;
  const canvas = createOffscreenCanvas(width * scale, height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}
