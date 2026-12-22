// Server-only Redis REST client (Upstash). Never import from client components.
// KV_REST_API_* are the names Vercel fills in when a Redis store is connected.
export function storeConfig(): { url: string; token: string } | null {
  const pairs = [
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
  ];
  for (const [url, token] of pairs) if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

// Previews and local runs must never mix into the live numbers.
export const keyPrefix = () => `ots:${process.env.VERCEL_ENV || 'development'}`;

/** Runs commands in one round trip and returns their results in order. */
export async function redisPipeline(commands: Array<Array<string | number>>): Promise<unknown[]> {
  const config = storeConfig();
  if (!config) throw new Error('Storage is not connected');
  const response = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands), cache: 'no-store', signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Storage request failed (${response.status})`);
  const data: unknown = await response.json();
  if (!Array.isArray(data) || data.length !== commands.length || data.some(d => !d || d.error)) throw new Error('Storage returned an error');
  return data.map(d => d.result);
}
