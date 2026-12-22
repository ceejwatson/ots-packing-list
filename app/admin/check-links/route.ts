import { NextRequest, NextResponse } from 'next/server';
import { adminAuthorized } from '@/lib/admin-auth';
import { authorizeAudit } from '@/lib/audit-guard';
import { runStockAudit } from '@/lib/stock-audit';

export const runtime = 'nodejs';
export const maxDuration = 300;

const reply = (message: string, status = 200) => NextResponse.json({ message }, { status, headers: { 'Cache-Control': 'private, no-store' } });

// Behind the dashboard button. Lives under /admin so the browser sends the sign-in.
export async function POST(req: NextRequest) {
  if (!adminAuthorized(req.headers.get('authorization'))) return reply('Sign in required.', 401);
  // Browsers attach the sign-in automatically, so refuse calls made by other sites.
  let originHost = '';
  try { originHost = new URL(req.headers.get('origin') || '').host; } catch { /* rejected below */ }
  if (originHost !== req.headers.get('host')) return reply('Rejected.', 403);
  const status = await authorizeAudit(process.env.AUDIT_API_SECRET || process.env.ADMIN_KEY || null);
  if (status === 429) return reply('Already checked in the last five minutes.', 429);
  if (status) return reply('Could not run. Storage is not reachable.', 503);
  try { await runStockAudit(); } catch { return reply('Amazon could not be reached.', 502); }
  return reply('Check finished.');
}
