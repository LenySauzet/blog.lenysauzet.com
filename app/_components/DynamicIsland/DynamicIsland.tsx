'use client';

import { motion, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { glassSurface } from '@/components/ui/glass';
import { useCmdkStore } from '@/hooks/use-cmdk-store';
import { useIslandStore } from '@/hooks/use-island-store';
import { useScrollTracking } from '@/hooks/use-scroll-tracking';
import { cn } from '@/lib/utils';

import { MORPH } from './motion';
import { Presentation } from './Presentation';
import { INSET } from './shape';
import { islandStates } from './states';
import { ANNOUNCEMENT } from './states/announcement';
import { hint } from './states/hint';
import { resting } from './states/resting';
import type { IslandContext, IslandState } from './types';
import { useOpening } from './use-opening';

const COMPACT_HEIGHT = '2.75rem';
const MAX_WIDTH = '19rem';

// Tailwind's `sm`, where the island moves from the foot of the screen to its head.
const AT_THE_HEAD = '(min-width: 40rem)';

const onBreakpoint = (change: () => void) => {
  const query = window.matchMedia(AT_THE_HEAD);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};

const MENTIONS_PALETTE_AFTER = 1400;
const MENTIONS_PALETTE_FOR = 2400;
const SPEAKS_AFTER = 100;

const resolve = (context: IslandContext): IslandState =>
  islandStates.find((state) => state.when?.(context) ?? true) ?? islandStates.at(-1)!;

export function DynamicIsland() {
  const pathname = usePathname();
  const [hovered, setHovered] = useState(false);
  const [widthWhenPointed, setWidthWhenPointed] = useState<number>();
  const pill = useRef<HTMLDivElement>(null);
  const post = useIslandStore((state) => state.post);
  const presented = useIslandStore((state) => state.presented);
  const setIsOpen = useCmdkStore((state) => state.setIsOpen);
  const paletteOpen = useCmdkStore((state) => state.isOpen);
  const [spoken, setSpoken] = useState('');
  const { atTop, finished } = useScrollTracking();
  const still = useReducedMotion();
  const atTheHead = useSyncExternalStore(
    onBreakpoint,
    () => window.matchMedia(AT_THE_HEAD).matches,
    () => true
  );

  const context = useMemo<IslandContext>(
    () => ({ pathname, hovered, post, scrolled: !atTop, finished }),
    [pathname, hovered, post, atTop, finished]
  );

  const mention = useRef(0);

  useEffect(() => {
    mention.current = window.setTimeout(
      () => useIslandStore.getState().present(hint, { ttl: MENTIONS_PALETTE_FOR }),
      MENTIONS_PALETTE_AFTER
    );
    return () => window.clearTimeout(mention.current);
  }, []);

  useEffect(() => {
    if (!paletteOpen) return;
    window.clearTimeout(mention.current);
    useIslandStore.getState().dismiss(hint.id);
  }, [paletteOpen]);

  const announcement = presented.findLast((raised) => raised.message);

  useEffect(() => {
    if (!announcement?.message) return;
    const speaking = window.setTimeout(() => setSpoken(announcement.message ?? ''), SPEAKS_AFTER);
    return () => {
      window.clearTimeout(speaking);
      setSpoken('');
    };
  }, [announcement]);

  const resolved = presented.at(-1) ?? resolve(context);
  const state = useOpening(resolved, resting);

  const pointed = useRef(false);
  const focused = useRef(false);

  useEffect(() => () => useIslandStore.getState().release(ANNOUNCEMENT), []);

  const point = () => {
    window.clearTimeout(mention.current);
    useIslandStore.getState().dismiss(hint.id);
    useIslandStore.getState().hold(ANNOUNCEMENT);
    setWidthWhenPointed(pill.current?.offsetWidth);
    setHovered(true);
  };

  const leave = () => {
    if (pointed.current || focused.current) return;
    useIslandStore.getState().release(ANNOUNCEMENT);
    setHovered(false);
  };

  return (
    // Fixed, so Motion asks for a layout root, measured itself, or the pill's morph reads
    // the page's scroll as a move: back from a scrolled article it flew in from below.
    <motion.div
      layout
      layoutRoot
      className={cn(
        // Recentred while a scroll lock has taken a classic scrollbar away.
        'fixed bottom-6 left-[calc(50%-var(--removed-body-scroll-bar-size,0px)/2)] z-50 -translate-x-1/2 sm:top-6 sm:bottom-auto',
        // On the wrapper, not the button: the wrapper's own box would still catch the pointer.
        state.inert && 'pointer-events-none'
      )}
    >
      <button
        type="button"
        aria-label="Open the command palette"
        aria-haspopup="dialog"
        aria-expanded={paletteOpen}
        onClick={() => setIsOpen(true)}
        onPointerEnter={() => {
          pointed.current = true;
          point();
        }}
        onPointerLeave={() => {
          pointed.current = false;
          leave();
        }}
        onFocus={() => {
          // The palette returns focus to whatever opened it: that is not the reader pointing.
          if (useCmdkStore.getState().returningFocus) return;
          focused.current = true;
          point();
        }}
        onBlur={() => {
          focused.current = false;
          leave();
        }}
        className="group inline-flex cursor-pointer outline-none transition-[scale] duration-200 hover:scale-[1.02] active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      >
        <motion.div
          ref={pill}
          layout
          // Centred across, and grown from the edge the island is pinned to.
          layoutAnchor={{ x: 0.5, y: atTheHead ? 0 : 1 }}
          transition={still ? { duration: 0 } : MORPH}
          style={{
            borderRadius: state.radius ?? 999,
            padding: INSET,
            minHeight: COMPACT_HEIGHT,
            width: state.width,
            minWidth: state.id === hint.id ? widthWhenPointed : undefined,
            maxWidth: state.maxWidth ?? MAX_WIDTH,
          }}
          className={cn(
            glassSurface,
            // The border drops only where relative colour can draw the rim that replaces it.
            'glass-rim relative flex items-center overflow-hidden supports-[color:oklch(from_red_l_c_h)]:border-0 [--rim-highlight:0.16] [--rim-ink:var(--foreground)] group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background'
          )}
        >
          <div aria-hidden className="pointer-events-none flex w-full items-center text-left">
            <Presentation key={state.id}>{state.render(context)}</Presentation>
          </div>
        </motion.div>
      </button>
      <p role="status" className="sr-only">
        {spoken}
      </p>
    </motion.div>
  );
}
