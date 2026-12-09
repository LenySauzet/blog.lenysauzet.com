import 'server-only';

import { format } from 'date-fns';

import siteConfig from '@/config/site';
import { postDate } from '@/lib/posts/post-date';
import { cn } from '@/lib/utils';

import { FOOTER_LINK, type Reading } from './SiteFooter';
import { ViewCount } from './ViewCount';

const MONO_LINK = cn(FOOTER_LINK, 'font-mono');

const dayOf = (date: string) => format(postDate(date), 'MMM d, yyyy');

interface PostReadingsOptions {
  slug: string;
  date: string;
  updated?: string;
  minutes: number;
}

export function postReadings({ slug, date, updated, minutes }: PostReadingsOptions): Reading[] {
  return [
    { label: 'Published', value: dayOf(date) },
    { label: 'Updated', value: updated ? dayOf(updated) : '-' },
    { label: 'Reading time', value: `${minutes} min` },
    { label: 'Views', value: <ViewCount slug={slug} /> },
    {
      label: 'Source',
      value: (
        <a
          href={`${siteConfig.repository}/blob/main/content/${slug}.mdx`}
          target="_blank"
          rel="noopener noreferrer"
          className={MONO_LINK}
        >
          GitHub
        </a>
      ),
    },
    {
      label: 'Markdown',
      value: (
        <a href={`/posts/${slug}/index.md`} className={MONO_LINK}>
          index.md
        </a>
      ),
    },
  ];
}
