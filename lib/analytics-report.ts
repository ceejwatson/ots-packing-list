import { amazonItems, publicPages } from './analytics-events';
import { getAmazonLink } from './packing-list-data';
import { keyPrefix, redisPipeline } from './store';
import type { AuditSummary } from './stock-audit';

export const ranges = [7, 30, 90, 365];
export type Row = { name: string; views: number; clicks: number };
export type Report = {
  days: number;
  totals: { views: number; clicks: number };
  previous: { views: number; clicks: number };
  daily: Array<{ date: string; views: number; clicks: number }>;
  channels: Row[]; campaigns: Row[]; pages: Row[];
  products: Array<{ id: string; name: string; clicks: number; asin: string | null; link: string }>;
  linkCheck: AuditSummary | null;
};

const dateAt = (daysAgo: number, now: number) => new Date(now - daysAgo * 86400000).toISOString().slice(0, 10);

function toCounters(result: unknown): Record<string, number> {
  if (!Array.isArray(result)) throw new Error('Unexpected storage response');
  const out: Record<string, number> = {};
  for (let i = 0; i < result.length; i += 2) out[String(result[i])] = Number(result[i + 1]) || 0;
  return out;
}

export async function buildReport(days: number, now = Date.now()): Promise<Report> {
  const dates = Array.from({ length: days * 2 }, (_, i) => dateAt(days * 2 - 1 - i, now));
  const results = await redisPipeline([
    ...dates.map(d => ['HGETALL', `${keyPrefix()}:day:${d}`]),
    ['GET', `${keyPrefix()}:link-check`],
  ]);
  const perDay = results.slice(0, -1).map(toCounters);
  const stored = results[results.length - 1];
  const sum = (list: Array<Record<string, number>>) => list.reduce<Record<string, number>>((all, day) => {
    for (const [k, v] of Object.entries(day)) all[k] = (all[k] || 0) + v;
    return all;
  }, {});
  const current = perDay.slice(days); const counts = sum(current); const before = sum(perDay.slice(0, days));
  const rows = (kind: string, seed: string[] = []): Row[] => {
    const names = new Set(seed);
    for (const key of Object.keys(counts)) { const [, k, name] = key.split('|'); if (k === kind) names.add(name); }
    return [...names].map(name => ({ name, views: counts[`v|${kind}|${name}`] || 0, clicks: counts[`c|${kind}|${name}`] || 0 }))
      .sort((a, b) => b.views - a.views || b.clicks - a.clicks);
  };
  return {
    days,
    totals: { views: counts.v || 0, clicks: counts.c || 0 },
    previous: { views: before.v || 0, clicks: before.c || 0 },
    daily: current.map((day, i) => ({ date: dates[days + i], views: day.v || 0, clicks: day.c || 0 })),
    channels: rows('channel'), campaigns: rows('campaign'), pages: rows('page', publicPages),
    products: amazonItems.map(i => ({ id: i.id, name: i.item_name, clicks: counts[`c|item|${i.id}`] || 0, asin: i.amazon_asin ?? null, link: getAmazonLink(i.amazon_search, i.amazon_asin) }))
      .sort((a, b) => b.clicks - a.clicks),
    linkCheck: typeof stored === 'string' ? JSON.parse(stored) as AuditSummary : null,
  };
}
