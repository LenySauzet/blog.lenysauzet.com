import { describe, expect, it, vi } from 'vitest';

const incr = vi.fn(async () => 7);
const built: unknown[] = [];

vi.mock('@upstash/redis', () => ({
  Redis: class {
    constructor(config: unknown) {
      built.push(config);
    }
    incr = incr;
  },
}));

const { viewCounterOf } = await import('./views');

describe('viewCounterOf', () => {
  it('has no counter without both credentials', () => {
    expect(viewCounterOf(undefined, undefined)).toBeUndefined();
    expect(viewCounterOf('https://store.upstash.io', undefined)).toBeUndefined();
    expect(viewCounterOf(undefined, 'token')).toBeUndefined();
  });

  it('adds a view under the key every count so far lives at', async () => {
    const countView = viewCounterOf('https://store.upstash.io', 'token');

    expect(await countView?.('shaders')).toBe(7);
    expect(incr).toHaveBeenCalledWith('views:shaders');
  });

  it('never retries, as a retried INCR can count one view twice', () => {
    viewCounterOf('https://store.upstash.io', 'token');

    expect(built.at(-1)).toMatchObject({ retry: false, signal: expect.any(Function) });
  });
});
