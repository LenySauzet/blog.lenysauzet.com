import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Browser } from './LiveReadings';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter', () => {
  it('lists the readings it is handed, in a frame of their own', () => {
    render(<SiteFooter readings={[{ label: 'Published', value: 'Jul 19, 2026' }]} />);

    const metadata = screen.getByRole('region', { name: 'Metadata' });
    expect(within(metadata).getByText('Published')).toBeInTheDocument();
    expect(within(metadata).getByText('Jul 19, 2026')).toBeInTheDocument();
  });

  it('links the portfolio, the resume, the mail, the feed and the profiles', () => {
    render(<SiteFooter readings={[]} />);

    const links = within(screen.getByRole('navigation', { name: 'Links' }));
    expect(links.getByRole('link', { name: 'Portfolio' })).toHaveAttribute('href', 'https://lenysauzet.com');
    expect(links.getByRole('link', { name: 'Resume' })).toHaveAttribute('download');
    expect(links.getByRole('link', { name: 'Email' }).getAttribute('href')).toMatch(/^mailto:/);
    expect(links.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', '/rss');
    expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute('rel', 'me noopener noreferrer');
  });
});

describe('Browser', () => {
  it('names the browser it runs in', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 (Macintosh; rv:133.0) Gecko/20100101 Firefox/133.0'
    );
    render(<Browser />);

    expect(screen.getByText('Firefox')).toBeInTheDocument();
  });
});
