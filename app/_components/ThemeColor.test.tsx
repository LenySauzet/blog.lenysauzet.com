import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useHue } from '@/hooks/use-hue';

import { ThemeColor } from './ThemeColor';

const theme = vi.hoisted(() => ({ resolvedTheme: 'dark' }));
vi.mock('next-themes', () => ({ useTheme: () => theme }));

const meta = () => document.querySelector('meta[name="theme-color"]')?.getAttribute('content');
const paint = (background: string) => {
  document.body.style.backgroundColor = background;
};
const nextFrame = () => act(() => new Promise((resolve) => requestAnimationFrame(resolve)));

beforeEach(() => {
  document.head.innerHTML = '<meta name="theme-color" content="#080b0f">';
});

afterEach(() => {
  document.head.innerHTML = '';
  document.body.removeAttribute('style');
  theme.resolvedTheme = 'dark';
});

describe('ThemeColor', () => {
  it('gives the browser chrome the page background', async () => {
    paint('rgb(8, 11, 15)');
    render(<ThemeColor />);
    await nextFrame();

    expect(meta()).toBe('rgb(8, 11, 15)');
  });

  it('follows the theme toggle', async () => {
    paint('rgb(8, 11, 15)');
    const { rerender } = render(<ThemeColor />);
    await nextFrame();

    theme.resolvedTheme = 'light';
    paint('rgb(255, 255, 255)');
    rerender(<ThemeColor />);
    await nextFrame();

    expect(meta()).toBe('rgb(255, 255, 255)');
  });

  it('follows the accent, which tints the background', async () => {
    paint('rgb(8, 11, 15)');
    render(<ThemeColor />);
    await nextFrame();

    paint('rgb(15, 8, 11)');
    act(() => useHue.setState({ hue: 'rose' }));
    await nextFrame();

    expect(meta()).toBe('rgb(15, 8, 11)');
  });

  it('paints over the meta Next writes back after a navigation', async () => {
    paint('rgb(255, 255, 255)');
    render(<ThemeColor />);
    await nextFrame();

    await act(async () => {
      document.head.innerHTML = '<meta name="theme-color" content="#080b0f">';
    });

    expect(meta()).toBe('rgb(255, 255, 255)');
  });
});
