import type { ReactNode } from 'react';

import siteConfig from '@/config/site';
import { cn } from '@/lib/utils';

import { SelectionFrame } from '../SelectionFrame';

export interface Reading {
  label: string;
  value: ReactNode;
}

const LABEL = 'text-sm font-medium text-muted-foreground';

export const FOOTER_LINK =
  'w-fit rounded-sm text-sm text-subtle-foreground transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none';

const { social } = siteConfig;

const PROFILES = [
  { name: 'GitHub', url: social.github },
  { name: 'X', url: social.x },
  { name: 'Bluesky', url: social.bluesky },
  { name: 'LinkedIn', url: social.linkedin },
];

function LinkList({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-1.5">{children}</ul>;
}

export function SiteFooter({ readings, className }: { readings: Reading[]; className?: string }) {
  return (
    <footer className={cn('flex flex-col gap-8 overflow-x-clip pt-8', className)}>
      <section aria-labelledby="metadata-heading" className="flex flex-col gap-4">
        <h2 id="metadata-heading" className={LABEL}>
          Metadata
        </h2>
        <SelectionFrame className="lg:-mx-6 lg:px-6">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
            {readings.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-1">
                <dt className={LABEL}>{label}</dt>
                <dd className="font-mono text-sm text-subtle-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </SelectionFrame>
      </section>

      <nav aria-labelledby="links-heading" className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
        <h2 id="links-heading" className={cn(LABEL, 'col-span-2 sm:col-span-1')}>
          Links
        </h2>
        <LinkList>
          <li>
            <a href={social.work} className={FOOTER_LINK}>
              Portfolio
            </a>
          </li>
          <li>
            <a href="/resume" download className={FOOTER_LINK}>
              Resume
            </a>
          </li>
          <li>
            <a href={social.contact} className={FOOTER_LINK}>
              Email
            </a>
          </li>
          <li>
            <a href="/rss" className={FOOTER_LINK}>
              RSS
            </a>
          </li>
        </LinkList>
        <LinkList>
          {PROFILES.map(({ name, url }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="me noopener noreferrer" className={FOOTER_LINK}>
                {name}
              </a>
            </li>
          ))}
        </LinkList>
      </nav>
    </footer>
  );
}
