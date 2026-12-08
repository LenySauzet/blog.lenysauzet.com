import { afterEach, describe, expect, it, vi } from 'vitest';

import { hexOf } from './hex';

afterEach(() => vi.restoreAllMocks());

const canvasPainting = (rgba: number[]) => {
  const context = {
    fillStyle: '',
    fillRect: vi.fn(),
    getImageData: () => ({ data: Uint8ClampedArray.from(rgba) }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  return context;
};

describe('hexOf', () => {
  it('reads a colour back from the canvas as sRGB hex', () => {
    const context = canvasPainting([8, 11, 15, 255]);

    expect(hexOf('oklch(0.1468 0.01 259.815)')).toBe('#080b0f');
    expect(context.fillStyle).toBe('oklch(0.1468 0.01 259.815)');
  });

  it('pads single-digit channels', () => {
    canvasPainting([0, 5, 255, 255]);

    expect(hexOf('blue')).toBe('#0005ff');
  });

  it('keeps the colour as given without a canvas', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    expect(hexOf('rgb(8, 11, 15)')).toBe('rgb(8, 11, 15)');
  });
});
