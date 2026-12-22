import { NextRequest, NextResponse } from "next/server";
import { authorizeAudit } from "@/lib/audit-guard";
import { runStockAudit } from "@/lib/stock-audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Internal diagnostic endpoint: audits every Amazon affiliate link on the
 * site via the Creators API instead of scraping product pages (which gets
 * bot-blocked). Not linked from the public UI.
 *
 * Send the key as "Authorization: Bearer <ADMIN_KEY>" (or the older
 * x-audit-key header). At most one audit per five minutes.
 */
export async function GET(req: NextRequest) {
  const key = req.headers.get('x-audit-key') ?? req.headers.get('authorization')?.replace(/^bearer /i, '') ?? null;
  const status = await authorizeAudit(key);
  if (status) return NextResponse.json({ error: status === 401 ? 'unauthorized' : status === 429 ? 'Audit cooldown active. Try again in five minutes.' : 'Stock audits are unavailable.' }, { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '300' } : {}) } });
  try {
    return NextResponse.json(await runStockAudit(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'The Amazon Creators API could not be reached.' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
