import { afterEach, describe, expect, it, vi } from 'vitest';

import type { IslandState } from '@/app/_components/DynamicIsland/types';

import { useIslandStore } from './use-island-store';

const state: IslandState = { id: 'probe', render: () => null };

afterEach(() => {
  useIslandStore.getState().release('probe');
  useIslandStore.getState().dismiss('probe');
  vi.useRealTimers();
});

describe('useIslandStore', () => {
  it('dismisses what it presented', () => {
    useIslandStore.getState().present(state);

    useIslandStore.getState().dismiss('probe');

    expect(useIslandStore.getState().presented).toEqual([]);
  });

  it('tells no one when there was nothing to dismiss', () => {
    const listener = vi.fn();
    const unsubscribe = useIslandStore.subscribe(listener);

    useIslandStore.getState().dismiss('probe');

    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });
  it('keeps a held presence past its time, then gives it its time again once released', () => {
    vi.useFakeTimers();
    useIslandStore.getState().present(state, { ttl: 1000 });

    useIslandStore.getState().hold('probe');
    vi.advanceTimersByTime(5000);
    expect(useIslandStore.getState().presented).toEqual([state]);

    useIslandStore.getState().release('probe');
    vi.advanceTimersByTime(999);
    expect(useIslandStore.getState().presented).toEqual([state]);
    vi.advanceTimersByTime(1);
    expect(useIslandStore.getState().presented).toEqual([]);
  });

  it('releases nothing it was never told to time', () => {
    vi.useFakeTimers();
    useIslandStore.getState().present(state);

    useIslandStore.getState().release('probe');
    vi.advanceTimersByTime(60_000);

    expect(useIslandStore.getState().presented).toEqual([state]);
  });
  it('keeps waiting for a presence raised, or raised again, while it is held', () => {
    vi.useFakeTimers();
    useIslandStore.getState().hold('probe');

    useIslandStore.getState().present(state, { ttl: 1000 });
    useIslandStore.getState().present(state, { ttl: 1000 });
    vi.advanceTimersByTime(5000);

    expect(useIslandStore.getState().presented).toEqual([state]);
  });
});
