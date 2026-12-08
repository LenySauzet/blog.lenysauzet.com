import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useCmdkStore } from '@/hooks/use-cmdk-store';
import { useIslandStore } from '@/hooks/use-island-store';
import { resetPageScroll, scrollPage } from '@/test/scroll';

import { DynamicIsland } from './DynamicIsland';
import { announce } from './states/announcement';
import { linkPreview } from './states/link-preview';
import type { IslandState } from './types';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

const island = () => screen.getByRole('button', { name: 'Open the command palette' });

const settlesOn = (text: string) =>
  waitFor(() => expect(island()).toHaveTextContent(text));

const pastTheGreeting = async () => {
  await vi.advanceTimersByTimeAsync(5200);
};

const readTo = (fraction: number) => scrollPage(fraction);

const scrollDown = () => readTo(0.5);

afterEach(() => {
  resetPageScroll();
  useIslandStore.getState().release('announcement');
  useIslandStore.getState().dismiss('announcement');
  useIslandStore.setState({ presented: [], post: null });
  useCmdkStore.setState({ isOpen: false });
  pathname = '/';
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('DynamicIsland', () => {
  it('falls back to the identity', async () => {
    render(<DynamicIsland />);

    await settlesOn('Leny');
  });

  it('reads the post it was handed, preferring the short title', async () => {
    useIslandStore.setState({
      post: { title: 'An Introduction to Ray Marching', shortTitle: 'Ray Marching' },
    });
    render(<DynamicIsland />);
    scrollDown();

    await settlesOn('Ray Marching');
    expect(island()).not.toHaveTextContent('An Introduction');
  });

  it('falls back to the full title when a post declares no short one', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    scrollDown();

    await settlesOn('Shades of Halftone');
  });

  it('introduces the site until the reader has started', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);

    await settlesOn('Leny');

    scrollDown();
    await settlesOn('Shades of Halftone');
  });

  it('starts at rest and opens into its state', () => {
    render(<DynamicIsland />);

    expect(island()).toHaveTextContent('');
    expect(island()).not.toHaveTextContent('Leny');
  });

  it('goes straight between states once it has opened', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    await settlesOn('Leny');

    act(() => scrollDown());

    expect(island()).toHaveTextContent('Shades of Halftone');
  });

  it('shows the hint over the reading state, and gives it back', async () => {
    const user = userEvent.setup();
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    scrollDown();

    await user.hover(island());
    await waitFor(() => expect(island()).toHaveTextContent('for commands'));

    await user.unhover(island());
    await waitFor(() => expect(island()).toHaveTextContent('Shades of Halftone'));
  });

  it('calls off its own hint once the island has been pointed at', async () => {
    vi.useFakeTimers();
    render(<DynamicIsland />);
    fireEvent.pointerEnter(island());
    fireEvent.pointerLeave(island());

    await vi.advanceTimersByTimeAsync(2000);

    expect(island()).not.toHaveTextContent('for commands');
  });

  it('ends a visit under way when the palette opens', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await vi.advanceTimersByTimeAsync(2000);
    await settlesOn('for commands');

    act(() => useCmdkStore.setState({ isOpen: true }));

    await waitFor(() => expect(island()).not.toHaveTextContent('for commands'));
  });

  it('lets a hint under way go the moment the pointer leaves', async () => {
    vi.useFakeTimers();
    render(<DynamicIsland />);
    await vi.advanceTimersByTimeAsync(1500);
    expect(island()).toHaveTextContent('for commands');

    fireEvent.pointerEnter(island());
    fireEvent.pointerLeave(island());
    await vi.advanceTimersByTimeAsync(100);

    expect(island()).not.toHaveTextContent('for commands');
  });

  it('never shrinks below the state the hint covers', async () => {
    const user = userEvent.setup();
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    scrollDown();
    await settlesOn('Shades of Halftone');

    const pill = island().firstElementChild as HTMLElement;
    Object.defineProperty(pill, 'offsetWidth', { value: 288, configurable: true });

    await user.hover(island());

    await waitFor(() => expect(island()).toHaveTextContent('for commands'));
    expect(pill.style.minWidth).toBe('288px');
  });

  it('lets a raised state cover the page, then uncovers it', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    scrollDown();

    const announcement: IslandState = {
      id: 'announcement',
      render: () => <span>Link copied</span>,
    };
    useIslandStore.getState().present(announcement);
    await waitFor(() => expect(island()).toHaveTextContent('Link copied'));

    useIslandStore.getState().dismiss('announcement');
    await waitFor(() => expect(island()).toHaveTextContent('Shades of Halftone'));
  });

  it('mentions the palette on load, once the identity has been read', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    render(<DynamicIsland />);
    await settlesOn('Leny');

    await vi.advanceTimersByTimeAsync(2000);
    await settlesOn('for commands');

    await vi.advanceTimersByTimeAsync(3200);
    await settlesOn('Leny');
  });

  it('carries what a command announces, then gives the page back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    scrollDown();
    await pastTheGreeting();
    await settlesOn('Shades of Halftone');

    act(() => announce('Link copied'));
    await settlesOn('Link copied');

    await vi.advanceTimersByTimeAsync(3000);
    await settlesOn('Shades of Halftone');
  });

  it('renews an announcement raised again rather than stacking it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await pastTheGreeting();
    await settlesOn('Leny');

    act(() => announce('Link copied'));
    await vi.advanceTimersByTimeAsync(2000);
    act(() => announce('Downloading my resume'));
    await settlesOn('Downloading my resume');

    await vi.advanceTimersByTimeAsync(1000);
    expect(island()).toHaveTextContent('Downloading my resume');
  });

  it('animates scale itself, which Tailwind v4 keeps apart from transform', () => {
    render(<DynamicIsland />);

    expect(island()).toHaveClass('transition-[scale]');
    expect(island()).toHaveClass('hover:scale-[1.02]');
    expect(island()).toHaveClass('active:scale-[0.97]');
  });

  it('invites support once the article runs out', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    readTo(0.5);
    await settlesOn('Shades of Halftone');

    act(() => readTo(1));

    await settlesOn('Support me');
    // What is leaving now fades over the morph, so it goes on a frame of its own.
    await waitFor(() => expect(island()).not.toHaveTextContent('Shades of Halftone'));
  });

  // A taller window shortens the travel with no scroll at all, as the phone's bar folding does.
  it('reads the end of the article when the window grows to it', async () => {
    useIslandStore.setState({ post: { title: 'Shades of Halftone' } });
    render(<DynamicIsland />);
    act(() => scrollPage(0.5, 1000, 500));
    await settlesOn('Shades of Halftone');

    act(() => {
      Object.defineProperty(document.documentElement, 'clientHeight', { value: 750, configurable: true });
      window.dispatchEvent(new Event('resize'));
    });

    await settlesOn('Support me');
  });

  it('stops answering the pointer while it is showing someone else\'s link', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await pastTheGreeting();

    expect(island().parentElement).not.toHaveClass('pointer-events-none');

    act(() =>
      useIslandStore
        .getState()
        .present(linkPreview({ icon: [], label: 'example.com' }))
    );

    expect(island().parentElement).toHaveClass('pointer-events-none');
  });

  it('keeps its own state when the closing palette hands it the focus back', async () => {
    vi.useFakeTimers();
    render(<DynamicIsland />);
    await pastTheGreeting();

    useCmdkStore.setState({ returningFocus: true });
    fireEvent.focus(island());
    useCmdkStore.setState({ returningFocus: false });
    await vi.advanceTimersByTimeAsync(500);

    expect(island()).toHaveTextContent('Leny');
  });

  it('still names itself to a reader who tabs to it', async () => {
    vi.useFakeTimers();
    render(<DynamicIsland />);
    await pastTheGreeting();

    fireEvent.focus(island());
    await vi.advanceTimersByTimeAsync(500);

    expect(island()).toHaveTextContent('for commands');
  });

  it('opens the palette when it is pressed', async () => {
    const user = userEvent.setup();
    render(<DynamicIsland />);

    await user.click(island());

    expect(useCmdkStore.getState().isOpen).toBe(true);
  });
  it.each([
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'Click or ⌘K for commands'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Click or Ctrl+K for commands'],
  ])('names the shortcut of the system it runs on: %s', async (userAgent, hint) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    const user = userEvent.setup();
    render(<DynamicIsland />);

    await user.hover(island());

    await settlesOn(hint);
  });

  it('calls off its visit when the palette is opened before it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await settlesOn('Leny');

    act(() => useCmdkStore.setState({ isOpen: true }));
    act(() => useCmdkStore.setState({ isOpen: false }));
    await vi.advanceTimersByTimeAsync(2000);

    expect(island()).not.toHaveTextContent('for commands');
  });

  it('says it opens a dialog, and whether it is open', () => {
    render(<DynamicIsland />);

    expect(island()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(island()).toHaveAttribute('aria-expanded', 'false');

    act(() => useCmdkStore.setState({ isOpen: true }));

    expect(island()).toHaveAttribute('aria-expanded', 'true');
  });

  it('reads an announcement aloud, and again when it is raised again', async () => {
    render(<DynamicIsland />);

    act(() => announce('Link copied'));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));

    act(() => announce('Link copied'));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));
  });
  it('keeps an announcement while it is pointed at, and lets it go after', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await pastTheGreeting();

    act(() => announce('Link copied'));
    await settlesOn('Link copied');

    fireEvent.pointerEnter(island());
    await vi.advanceTimersByTimeAsync(5000);
    expect(island()).toHaveTextContent('Link copied');

    fireEvent.pointerLeave(island());
    await vi.advanceTimersByTimeAsync(3000);
    await settlesOn('Leny');
  });
  it('keeps an announcement while the island is focused, whatever the pointer does', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<DynamicIsland />);
    await pastTheGreeting();

    fireEvent.focus(island());
    act(() => announce('Link copied'));
    fireEvent.pointerEnter(island());
    fireEvent.pointerLeave(island());
    await vi.advanceTimersByTimeAsync(5000);

    expect(island()).toHaveTextContent('Link copied');
  });
});
