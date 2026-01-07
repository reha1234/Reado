// app/auth/callback/route.ts
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const error = requestUrl.searchParams.get("error");
  const error_description = requestUrl.searchParams.get("error_description");

  // Handle OAuth errors
  if (error) {
    console.error("OAuth Error:", error, error_description);
    const loginUrl = new URL("/auth/login", request.url);

    // Clean up error message
    let cleanError = error;
    if (error.includes("bad_code_verifier") || error.includes("code challenge") || error.includes("code verifier")) {
      cleanError = "bad_code_verifier";
    }

    loginUrl.searchParams.set("error", cleanError);
    if (error_description) {
      loginUrl.searchParams.set("message", error_description);
    }
    return NextResponse.redirect(loginUrl);
  }

  // Handle successful OAuth
  if (code) {
    try {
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
                sameSite: "lax",
                path: "/",
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
              });
            },
            remove(name: string, options: CookieOptions) {
              cookieStore.set({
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

      // Exchange code for session
      const { error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        console.error("Code exchange error:", exchangeError);
        throw exchangeError;
      }

      console.log("OAuth success");

      // Get the redirect URL
      const redirectTo =
        requestUrl.searchParams.get("next") || 
        requestUrl.searchParams.get("redirect") || 
        "/dashboard";
      return NextResponse.redirect(new URL(redirectTo, request.url));
    } catch (error: any) {
      console.error("Auth callback error:", error);
      const loginUrl = new URL("/auth/login", request.url);
      
      // Handle PKCE errors specifically
      if (error.message?.includes("code challenge") || error.message?.includes("code verifier") || error.code === "bad_code_verifier") {
        loginUrl.searchParams.set("error", "bad_code_verifier");
        loginUrl.searchParams.set("message", "Sesi login telah kedaluwarsa. Silakan refresh halaman dan coba lagi");
      } else {
        loginUrl.searchParams.set("error", "Authentication failed");
        loginUrl.searchParams.set(
          "message",
          error.message || "Terjadi kesalahan saat login"
        );
      }
      
      return NextResponse.redirect(loginUrl);
    }
  }

  // If no code and no error, redirect to login
  return NextResponse.redirect(new URL("/auth/login", request.url));
}
