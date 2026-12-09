import siteConfig from '@/config/site';

const FILENAME = siteConfig.resumeUrl.split('/').pop() ?? 'resume.pdf';

// Proxied: `download` is ignored across origins, so a CDN link navigates away.
export async function GET() {
  const upstream = await fetch(siteConfig.resumeUrl);

  if (!upstream.ok || !upstream.body) {
    return new Response('Resume unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }

  const headers = new Headers({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${FILENAME}"`,
    'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
  });
  const length = upstream.headers.get('Content-Length');
  if (length && !upstream.headers.has('Content-Encoding')) headers.set('Content-Length', length);

  return new Response(upstream.body, { headers });
}
