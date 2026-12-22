import type { Metadata } from 'next';
import { headers } from 'next/headers';
import CheckLinksButton from '@/components/CheckLinksButton';
import DailyChart from '@/components/DailyChart';
import LinkBuilder from '@/components/LinkBuilder';
import { adminAuthorized } from '@/lib/admin-auth';
import { buildReport, ranges, type Report, type Row } from '@/lib/analytics-report';
import { AMAZON_ASSOCIATE_ID } from '@/lib/packing-list-data';
import { storeConfig } from '@/lib/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dashboard', robots: { index: false, follow: false } };

const number = (n: number) => n.toLocaleString('en-US');
const rate = (clicks: number, views: number) => views ? `${(clicks / views * 100).toFixed(1)}%` : 'n/a';

function Change({ now, before, days }: { now: number; before: number; days: number }) {
  if (!before) return <p className="mt-1 text-[13px] text-slate-500">No earlier data to compare</p>;
  const pct = Math.round((now - before) / before * 100);
  return <p className="mt-1 text-[13px] text-slate-500">{pct === 0 ? 'Same as' : `${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}% vs`} the previous {days} days</p>;
}

function Table({ caption, first, rows, empty }: { caption: string; first: string; rows: Row[]; empty: string }) {
  return <section className="surface p-4">
    <h2 className="text-[15px] font-semibold text-slate-900">{caption}</h2>
    {rows.length === 0 ? <p className="mt-2 text-[13px] text-slate-500">{empty}</p> : <table className="mt-2 w-full text-left text-[13px] tabular-nums">
      <thead className="text-slate-500"><tr><th className="py-1.5 font-normal">{first}</th><th className="py-1.5 text-right font-normal">Page views</th><th className="py-1.5 text-right font-normal">Amazon clicks</th><th className="py-1.5 text-right font-normal">Click rate</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.name} className="border-t border-slate-100"><td className="break-all py-2 pr-2 text-slate-900">{r.name}</td><td className="text-right">{number(r.views)}</td><td className="text-right">{number(r.clicks)}</td><td className="text-right">{rate(r.clicks, r.views)}</td></tr>)}</tbody>
    </table>}
  </section>;
}

