import { Redis } from '@upstash/redis';

export type CountView = (slug: string) => Promise<number>;

export function viewCounterOf(url: string | undefined, token: string | undefined): CountView | undefined {
  if (!url || !token) return undefined;
  const redis = new Redis({ url, token });
  return (slug) => redis.incr(`views:${slug}`);
}
