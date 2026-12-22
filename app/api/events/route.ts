import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { adminKey } from '@/lib/admin-auth';
import { counterFields, parseEvent } from '@/lib/analytics-events';
import { keyPrefix, redisPipeline, storeConfig } from '@/lib/store';

export const runtime = 'nodejs';

// Atomic: rate limit (60 per visitor per minute), then bump the day's counters.
// A full hash stops accepting new names, so junk campaigns cannot fill storage.
const script = `local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('EXPIRE', KEYS[1], 60) end
if n > 60 then return 0 end
local full = redis.call('HLEN', KEYS[2]) > 1000
for i = 1, #ARGV do
  if not full or redis.call('HEXISTS', KEYS[2], ARGV[i]) == 1 then redis.call('HINCRBY', KEYS[2], ARGV[i], 1) end
end
redis.call('EXPIRE', KEYS[2], 69120000)
return 1`;

const reply = (status: number) => new NextResponse(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: NextRequest) {
  const secret = adminKey();
  if (!storeConfig() || !secret) return reply(204);
  const origin = req.headers.get('origin');
  let originHost = '';
  try { originHost = new URL(origin || '').host; } catch { /* rejected below */ }
  if (originHost !== req.headers.get('host')) return reply(403);
  if (req.headers.get('sec-gpc') === '1' || req.headers.get('dnt') === '1') return reply(204);
  if (Number(req.headers.get('content-length') || Infinity) > 1024) return reply(413);
  const event = parseEvent(await req.json().catch(() => null));
  if (!event) return reply(400);
  const date = new Date().toISOString().slice(0, 10);
  // The address is only ever stored as a keyed hash, for 60 seconds.
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const visitor = createHmac('sha256', secret).update(`${date}:${ip}`).digest('hex');
  try {
    const [ok] = await redisPipeline([['EVAL', script, 2, `${keyPrefix()}:rate:${visitor}`, `${keyPrefix()}:day:${date}`, ...counterFields(event)]]);
    return reply(ok === 1 ? 204 : 429);
  } catch {
    console.warn('Analytics storage unavailable');
    return reply(503);
  }
}
