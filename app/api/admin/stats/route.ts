import { NextRequest, NextResponse } from 'next/server';
import { adminAuthorized } from '@/lib/admin-auth';
import { buildReport, ranges } from '@/lib/analytics-report';
import { storeConfig } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// The same numbers as /admin, as JSON, for Claude and scripts.
export async function GET(req: NextRequest) {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!adminAuthorized(req.headers.get('authorization'))) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers });
  if (!storeConfig()) return NextResponse.json({ error: 'Storage is not connected' }, { status: 503, headers });
  const days = Number(req.nextUrl.searchParams.get('days') ?? 30);
  if (!ranges.includes(days)) return NextResponse.json({ error: `days must be one of ${ranges.join(', ')}` }, { status: 400, headers });
  try { return NextResponse.json(await buildReport(days), { headers }); }
  catch { return NextResponse.json({ error: 'Storage unavailable' }, { status: 503, headers }); }
}
