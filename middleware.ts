import { NextRequest, NextResponse } from 'next/server';
import { adminAuthorized, adminKey, MIN_KEY_LENGTH } from '@/lib/admin-auth';

const privateHeaders = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };

export function middleware(req: NextRequest) {
  if (!adminKey()) return new NextResponse(`Dashboard is off. Set ADMIN_KEY (${MIN_KEY_LENGTH}+ characters) in Vercel, then redeploy.`, { status: 503, headers: privateHeaders });
  if (!adminAuthorized(req.headers.get('authorization'))) {
    return new NextResponse('Sign in required.', { status: 401, headers: { ...privateHeaders, 'WWW-Authenticate': 'Basic realm="OTS dashboard", charset="UTF-8"' } });
  }
  // Private headers for signed-in responses are set in next.config.js.
  return NextResponse.next();
}

export const config = { runtime: 'nodejs', matcher: ['/admin/:path*', '/api/admin/:path*'] };
