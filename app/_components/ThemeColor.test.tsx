import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useHue } from '@/hooks/use-hue';
import { DEFAULT_HUE } from '@/lib/theme/hues';

import { ThemeColor } from './ThemeColor';

const theme = vi.hoisted(() => ({ resolvedTheme: 'dark' }));
vi.mock('next-themes', () => ({ useTheme: () => theme }));
vi.mock('@/lib/theme/hex', () => ({ hexOf: (color: string) => color }));

const metas = () => [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) => meta.getAttribute('content'));
const paint = (background: string) => {
  document.body.style.backgroundColor = background;
};
const nextFrame = () => act(() => new Promise((resolve) => requestAnimationFrame(resolve)));

beforeEach(() => useHue.setState({ hue: DEFAULT_HUE.id }));

afterEach(() => {
  document.body.removeAttribute('style');
  theme.resolvedTheme = 'dark';
});

describe('ThemeColor', () => {
  it('gives the browser chrome the page background, in one meta', async () => {
    paint('rgb(8, 11, 15)');
    render(<ThemeColor />);
    await nextFrame();

    expect(metas()).toEqual(['rgb(8, 11, 15)']);
  });

  it('follows the theme toggle', async () => {
    paint('rgb(8, 11, 15)');
    const { rerender } = render(<ThemeColor />);
    await nextFrame();

    theme.resolvedTheme = 'light';
    paint('rgb(255, 255, 255)');
    rerender(<ThemeColor />);
    await nextFrame();

    expect(metas()).toEqual(['rgb(255, 255, 255)']);
  });

  it('follows the accent, which tints the background', async () => {
    paint('rgb(8, 11, 15)');
    render(<ThemeColor />);
    await nextFrame();

    paint('rgb(15, 8, 11)');
    act(() => useHue.setState({ hue: 'rose' }));
    await nextFrame();

    expect(metas()).toEqual(['rgb(15, 8, 11)']);
  });
});
