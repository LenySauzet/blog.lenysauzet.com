'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

import { useHue } from '@/hooks/use-hue';

export function ThemeColor() {
  const { resolvedTheme } = useTheme();
  const hue = useHue((state) => state.hue);
  const [color, setColor] = useState('#080b0f');

  useEffect(() => {
    const frame = requestAnimationFrame(() => setColor(getComputedStyle(document.body).backgroundColor));
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme, hue]);

  return <meta name="theme-color" content={color} />;
}
