import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import siteConfig from '@/config/site';

import { postReadings } from './readings';
import { SiteFooter } from './SiteFooter';

const POST = { slug: 'shaders', date: '2026-07-19', minutes: 5 };

describe('postReadings', () => {
  it('reads the article: its dates, its length and where its source lives', () => {
    render(<SiteFooter readings={postReadings({ ...POST, updated: '2026-10-29' })} />);

    expect(screen.getByText('Jul 19, 2026')).toBeInTheDocument();
    expect(screen.getByText('Oct 29, 2026')).toBeInTheDocument();
    expect(screen.getByText('5 min')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'GitHub' })[0]).toHaveAttribute(
      'href',
      `${siteConfig.repository}/blob/main/content/shaders.mdx`
    );
    expect(screen.getByRole('link', { name: 'index.md' })).toHaveAttribute('href', '/posts/shaders/index.md');
  });

  it('shows a dash for an article never updated', () => {
    render(<SiteFooter readings={postReadings(POST)} />);

    expect(screen.getByText('Updated').nextElementSibling).toHaveTextContent('-');
  });
});
