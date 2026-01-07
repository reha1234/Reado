// middleware.ts
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({
    request: {
      headers: req.headers,
    },
  });

  // Create Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          res.cookies.set({
            name,
            value,
            ...options,
            sameSite: "lax",
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
          });
        },
        remove(name: string, options: CookieOptions) {
          res.cookies.set({
            name,
            value: "",
            ...options,
            sameSite: "lax",
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 0,
          });
        },
      },
    }
  );

  const pathname = req.nextUrl.pathname;

  // Skip middleware for static files and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/static") ||
    pathname.includes(".")
  ) {
    return res;
  }

  try {
    // Use getUser() instead of getSession() for better security and fresh user data
    // getSession() may return stale data, getUser() always fetches fresh user from server
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    console.log("=== MIDDLEWARE ===");
    console.log("Path:", pathname);
    console.log("Has User:", !!user);
    console.log("User Email:", user?.email);
    console.log("Auth Error:", error?.message);

    const isAuthenticated = !!user;
    const userRole = user?.user_metadata?.role || "customer";

    // Public routes
    const publicRoutes = [
      "/",
      "/auth/login",
      "/auth/register",
      "/auth/callback",
      "/auth/forgot-password",
      "/auth/reset-password",
      "/books",
      "/categories",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
      // Payment routes - must be public for Midtrans callbacks
      "/payment/finish",
      "/payment/error",
      "/payment/pending",
    ];

    // Protected routes
    const protectedRoutes = [
      "/dashboard",
      "/profile",
      "/purchases",
      "/checkout",
    ];
    const adminRoutes = ["/admin"];

    // Handle auth callback - no checks needed
    if (pathname.startsWith("/auth/callback")) {
      console.log("Auth callback route - allowing access");
      return res;
    }

    // Allow access to auth pages even when authenticated (users can manually log out if needed)
    // Commented out redirect to allow testing/login as different users
    // if (
    //   isAuthenticated &&
    //   (pathname.startsWith("/auth/login") ||
    //     pathname.startsWith("/auth/register"))
    // ) {
    //   console.log(
    //     "Authenticated user trying to access auth page, redirecting to dashboard"
    //   );
    //   return NextResponse.redirect(new URL("/dashboard", req.url));
    // }

    // Check if route is protected
    const isProtectedRoute = protectedRoutes.some((route) =>
      pathname.startsWith(route)
    );
    const isAdminRoute = adminRoutes.some((route) =>
      pathname.startsWith(route)
    );
    const isPublicRoute = publicRoutes.some((route) =>
      pathname.startsWith(route)
    );

    // Handle protected routes
    if (isProtectedRoute || isAdminRoute) {
      if (!isAuthenticated) {
        console.log("Unauthenticated access to protected route:", pathname);

        // Store attempted URL for redirect after login
        const loginUrl = new URL("/auth/login", req.url);
        loginUrl.searchParams.set("redirect", pathname);

        return NextResponse.redirect(loginUrl);
      }

      // Check admin routes
      if (isAdminRoute && userRole !== "admin") {
        console.log("Non-admin user trying to access admin route:", pathname);
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Allow public routes
    if (isPublicRoute) {
      return res;
    }
  } catch (error) {
    console.error("Middleware error:", error);
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
