"use client";
import { useEffect, useState } from 'react';
import PackingItemCard from './PackingItemCard';
import { wotsGroups, wotsItems, type WotsItem } from '@/lib/wots-data';

// Kept apart from the OTS plan so neither checklist can change the other.
const KEY = 'wots-checklist-v1';
type Section = 'All' | 'Womens' | 'Mens';
type Saved = { section: Section; packed: string[] };
const sections: { value: Section; label: string }[] = [{ value: 'All', label: 'All' }, { value: 'Womens', label: 'Women' }, { value: 'Mens', label: 'Men' }];

function read(): Saved {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    const packed = Array.isArray(data?.packed) ? data.packed.filter((id: unknown) => wotsItems.some(i => i.id === id)) : [];
    return { section: sections.find(s => s.value === data?.section)?.value ?? 'All', packed };
  } catch { return { section: 'All', packed: [] }; }
}

export default function WotsChecklist() {
  const [saved, setSaved] = useState<Saved>({ section: 'All', packed: [] });
  const [ready, setReady] = useState(false);
  const [unpackedOnly, setUnpackedOnly] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const sync = () => { setSaved(read()); setReady(true); };
    sync(); window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const save = (next: Saved) => {
    setSaved(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); setSaveFailed(false); } catch { setSaveFailed(true); }
  };
  const toggle = (id: string) => save({ ...saved, packed: saved.packed.includes(id) ? saved.packed.filter(p => p !== id) : [...saved.packed, id] });

  const shown = (i: WotsItem) => !i.section || saved.section === 'All' || i.section === saved.section;
  const required = wotsItems.filter(i => shown(i) && i.category !== 'Recommended');
  const done = required.filter(i => saved.packed.includes(i.id)).length;
  const percent = Math.round(100 * done / required.length);

  return <>
    {saveFailed && <p role="alert" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Your browser could not save your progress. It may be lost when you leave this page.</p>}
    <section aria-label="Packing progress" className="surface mb-4 flex items-center gap-4 p-4 print:hidden sm:sticky sm:top-[72px] sm:z-30">
      <p className="w-16 shrink-0 text-[34px] font-bold leading-none tracking-tight text-slate-900">{percent}<span className="text-lg text-slate-400">%</span></p>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-slate-900">{!ready ? 'Loading…' : done === required.length ? 'All required items packed' : `${required.length - done} required left`}</p>
        <div role="progressbar" aria-label="Required warrant officer checklist progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className={`h-full rounded-full transition-all duration-500 ${percent === 100 ? 'bg-[#34C759]' : 'bg-[#007AFF]'}`} style={{ width: `${percent}%` }} />
        </div>
      </div>
    </section>
    <div className="segmented mb-3 print:hidden" role="group" aria-label="Show items for">{sections.map(s => <button key={s.value} disabled={!ready} aria-pressed={saved.section === s.value} onClick={() => save({ ...saved, section: s.value })} className={saved.section === s.value ? 'selected' : ''}>{s.label}</button>)}</div>
    <label className="surface mb-3 flex min-h-11 items-center justify-between gap-3 px-4 text-[15px] text-slate-900 print:hidden"><span>Hide packed items</span><input type="checkbox" role="switch" className="ios-switch" checked={unpackedOnly} onChange={e => setUnpackedOnly(e.target.checked)} /></label>
    <nav aria-label="Jump to a section" className="mb-6 flex flex-wrap gap-2 print:hidden">
      {wotsGroups.map(g => { const items = g.items.filter(shown); return <a key={g.id} href={`#${g.id}`} className="flex min-h-11 items-center rounded-full bg-white px-3.5 text-[13px] font-semibold text-[#0062CC] ring-1 ring-slate-200 hover:bg-slate-50">{g.short}<span className="ml-1.5 font-normal text-slate-500">{items.filter(i => saved.packed.includes(i.id)).length}/{items.length}</span></a>; })}
    </nav>
    <div className="space-y-7">
      {wotsGroups.map(g => { const items = g.items.filter(i => shown(i) && !(unpackedOnly && saved.packed.includes(i.id))); return <section key={g.id} id={g.id} aria-labelledby={`${g.id}-heading`} className="scroll-mt-4 sm:scroll-mt-44">
        <h2 id={`${g.id}-heading`} className="px-1 text-xl font-bold tracking-tight text-slate-900">{g.heading}</h2>
        <p className="mb-2 mt-0.5 px-1 text-[13px] leading-5 text-slate-500">{g.intro}</p>
        <div className="surface overflow-hidden divide-y divide-slate-100">
          {items.length === 0 && <p className="p-4 text-sm text-slate-500">Everything here is packed.</p>}
          {items.map(i => <PackingItemCard key={i.id} item={{ ...i, is_packed: saved.packed.includes(i.id) }} excluded={false} ready={ready} onChange={toggle} />)}
        </div>
      </section>; })}
    </div>
  </>;
}
