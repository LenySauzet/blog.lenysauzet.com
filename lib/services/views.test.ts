import { describe, expect, it } from 'vitest';

import { viewCounterOf } from './views';

describe('viewCounterOf', () => {
  it('has no counter without both credentials', () => {
    expect(viewCounterOf(undefined, undefined)).toBeUndefined();
    expect(viewCounterOf('https://store.upstash.io', undefined)).toBeUndefined();
    expect(viewCounterOf(undefined, 'token')).toBeUndefined();
  });

  it('has one with them', () => {
    expect(viewCounterOf('https://store.upstash.io', 'token')).toBeTypeOf('function');
  });
});
