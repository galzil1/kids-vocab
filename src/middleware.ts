import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase-middleware';

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: ['/', '/words', '/words/:path*', '/learn', '/learn/:path*', '/login', '/signup', '/auth/:path*'],
};
