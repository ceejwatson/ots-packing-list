import { defaultOTSPackingList } from './packing-list-data';
import { wotsItems } from './wots-data';

export const publicPages = ['/', '/what-to-bring', '/warrant-officer', '/reporting', '/faqs', '/print'];

// Fixed list, so a stranger posting junk cannot invent channels.
export const channels = ['pinterest', 'reddit', 'facebook', 'instagram', 'tiktok', 'youtube', 'x', 'linkedin', 'discord', 'google', 'bing', 'ai', 'newsletter', 'search', 'referral', 'direct'] as const;
export type Channel = typeof channels[number];

export type SiteEvent = { event: 'page_view' | 'amazon_click'; page: string; channel: Channel; campaign?: string; item?: string };

// Items on both lists share an id, so the warrant officer list only adds the ones OTS lacks.
const otsIds = new Set(defaultOTSPackingList.map(i => i.id));
export const amazonItems = [...defaultOTSPackingList, ...wotsItems.filter(i => !otsIds.has(i.id))].filter(i => !i.aafes_only && (i.amazon_asin || i.amazon_search));
const itemIds = new Set(amazonItems.map(i => i.id));
export const campaignPattern = /^[a-z0-9_-]{1,40}$/;

const hosts: Array<[RegExp, Channel]> = [
  [/(^|\.)(pinterest\.[a-z.]+|pin\.it)$/, 'pinterest'], [/(^|\.)reddit\.com$/, 'reddit'],
  [/(^|\.)(facebook\.com|fb\.com)$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$/, 'x'], [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'],
  [/(^|\.)discord\.com$/, 'discord'],
  [/(^|\.)(chatgpt\.com|claude\.ai|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/, 'ai'],
  [/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com)$/, 'search'],
];

/** Where this visit came from: a tagged link wins, then the referring site. */
export function detectSource(search: string, referrer: string, ownHost: string): { channel: Channel; campaign?: string } {
  const params = new URLSearchParams(search);
  const campaign = (params.get('utm_campaign') || '').toLowerCase();
  const extra = campaignPattern.test(campaign) ? { campaign } : {};
  const tagged = (params.get('utm_source') || '').toLowerCase();
  if ((channels as readonly string[]).includes(tagged)) return { channel: tagged as Channel, ...extra };
  let host = '';
  try { host = new URL(referrer).hostname; } catch { /* no referrer */ }
  if (host && host !== ownHost) return { channel: hosts.find(([re]) => re.test(host))?.[1] ?? 'referral', ...extra };
  return { channel: tagged ? 'referral' : 'direct', ...extra };
}

/** Accepts only known values. Nothing personal can get through. */
export function parseEvent(value: unknown): SiteEvent | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { event, page, channel, campaign, item } = value as Record<string, unknown>;
  if (event !== 'page_view' && event !== 'amazon_click') return null;
  if (typeof page !== 'string' || !publicPages.includes(page)) return null;
  if (!(channels as readonly unknown[]).includes(channel)) return null;
  if (campaign !== undefined && (typeof campaign !== 'string' || !campaignPattern.test(campaign))) return null;
  if (event === 'amazon_click' ? typeof item !== 'string' || !itemIds.has(item) : item !== undefined) return null;
  return { event, page, channel: channel as Channel, ...(campaign ? { campaign: campaign as string } : {}), ...(item ? { item: item as string } : {}) };
}

/** Counter names inside each day's hash. */
export function counterFields(e: SiteEvent): string[] {
  const kind = e.event === 'page_view' ? 'v' : 'c';
  return [
    `${kind}`, `${kind}|page|${e.page}`, `${kind}|channel|${e.channel}`,
    ...(e.campaign ? [`${kind}|campaign|${e.channel}/${e.campaign}`] : []),
    ...(e.item ? [`${kind}|item|${e.item}`] : []),
  ];
}
