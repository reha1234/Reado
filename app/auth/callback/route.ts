// app/auth/callback/route.ts
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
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
    if (error.includes("bad_code_verifier")) {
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
      const supabase = createRouteHandlerClient({
        cookies: () => cookieStore,
      });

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
        requestUrl.searchParams.get("redirect") || "/dashboard";
      return NextResponse.redirect(new URL(redirectTo, request.url));
    } catch (error: any) {
      console.error("Auth callback error:", error);
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("error", "Authentication failed");
      loginUrl.searchParams.set(
        "message",
        error.message || "Terjadi kesalahan saat login"
      );
      return NextResponse.redirect(loginUrl);
    }
  }

  // If no code and no error, redirect to login
  return NextResponse.redirect(new URL("/auth/login", request.url));
}
