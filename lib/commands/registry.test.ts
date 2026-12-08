import { afterEach, describe, expect, it, vi } from 'vitest';

import { announce } from '@/app/_components/DynamicIsland';
import siteConfig from '@/config/site';

import { PAGES } from './pages';
import { commands } from './registry';
import type { CommandContext } from './types';

vi.mock('@/app/_components/DynamicIsland', () => ({ announce: vi.fn() }));

describe('the accent command', () => {
  const accent = commands.find((command) => command.id === 'accent')!;

  it('is a single row that opens a page of its own', () => {
    expect(commands.filter((command) => command.id.startsWith('tint-'))).toHaveLength(0);
    expect(accent.opens).toBe('accent');
    expect(accent.run).toBeUndefined();
  });

  it('opens a page the palette knows how to dress', () => {
    expect(PAGES[accent.opens!]).toBeDefined();
  });
});

describe('every command that opens a page', () => {
  it('names one the registry holds, and carries no `run` beside it', () => {
    for (const command of commands.filter((candidate) => candidate.opens)) {
      expect(Object.keys(PAGES)).toContain(command.opens);
      expect(command.run).toBeUndefined();
    }
  });
});

describe('Go to top', () => {
  it('scrolls the page itself to its top', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const top = commands.find((command) => command.id === 'go-to-top')!;

    top.run!({} as Parameters<NonNullable<typeof top.run>>[0]);

    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    scrollTo.mockRestore();
  });
});

describe('the end of an article', () => {
  const at = (pathname: string) =>
    ({ pathname, slugs: ['design-system'], atTop: true, finished: true }) as CommandContext;
  const recommended = (context: CommandContext) =>
    commands.filter((command) => command.recommend?.(context)).map((command) => command.id);

  it('is offered on a post read to its end', () => {
    expect(recommended(at('/posts/design-system'))).not.toHaveLength(0);
  });

  it('is not offered on a missing post, which has no room to scroll', () => {
    expect(recommended(at('/posts/does-not-exist'))).toHaveLength(0);
  });
});

describe('Copy link', () => {
  const copy = commands.find((command) => command.id === 'copy-link')!;

  it('shows the link in the island when the clipboard refuses it', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });

    await copy.run!({} as CommandContext);

    expect(announce).toHaveBeenCalledWith(window.location.href, expect.anything());
  });
});

describe('the Contact group', () => {
  const byId = (id: string) => commands.find((command) => command.id === id)!;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gathers the ways to reach me', () => {
    const contact = commands.filter((command) => command.group === 'Contact').map(({ id }) => id);

    expect(contact).toEqual(['book-a-call', 'write-me', 'copy-email', 'resume']);
  });

  it('opens the mail client in place, leaving no blank tab behind', () => {
    const open = vi.spyOn(window, 'open');
    const location = { href: '' };
    vi.stubGlobal('location', location);

    byId('write-me').run!({} as CommandContext);

    expect(location.href).toBe(`mailto:${siteConfig.email}`);
    expect(open).not.toHaveBeenCalled();
  });

  it('shows the address in the island when the clipboard refuses it', async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });

    await byId('copy-email').run!({} as CommandContext);

    expect(announce).toHaveBeenCalledWith(siteConfig.email, expect.anything());
  });
});
