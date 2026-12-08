import { Redis } from '@upstash/redis';

const TIMEOUT_MS = 2000;

export type CountView = (slug: string) => Promise<number>;

export interface ViewsResponse {
  views: number | null;
}

export function viewCounterOf(url: string | undefined, token: string | undefined): CountView | undefined {
  if (!url || !token) return undefined;
  const redis = new Redis({ url, token, retry: false, signal: () => AbortSignal.timeout(TIMEOUT_MS) });
  return (slug) => redis.incr(`views:${slug}`);
}
