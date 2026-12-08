import { describe, expect, it } from 'vitest';

import { postExists } from './post-exists';

describe('postExists', () => {
  it('knows an article by its file', async () => {
    expect(await postExists('design-system')).toBe(true);
  });

  it('refuses a name with no article behind it', async () => {
    expect(await postExists('no-such-article')).toBe(false);
  });

  it('never leaves the content directory', async () => {
    expect(await postExists('../package')).toBe(false);
    expect(await postExists('Design-System')).toBe(false);
  });
});
