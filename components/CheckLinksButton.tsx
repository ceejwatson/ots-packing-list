'use client';
import { useState } from 'react';

export default function CheckLinksButton() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const check = async () => {
    setPending(true); setMessage('');
    try {
      const response = await fetch('/admin/check-links', { method: 'POST' });
      if (response.ok) return location.reload();
      setMessage((await response.json()).message);
    } catch { setMessage('The check did not finish. Try again.'); }
    setPending(false);
  };
  return <div className="flex flex-wrap items-center gap-3">
    <span role="status" className="text-[13px] text-slate-600">{message}</span>
    <button type="button" onClick={check} disabled={pending} className="min-h-11 rounded-full bg-[#007AFF] px-5 text-[15px] font-semibold text-white disabled:opacity-60">{pending ? 'Checking…' : 'Check links now'}</button>
  </div>;
}
