import { pinFeed } from '@/lib/pins';

export const dynamic = 'force-dynamic';

// Pinterest reads this feed about once a day and publishes anything new.
export function GET() {
  return new Response(pinFeed(), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=900' } });
}
