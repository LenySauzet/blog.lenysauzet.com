import { postExists } from '@/lib/posts/post-exists';
import { viewCounterOf, type ViewsResponse } from '@/lib/services/views';

const countView = viewCounterOf(process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN);

const NO_STORE = { 'Cache-Control': 'no-store' };

const answer = (views: ViewsResponse['views'], status = 200) =>
  Response.json({ views } satisfies ViewsResponse, { status, headers: NO_STORE });

export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await postExists(slug))) return answer(null, 404);
  if (!countView) return answer(null);

  try {
    return answer(await countView(slug));
  } catch (error) {
    console.error('[views] Redis request failed:', error instanceof Error ? error.message : 'unknown');
    return answer(null, 503);
  }
}
