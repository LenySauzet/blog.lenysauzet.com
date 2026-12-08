import { create } from 'zustand';

import type { IslandPost, IslandState } from '@/app/_components/DynamicIsland/types';

interface PresentOptions {
  ttl?: number;
}

interface IslandStore {
  presented: IslandState[];
  post: IslandPost | null;
  present: (state: IslandState, options?: PresentOptions) => void;
  dismiss: (id: string) => void;
  hold: (id: string) => void;
  release: (id: string) => void;
  setPost: (post: IslandPost | null) => void;
}

const lifetimes = new Map<string, number>();
const expiries = new Map<string, number>();
const held = new Set<string>();

const stop = (id: string) => {
  window.clearTimeout(expiries.get(id));
  expiries.delete(id);
};

const forget = (id: string) => {
  stop(id);
  lifetimes.delete(id);
};

const time = (id: string) => {
  const ttl = lifetimes.get(id);
  if (ttl === undefined || expiries.has(id)) return;
  expiries.set(id, window.setTimeout(() => useIslandStore.getState().dismiss(id), ttl));
};

export const useIslandStore = create<IslandStore>((set, get) => ({
  presented: [],
  post: null,

  present: (state, { ttl } = {}) => {
    forget(state.id);

    set({
      presented: [
        ...get().presented.filter((raised) => raised.id !== state.id),
        state,
      ],
    });

    if (!ttl) return;
    lifetimes.set(state.id, ttl);
    if (!held.has(state.id)) time(state.id);
  },

  dismiss: (id) => {
    forget(id);
    const presented = get().presented.filter((raised) => raised.id !== id);
    // The island dismisses its hint on every hover: a fresh list would re-render for nothing.
    if (presented.length !== get().presented.length) set({ presented });
  },

  hold: (id) => {
    held.add(id);
    stop(id);
  },

  release: (id) => {
    held.delete(id);
    time(id);
  },

  setPost: (post) => set({ post }),
}));
