import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';

// Routes yang memerlukan authentication
const protectedRoutes = ['/dashboard', '/checkout', '/cart'];

// Routes yang hanya bisa diakses admin
const adminRoutes = ['/admin'];

// Routes yang tidak boleh diakses jika sudah login
const authRoutes = ['/auth/login', '/auth/register'];

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  
  // Create Supabase client with proper cookie handling
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ 
            name, 
            value, 
            ...options,
            sameSite: 'lax',
            path: '/',
          });
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ 
            name, 
            value: '', 
            ...options,
            sameSite: 'lax',
            path: '/',
            maxAge: 0,
          });
        },
      },
    }
  );

  // Get session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const pathname = req.nextUrl.pathname;

  // Debug logging
  console.log('=== MIDDLEWARE DEBUG ===');
  console.log('Pathname:', pathname);
  console.log('Session exists:', !!session);
  console.log('Session user:', session?.user?.email);
  console.log('Cookies:', cookieStore.getAll().map(c => c.name));

  // Check if accessing admin routes
  if (pathname.startsWith('/admin')) {
    if (!session) {
      // Not logged in - redirect to login
      const redirectUrl = new URL('/auth/login', req.url);
      redirectUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Check if user is admin
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single();

    if (!userProfile || userProfile.role !== 'admin') {
      // Not admin - redirect to dashboard with error
      const redirectUrl = new URL('/dashboard', req.url);
      redirectUrl.searchParams.set('error', 'unauthorized');
      return NextResponse.redirect(redirectUrl);
    }

    return res;
  }

  // Check if accessing protected routes
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    if (!session) {
      // Not logged in - redirect to login
      const redirectUrl = new URL('/auth/login', req.url);
      redirectUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(redirectUrl);
    }

    return res;
  }

  // Check if accessing auth routes while logged in
  if (authRoutes.some(route => pathname.startsWith(route))) {
    if (session) {
      // Already logged in - redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return res;
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};