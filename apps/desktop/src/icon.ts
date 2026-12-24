import { nativeImage } from 'electron';

/** A blue rounded square with a check mark, drawn in code so no image file is needed. */
export function appIcon(size = 32) {
  const pixels = Buffer.alloc(size * size * 4);
  const distanceToLine = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
  };

  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = (column + 0.5) / size;
      const y = (row + 0.5) / size;
      const corner = Math.hypot(Math.max(Math.abs(x - 0.5) - 0.28, 0), Math.max(Math.abs(y - 0.5) - 0.28, 0));
      if (corner > 0.22) continue;
      const check = Math.min(distanceToLine(x, y, 0.27, 0.52, 0.43, 0.68), distanceToLine(x, y, 0.43, 0.68, 0.74, 0.34));
      const [b, g, r] = check < 0.075 ? [32, 16, 11] : [255, 156, 124];
      pixels.set([b, g, r, 255], (row * size + column) * 4);
    }
  }
  return nativeImage.createFromBitmap(pixels, { width: size, height: size });
}
