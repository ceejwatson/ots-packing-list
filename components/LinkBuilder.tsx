'use client';
import { useState } from 'react';
import { channels, publicPages } from '@/lib/analytics-events';

const taggable = channels.filter(c => !['search', 'referral', 'direct'].includes(c));

export default function LinkBuilder() {
  const [channel, setChannel] = useState<string>('pinterest');
  const [page, setPage] = useState('/');
  const [campaign, setCampaign] = useState('');
  const [copied, setCopied] = useState(false);
  const slug = campaign.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const link = `https://otspackinglist.com${page}?utm_source=${channel}${slug ? `&utm_campaign=${slug}` : ''}`;
  const edit = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); setCopied(false); };
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setCopied(false));
  return <div className="surface p-4">
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="grid gap-1 text-[13px] text-slate-600">Where you will post it<select className="field" value={channel} onChange={edit(setChannel)}>{taggable.map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="grid gap-1 text-[13px] text-slate-600">Page to send people to<select className="field" value={page} onChange={edit(setPage)}>{publicPages.map(p => <option key={p}>{p}</option>)}</select></label>
      <label className="grid gap-1 text-[13px] text-slate-600">Post name<input className="field" value={campaign} onChange={edit(setCampaign)} placeholder="january-checklist-pin" /></label>
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <code className="min-w-0 flex-1 break-all text-[13px] text-slate-900">{link}</code>
      <button type="button" onClick={copy} className="min-h-11 rounded-full bg-[#007AFF] px-5 text-[15px] font-semibold text-white">{copied ? 'Copied' : 'Copy link'}</button>
    </div>
  </div>;
}
