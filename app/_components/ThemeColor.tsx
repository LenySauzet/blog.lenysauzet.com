'use client';

import { useTheme } from 'next-themes';
import { useEffect } from 'react';

import { useHue } from '@/hooks/use-hue';

const paintChrome = () => {
  const meta = document.querySelector('meta[name="theme-color"]');
  const background = getComputedStyle(document.body).backgroundColor;
  if (meta && meta.getAttribute('content') !== background) meta.setAttribute('content', background);
};

export function ThemeColor() {
  const { resolvedTheme } = useTheme();
  const hue = useHue((state) => state.hue);

  useEffect(() => {
    const frame = requestAnimationFrame(paintChrome);
    // Next writes the viewport's meta back after each navigation.
    const head = new MutationObserver(paintChrome);
    head.observe(document.head, { childList: true });
    return () => {
      cancelAnimationFrame(frame);
      head.disconnect();
    };
  }, [resolvedTheme, hue]);

  return null;
}
