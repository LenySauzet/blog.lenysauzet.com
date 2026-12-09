import { describe, expect, it } from 'vitest';

import { blogData, PERSON_ID, postingData, serialize } from './structured-data';

const POST = {
  slug: 'shaders',
  title: 'Shaders',
  description: 'Pixels, one by one.',
  date: '2026-07-19',
  tags: ['webgl'],
};

describe('structured data', () => {
  it('credits the blog and every article to the person the portfolio describes', () => {
    expect(PERSON_ID).toBe('https://lenysauzet.com/#person');
    expect(blogData().author['@id']).toBe(PERSON_ID);
    expect(postingData(POST).author['@id']).toBe(PERSON_ID);
  });

  it('dates an article by its update, or by its publication when it has none', () => {
    expect(postingData(POST).dateModified).toBe('2026-07-19');
    expect(postingData({ ...POST, updated: '2026-10-29' }).dateModified).toBe('2026-10-29');
  });

  it('places an article in the blog and at its own address', () => {
    const posting = postingData(POST);

    expect(posting.url).toBe('https://blog.lenysauzet.com/posts/shaders');
    expect(posting.image).toBe('https://blog.lenysauzet.com/posts/shaders/opengraph-image');
    expect(posting.datePublished).toBe('2026-07-19');
    expect(posting.isPartOf['@id']).toBe(blogData()['@id']);
  });

  it('cannot close the script it is written into', () => {
    expect(serialize({ headline: '</script><script>' })).not.toContain('</script>');
  });
});
