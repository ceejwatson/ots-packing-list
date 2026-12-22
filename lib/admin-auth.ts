import { createHash, timingSafeEqual } from 'node:crypto';

export const MIN_KEY_LENGTH = 20;

export function adminKey(): string | null {
  const key = process.env.ADMIN_KEY;
  return key && key.length >= MIN_KEY_LENGTH ? key : null;
}

const digest = (value: string) => createHash('sha256').update(value).digest();

/**
 * One key, two ways in: browsers use the sign-in prompt (any username, the key
 * as password); Claude and scripts send "Authorization: Bearer <key>".
 */
export function adminAuthorized(authorization: string | null): boolean {
  const key = adminKey();
  if (!key || !authorization || authorization.length > 2048) return false;
  let supplied: string;
  if (/^bearer /i.test(authorization)) supplied = authorization.slice(7);
  else if (/^basic /i.test(authorization)) {
    const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
    if (!decoded.includes(':')) return false;
    supplied = decoded.slice(decoded.indexOf(':') + 1);
  } else return false;
  return timingSafeEqual(digest(supplied), digest(key));
}
