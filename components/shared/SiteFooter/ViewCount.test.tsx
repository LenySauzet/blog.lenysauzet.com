import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ViewCount } from './ViewCount';

const answering = (status: number, views: number | null) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify({ views }), { status }));

afterEach(() => vi.unstubAllGlobals());

describe('ViewCount', () => {
  it('counts the visit, then shows the total', async () => {
    const fetch = answering(200, 1234);
    vi.stubGlobal('fetch', fetch);
    render(<ViewCount slug="shaders" />);

    expect(screen.getByText('-')).toBeInTheDocument();
    expect(await screen.findByText('1,234')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/views/shaders', expect.objectContaining({ method: 'POST' }));
  });

  it('keeps the dash when the counter cannot answer', async () => {
    const fetch = answering(503, 5);
    vi.stubGlobal('fetch', fetch);
    render(<ViewCount slug="shaders" />);

    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
    await act(async () => {
      await fetch.mock.results[0]?.value;
    });
    expect(screen.getByText('-')).toBeInTheDocument();
    expect(screen.queryByText('5')).not.toBeInTheDocument();
  });
});
