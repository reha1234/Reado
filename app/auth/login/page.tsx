"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/app/utils/supabase/client";
import { useScaleFix } from "@/app/hooks/useScaleFix";

export default function LoginPage() {
  // Fix untuk icon scaling issue
  useScaleFix();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const checkAuth = async () => {
      try {
        setIsCheckingAuth(true);

        // Check session first
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          console.error("Session check error:", sessionError);
          return;
        }

        // If session exists, get user
        if (session) {
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();

          if (userError) {
            console.error("User check error:", userError);
            return;
          }

          if (user && user.email) {
            console.log("User authenticated, redirecting to dashboard");

            // Store debug info
            const debugData = {
              user: {
                id: user.id,
                email: user.email,
                created_at: user.created_at,
                user_metadata: user.user_metadata,
                app_metadata: user.app_metadata,
              },
              session: {
                expires_at: session?.expires_at,
                access_token: session?.access_token?.substring(0, 20) + "...",
                refresh_token: session?.refresh_token?.substring(0, 20) + "...",
              },
              timestamp: new Date().toISOString(),
            };
            setDebugInfo(debugData);

            // Redirect to dashboard
            router.replace("/dashboard");
            return;
          }
        }

        // Only check URL params after confirming no session
        const urlParams = new URLSearchParams(window.location.search);
        const urlError = urlParams.get("error");
        const message = urlParams.get("message");

        if (urlError) {
          const errorMessages: Record<string, string> = {
            bad_code_verifier:
              "Sesi login telah kedaluwarsa. Silakan coba login lagi.",
            access_denied:
              "Akses ditolak. Pastikan Anda mengizinkan akses Google.",
            invalid_request: "Permintaan tidak valid. Silakan coba lagi.",
          };

          const userFriendlyMessage = errorMessages[urlError] || urlError;
          setError(userFriendlyMessage);

          // Clear URL parameters
          window.history.replaceState({}, "", window.location.pathname);
        }

        if (message) {
          setError(decodeURIComponent(message));
          window.history.replaceState({}, "", window.location.pathname);
        }

        // Load saved email from localStorage if remember me is checked
        const savedEmail = localStorage.getItem("rememberedEmail");
        if (savedEmail) {
          setEmail(savedEmail);
          setRememberMe(true);
        }
      } catch (error) {
        console.error("Auth check error:", error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [searchParams, router, supabase.auth, isClient]);

  const handleClearSession = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      sessionStorage.clear();
      setDebugInfo(null);
      alert("Session cleared. Please refresh the page.");
      router.refresh();
    } catch (error) {
      console.error("Error clearing session:", error);
      alert("Error clearing session");
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          setError("Email atau password salah");
        } else if (error.message.includes("Email not confirmed")) {
          setError("Email belum diverifikasi. Silakan cek email Anda.");
        } else {
          setError(error.message || "Terjadi kesalahan saat login");
        }
        return;
      }

      if (data.user) {
        // Save email if remember me is checked
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }

        // Redirect to dashboard or the redirect URL from search params
        const redirectTo = searchParams.get("redirect") || "/dashboard";
        router.push(redirectTo);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setError(error.message || "Terjadi kesalahan saat login");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      setError("");

      // Clear any existing PKCE storage to prevent conflicts
      if (typeof window !== 'undefined') {
        // Clear Supabase auth storage
        const supabaseStorageKeys = Object.keys(localStorage).filter(key => 
          key.startsWith('sb-') || key.startsWith('supabase.')
        );
        supabaseStorageKeys.forEach(key => localStorage.removeItem(key));
        
        // Clear sessionStorage as well
        const supabaseSessionKeys = Object.keys(sessionStorage).filter(key => 
          key.startsWith('sb-') || key.startsWith('supabase.')
        );
        supabaseSessionKeys.forEach(key => sessionStorage.removeItem(key));
      }

      const origin = window.location.origin;
      const redirectTo = `${origin}/auth/callback`;

      console.log("Google OAuth redirect to:", redirectTo);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          skipBrowserRedirect: false,
        },
      });

      if (error) {
        console.error("Google OAuth error:", error);
        throw error;
      }
    } catch (error: any) {
      console.error("Google login error:", error);
      let errorMessage = "Terjadi kesalahan saat login dengan Google";

      if (error.message?.includes("popup")) {
        errorMessage =
          "Popup diblok oleh browser. Izinkan popup untuk website ini";
      } else if (error.code === "bad_code_verifier" || error.message?.includes("code challenge") || error.message?.includes("code verifier")) {
        errorMessage =
          "Sesi login telah kedaluwarsa. Silakan refresh halaman dan coba lagi";
        // Clear storage on PKCE error
        if (typeof window !== 'undefined') {
          const supabaseStorageKeys = Object.keys(localStorage).filter(key => 
            key.startsWith('sb-') || key.startsWith('supabase.')
          );
          supabaseStorageKeys.forEach(key => localStorage.removeItem(key));
        }
      } else if (error.message?.includes("PKCE")) {
        errorMessage =
          "Masalah autentikasi. Silakan refresh halaman dan coba lagi";
      }

      setError(errorMessage);
    } finally {
      setGoogleLoading(false);
    }
  };

  // Loading state saat check auth
  if (isCheckingAuth && isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-12">
          <div className="inline-flex flex-col items-center mb-8">
            <div className="relative mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl rotate-45 flex items-center justify-center shadow-xl shadow-emerald-200 animate-pulse">
                <svg
                  className="w-10 h-10 text-white -rotate-45"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Memeriksa autentikasi...
            </h1>
            <p className="text-gray-600">Harap tunggu sebentar</p>
          </div>

          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100 flex items-center justify-center px-4 py-12">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex flex-col items-center mb-6 group"
          >
            <div className="relative mb-3">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl rotate-45 flex items-center justify-center shadow-xl shadow-emerald-200 group-hover:rotate-[50deg] transition-transform duration-300">
                <svg
                  className="w-9 h-9 text-white -rotate-45"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full animate-pulse"></div>
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Reado
            </span>
            <span className="text-sm text-emerald-600/70 font-medium">
              Tumbuh Bersama Bacaan
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Selamat Datang Kembali
          </h1>
          <p className="text-gray-600">Lanjutkan perjalanan membaca Anda</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl animate-shake">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <p className="text-sm text-red-700 font-medium">{error}</p>
                  {error.includes("Email atau password") && (
                    <p className="text-xs text-red-600 mt-1">
                      Pastikan email dan password benar, atau{" "}
                      <Link
                        href="/auth/forgot-password"
                        className="underline font-semibold"
                      >
                        reset password
                      </Link>
                    </p>
                  )}
                  {error.includes("Google") && (
                    <p className="text-xs text-red-600 mt-1">
                      Coba login dengan email atau hubungi administrator
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Google Login Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold py-4 px-4 rounded-2xl hover:bg-gray-50 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-100 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group mb-6"
          >
            {googleLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-gray-700"></div>
            ) : (
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            <span className="group-hover:text-emerald-700 transition-colors">
              {googleLoading ? "Memproses..." : "Masuk dengan Google"}
            </span>
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-medium">
                Atau masuk dengan email
              </span>
            </div>
          </div>

          {/* Email Login Form */}
          <form onSubmit={handleEmailLogin} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all bg-white/50 placeholder-gray-500"
                  placeholder="nama@email.com"
                  disabled={loading || googleLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-300 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all bg-white/50 placeholder-gray-500"
                  placeholder="••••••••"
                  disabled={loading || googleLoading}
                  autoComplete="current-password"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                  <button
                    type="button"
                    className="text-gray-500 hover:text-emerald-600 focus:outline-none"
                    onClick={() => {
                      const passwordInput = document.getElementById(
                        "password"
                      ) as HTMLInputElement;
                      if (passwordInput.type === "password") {
                        passwordInput.type = "text";
                      } else {
                        passwordInput.type = "password";
                      }
                    }}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2 cursor-pointer transition-colors"
                  disabled={loading || googleLoading}
                />
                <span className="ml-2 text-sm text-gray-600 group-hover:text-gray-800 transition-colors">
                  Ingat saya
                </span>
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors hover:underline"
              >
                Lupa password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 px-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-xl shadow-emerald-200 hover:shadow-2xl hover:shadow-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Memproses...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    />
                  </svg>
                  Masuk
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Belum punya akun?{" "}
            <Link
              href="/auth/register"
              className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-center text-gray-500">
              Dengan login, Anda menyetujui{" "}
              <Link href="/terms" className="text-emerald-600 hover:underline">
                Syarat & Ketentuan
              </Link>{" "}
              dan{" "}
              <Link
                href="/privacy"
                className="text-emerald-600 hover:underline"
              >
                Kebijakan Privasi
              </Link>{" "}
              kami
            </p>

            {/* Debug section */}
            <div className="mt-4 text-center border-t pt-4">
              <p className="text-xs text-gray-500 mb-2">Debug Section</p>
              <button
                onClick={() => setDebugMode(!debugMode)}
                className="text-xs text-blue-600 hover:text-blue-800 underline font-semibold bg-blue-50 px-3 py-1 rounded"
              >
                {debugMode ? "Sembunyikan Debug" : "Tampilkan Debug Info"}
              </button>

              {debugMode && (
                <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                  <div className="mb-2 p-2 bg-white rounded border">
                    <p className="font-semibold mb-1">Debug Info:</p>
                    {debugInfo ? (
                      <div className="text-left">
                        <p>
                          <strong>User ID:</strong> {debugInfo.user?.id}
                        </p>
                        <p>
                          <strong>Email:</strong> {debugInfo.user?.email}
                        </p>
                        <p>
                          <strong>Created:</strong> {debugInfo.user?.created_at}
                        </p>
                        <p>
                          <strong>Role:</strong>{" "}
                          {debugInfo.user?.user_metadata?.role || "customer"}
                        </p>
                        <p>
                          <strong>Session Expires:</strong>{" "}
                          {debugInfo.session?.expires_at
                            ? new Date(
                                debugInfo.session.expires_at * 1000
                              ).toLocaleString()
                            : "N/A"}
                        </p>
                        <p>
                          <strong>Timestamp:</strong> {debugInfo.timestamp}
                        </p>
                      </div>
                    ) : (
                      <p>Tidak ada session aktif</p>
                    )}
                  </div>
                  <button
                    onClick={handleClearSession}
                    className="w-full bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 mb-1"
                  >
                    Hapus Session
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        JSON.stringify(debugInfo, null, 2)
                      );
                      alert("Debug info copied to clipboard");
                    }}
                    className="w-full bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                  >
                    Copy Debug Info
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-emerald-600 transition-colors group"
          >
            <svg
              className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Kembali ke beranda
          </Link>
        </div>
      </div>

      {/* Tambahkan style untuk animasi shake */}
      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-5px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(5px);
          }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
