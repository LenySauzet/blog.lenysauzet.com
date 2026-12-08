import { describe, expect, it } from 'vitest';

import { rubberBand } from './springs';

describe('rubberBand', () => {
  it('gives way less and less, and never past its limit', () => {
    const pulls = [10, 40, 200, 2000].map((distance) => rubberBand(distance, 40));

    expect(pulls).toEqual([...pulls].sort((a, b) => a - b));
    expect(pulls.every((pull, index) => pull < [10, 40, 200, 2000][index]!)).toBe(true);
    expect(rubberBand(1e9, 40)).toBeLessThan(40);
  });

  it('pulls both ways alike', () => {
    expect(rubberBand(-25, 40)).toBe(-rubberBand(25, 40));
    expect(rubberBand(0, 40)).toBe(0);
  });
});
