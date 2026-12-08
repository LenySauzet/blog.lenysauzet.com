import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PaletteShortcut } from './PaletteShortcut';

const onSystem = (userAgent: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

describe('PaletteShortcut', () => {
  it('names ⌘K on an Apple system', () => {
    onSystem('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)');
    render(<p>with <PaletteShortcut /></p>);

    expect(screen.getByText('with ⌘K')).toBeInTheDocument();
  });

  it('names Ctrl+K elsewhere', () => {
    onSystem('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    render(<p>with <PaletteShortcut /></p>);

    expect(screen.getByText('with Ctrl+K')).toBeInTheDocument();
  });
});
