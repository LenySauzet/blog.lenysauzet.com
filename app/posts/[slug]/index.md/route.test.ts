import { describe, expect, it, vi } from 'vitest';

import { GET } from './route';

vi.mock('@/lib/posts/post-utils', () => ({
  getPosts: async () => [
    { slug: 'shaders', metadata: { title: 'Shaders' } },
    { slug: 'sketch', metadata: { title: 'A Sketch', draft: true } },
  ],
}));

vi.mock('@/lib/posts/post-markdown', () => ({ toMarkdown: () => '# Post' }));

const twinOf = (slug: string) => GET(new Request('http://localhost'), { params: Promise.resolve({ slug }) });

describe('the Markdown twin', () => {
  it('keeps a draft out of search engines, as its page does', async () => {
    expect((await twinOf('sketch')).headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect((await twinOf('shaders')).headers.has('x-robots-tag')).toBe(false);
  });
});
