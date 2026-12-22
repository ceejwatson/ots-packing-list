'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { detectSource, parseEvent, publicPages, type SiteEvent } from '@/lib/analytics-events';

const KEY = 'ots-visit-source';

// Remember where the visit started so an Amazon click three pages later still
// credits the post that sent them. Cleared when the tab closes.
function visitSource(): Pick<SiteEvent, 'channel' | 'campaign'> {
  const fresh = detectSource(location.search, document.referrer, location.hostname);
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (fresh.channel === 'direct' && parseEvent({ event: 'page_view', page: '/', ...saved })) return saved;
    sessionStorage.setItem(KEY, JSON.stringify(fresh));
  } catch { /* storage blocked: still count the visit */ }
  return fresh;
}

function send(event: SiteEvent) {
  void fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event), keepalive: true }).catch(() => {});
}

export default function SiteAnalytics() {
  const page = usePathname();
  useEffect(() => {
    if (!publicPages.includes(page) || navigator.webdriver) return;
    const source = visitSource();
    send({ event: 'page_view', page, ...source });
    const clicked = (e: MouseEvent) => {
      if (e.type === 'auxclick' && e.button !== 1) return;
      const link = (e.target as Element | null)?.closest?.<HTMLElement>('a[data-amazon-item]');
      if (link?.dataset.amazonItem) send({ event: 'amazon_click', page, item: link.dataset.amazonItem, ...source });
    };
    document.addEventListener('click', clicked); document.addEventListener('auxclick', clicked);
    return () => { document.removeEventListener('click', clicked); document.removeEventListener('auxclick', clicked); };
  }, [page]);
  return null;
}
