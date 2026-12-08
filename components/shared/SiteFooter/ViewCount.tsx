'use client';

import { useEffect, useState } from 'react';

import type { ViewsResponse } from '@/lib/services/views';

const count = new Intl.NumberFormat('en-US');

export function ViewCount({ slug }: { slug: string }) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    const request = new AbortController();
    fetch(`/api/views/${slug}`, { method: 'POST', signal: request.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: ViewsResponse | null) => setViews(body?.views ?? null))
      .catch(() => setViews(null));
    return () => request.abort();
  }, [slug]);

  return views === null ? '-' : count.format(views);
}
