import fs from 'fs/promises';
import path from 'path';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function postExists(slug: string): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  return fs.access(path.join(process.cwd(), 'content', `${slug}.mdx`)).then(
    () => true,
    () => false
  );
}
