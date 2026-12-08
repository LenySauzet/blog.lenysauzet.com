import { beforeEach, describe, expect, it, vi } from 'vitest';

let store: ((slug: string) => Promise<number>) | undefined;
const counted: string[] = [];

vi.mock('@/lib/services/views', () => ({
  viewCounterOf: () =>
    store &&
    ((slug: string) => {
      counted.push(slug);
      return store!(slug);
    }),
}));

const post = async (slug: string) => {
  vi.resetModules();
  const { POST } = await import('./route');
  return POST(new Request(`http://blog/api/views/${slug}`, { method: 'POST' }), { params: Promise.resolve({ slug }) });
};

beforeEach(() => {
  counted.length = 0;
});

describe('POST /api/views/[slug]', () => {
  it('counts a view of an article and answers its total, never cached', async () => {
    store = async () => 42;
    const response = await post('design-system');

    expect(counted).toEqual(['design-system']);
    expect(await response.json()).toEqual({ views: 42 });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('refuses a name with no article, without touching the store', async () => {
    store = async () => 42;
    const response = await post('no-such-article');

    expect(response.status).toBe(404);
    expect(counted).toEqual([]);
  });

  it('answers no total when the store fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    store = async () => {
      throw new Error('down');
    };
    const response = await post('design-system');

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ views: null });
  });

  it('answers no total, and no error, where no store is configured', async () => {
    store = undefined;
    const response = await post('design-system');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ views: null });
  });
});