function LinkCheck({ report }: { report: Report }) {
  const check = report.linkCheck;
  const problems = check ? [...check.dead.map(p => ({ ...p, message: 'Link is dead' })), ...check.unavailable] : [];
  return <section className="surface p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-[15px] font-semibold text-slate-900">Amazon link check</h2>
      <CheckLinksButton />
    </div>
    {!check ? <p className="mt-2 text-[13px] text-slate-500">Not checked yet.</p> : <>
      <p className="mt-2 text-[13px] text-slate-600">{check.ok} of {check.total} products in stock{check.unverified > 0 ? `, ${check.unverified} could not be checked` : ''}. Last checked {new Date(check.checkedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC.</p>
      {check.unverified === check.total && <p className="mt-2 text-[13px] text-slate-900">Amazon did not answer for any product. That usually means the Creators API credentials or account eligibility need attention, not that the links are broken.</p>}
      {problems.length > 0 && <ul className="mt-2 divide-y divide-slate-100 text-[13px]">{problems.map(p => <li key={p.asin} className="py-2"><span className="font-semibold text-slate-900">{p.name}</span> ({p.asin}): {p.message ?? 'Unavailable'}</li>)}</ul>}
    </>}
  </section>;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  // Middleware already guards this route; check again in case it is ever bypassed.
  if (!adminAuthorized((await headers()).get('authorization'))) return <main id="main-content" className="p-8">Sign in required.</main>;
  const params = await searchParams;
  const days = ranges.includes(Number(params.days)) ? Number(params.days) : 30;
  let report: Report | null = null;
  let problem = '';
  if (!storeConfig()) problem = 'Storage is not connected, so nothing is being counted yet. In Vercel, open Storage, create an Upstash Redis database, connect it to this project, then redeploy.';
  else try { report = await buildReport(days); } catch { problem = 'Storage is connected but not responding. These numbers are missing, not zero.'; }

  return <main id="main-content" className="mx-auto max-w-5xl space-y-4 px-3 py-6 sm:px-6 sm:py-10">
    {/* Plain links and full reloads on purpose: same-page router updates here fetched but did not render (Next 15.5.25). */}
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h1 className="text-[32px] font-bold leading-9 tracking-tight text-slate-900">Dashboard</h1>
      <nav aria-label="Date range" className="flex gap-1">{ranges.map(r => <a key={r} href={`/admin?days=${r}`} aria-current={r === days ? 'page' : undefined} className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${r === days ? 'bg-[#007AFF]/10 text-[#007AFF]' : 'text-slate-500 hover:bg-slate-100'}`}>{r} days</a>)}</nav>
    </div>
    {problem && <p role="alert" className="surface p-4 text-[15px] text-slate-900">{problem}</p>}
    {report && <>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface p-4"><p className="text-[13px] text-slate-500">Page views</p><p className="text-[34px] font-bold leading-tight text-slate-900">{number(report.totals.views)}</p><Change now={report.totals.views} before={report.previous.views} days={days} /></div>
        <div className="surface p-4"><p className="text-[13px] text-slate-500">Clicks to Amazon</p><p className="text-[34px] font-bold leading-tight text-slate-900">{number(report.totals.clicks)}</p><Change now={report.totals.clicks} before={report.previous.clicks} days={days} /></div>
        <div className="surface p-4"><p className="text-[13px] text-slate-500">Click rate</p><p className="text-[34px] font-bold leading-tight text-slate-900">{rate(report.totals.clicks, report.totals.views)}</p><p className="mt-1 text-[13px] text-slate-500">Amazon clicks per page view</p></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DailyChart title="Page views" unit="views" data={report.daily.map(d => ({ date: d.date, value: d.views }))} />
        <DailyChart title="Clicks to Amazon" unit="clicks" data={report.daily.map(d => ({ date: d.date, value: d.clicks }))} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Table caption="Where visitors came from" first="Source" rows={report.channels} empty="No visits recorded in this period." />
        <Table caption="Your posts" first="Source / post name" rows={report.campaigns} empty="Share a link made below and its results show up here." />
        <Table caption="Pages" first="Page" rows={report.pages} empty="" />
        <LinkCheck report={report} />
      </div>
    </>}
    <h2 className="px-1 pt-2 text-[15px] font-semibold text-slate-900">Make a trackable link</h2>
    <LinkBuilder />
    {report && <>
      <details className="surface p-4" open><summary className="cursor-pointer text-[15px] font-semibold text-slate-900">Products by Amazon clicks</summary>
        <div className="overflow-x-auto"><table className="mt-2 w-full text-left text-[13px] tabular-nums"><thead className="text-slate-500"><tr><th className="py-1.5 font-normal">Product</th><th className="font-normal">Link type</th><th className="text-right font-normal">Clicks</th></tr></thead>
          <tbody>{report.products.map(p => <tr key={p.id} className="border-t border-slate-100"><td className="py-2 pr-2 text-slate-900">{p.name}</td><td className="pr-2">{p.asin ? `Exact product (${p.asin})` : 'Search results, not an exact product'}</td><td className="text-right">{number(p.clicks)}</td></tr>)}</tbody></table></div>
      </details>
      <details className="surface p-4"><summary className="cursor-pointer text-[15px] font-semibold text-slate-900">Daily numbers</summary>
        <table className="mt-2 w-full text-left text-[13px] tabular-nums"><thead className="text-slate-500"><tr><th className="py-1.5 font-normal">Date (UTC)</th><th className="text-right font-normal">Page views</th><th className="text-right font-normal">Amazon clicks</th></tr></thead>
          <tbody>{[...report.daily].reverse().map(d => <tr key={d.date} className="border-t border-slate-100"><td className="py-1.5">{d.date}</td><td className="text-right">{number(d.views)}</td><td className="text-right">{number(d.clicks)}</td></tr>)}</tbody></table>
      </details>
    </>}
    <p className="px-1 text-[13px] leading-5 text-slate-500">Counts leave out visitors who block tracking. Orders and commissions are not here: Amazon shows those in Associates Central under tracking ID {AMAZON_ASSOCIATE_ID}.</p>
  </main>;
}
