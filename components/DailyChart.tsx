'use client';
import { useState } from 'react';

// Fixed-size viewBox; scales with its container.
const W = 560, H = 180, LEFT = 36, BOTTOM = 22, TOP = 14;
const label = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map(m => m * step).find(m => m >= value) ?? value;
}

export default function DailyChart({ title, unit, data }: { title: string; unit: string; data: Array<{ date: string; value: number }> }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map(d => d.value)));
  const band = (W - LEFT) / data.length;
  const width = Math.min(24, Math.max(1, band - 2));
  const y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / max);
  const base = y(0);
  const shown = active === null ? null : data[active];
  const ticks = [0, max / 2, max];
  const xLabels = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
  return <figure className="surface p-4">
    <figcaption className="flex items-baseline justify-between gap-3">
      <span className="text-[15px] font-semibold text-slate-900">{title}</span>
      <span className="text-[13px] tabular-nums text-slate-500" aria-live="polite">{shown ? `${label(shown.date)}: ${shown.value.toLocaleString('en-US')} ${unit}` : 'Per day, UTC'}</span>
    </figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={`${title} per day. Exact numbers are in the daily table below.`} onPointerLeave={() => setActive(null)}>
      {ticks.map(t => <g key={t}><line x1={LEFT} x2={W} y1={y(t)} y2={y(t)} stroke="#e2e8f0" /><text x={LEFT - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{t.toLocaleString('en-US')}</text></g>)}
      {data.map((d, i) => {
        const x = LEFT + band * i + (band - width) / 2; const top = y(d.value); const r = Math.min(4, width / 2, base - top);
        return <g key={d.date} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
          <rect x={LEFT + band * i} y={TOP} width={band} height={base - TOP} fill={active === i ? '#f1f5f9' : 'transparent'} />
          {d.value > 0 && <path d={`M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + width - r}Q${x + width},${top} ${x + width},${top + r}V${base}Z`} fill="#257de0" />}
        </g>;
      })}
      {xLabels.map(i => <text key={i} x={i === 0 ? LEFT : i === data.length - 1 ? W : LEFT + band * (i + 0.5)} y={H - 6} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#64748b">{label(data[i].date)}</text>)}
    </svg>
  </figure>;
}
