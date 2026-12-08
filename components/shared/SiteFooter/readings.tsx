import 'server-only';

import { format } from 'date-fns';

import siteConfig from '@/config/site';
import { buildInfo } from '@/lib/build-info';
import { postDate } from '@/lib/posts/post-date';
import { cn } from '@/lib/utils';

import { Browser, Clock, Dimensions } from './LiveReadings';
import { FOOTER_LINK, type Reading } from './SiteFooter';
import { ViewCount } from './ViewCount';

const MONO_LINK = cn(FOOTER_LINK, 'font-mono');

const dayOf = (date: string) => format(postDate(date), 'MMM d, yyyy');

const month = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  year: 'numeric',
  timeZone: siteConfig.author.timeZone,
});

export function siteReadings(): Reading[] {
  const { commit, builtAt } = buildInfo;

  return [
    {
      label: 'Commit',
      value: commit ? (
        <a href={commit.url} target="_blank" rel="noopener noreferrer" className={MONO_LINK}>
          {commit.short}
        </a>
      ) : (
        'local'
      ),
    },
    { label: 'Browser', value: <Browser /> },
    { label: `Time in ${siteConfig.author.country}`, value: <Clock /> },
    { label: 'Dimensions', value: <Dimensions /> },
    { label: 'Last updated', value: month.format(builtAt) },
    {
      label: 'Source',
      value: (
        <a href={siteConfig.repository} target="_blank" rel="noopener noreferrer" className={MONO_LINK}>
          GitHub
        </a>
      ),
    },
  ];
}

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
