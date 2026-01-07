"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/app/utils/supabase/client";
import { useTheme } from "@/contexts/ThemeContext";
import { useScaleFix } from "@/app/hooks/useScaleFix";

export default function RegisterPage() {
  const { darkMode } = useTheme();
  
  // Fix untuk icon scaling issue
  useScaleFix();
  
  const supabase = createClient();
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  // Check for URL error parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    const details = urlParams.get('details');
    
    if (error) {
      const errorMessages: Record<string, string> = {
        'oauth_failed': 'Login dengan Google gagal',
        'auth_failed': 'Autentikasi gagal',
        'session_failed': 'Sesi gagal dibuat',
        'no_session': 'Tidak ada sesi yang ditemukan',
        'unexpected': 'Terjadi kesalahan yang tidak terduga',
        'no_code': 'Kode autentikasi tidak ditemukan'
      };
      
      setError(errorMessages[error] || 'Terjadi kesalahan');
      if (details) {
        setError(prev => `${prev}: ${decodeURIComponent(details)}`);
      }
      
      // Clear URL parameters
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Cek session dulu sebelum getUser
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error("Session check error:", sessionError);
          return;
        }
        
        // Jika tidak ada session, tidak perlu panggil getUser()
        if (!session) {
          console.log("No active session found");
          return;
        }
        
        // Gunakan getUser() hanya jika ada session
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          console.error("User check error:", userError);
          return;
        }
        
        // Validasi user lebih lengkap
        if (user && user.email) {
          // User sudah login dengan session valid, redirect ke dashboard
          console.log("User sudah login dengan session valid, redirect ke dashboard");
          router.push('/dashboard');
          return;
        }
      } catch (error) {
        console.error("Auth check error:", error);
        // Clear session jika terjadi error
        try {
          await supabase.auth.signOut();
        } catch (signOutError) {
          console.error("Error signing out:", signOutError);
        }
      }
    };

    checkAuth();
  }, [router]);

  // Password strength checker
  useEffect(() => {
    const password = formData.password;
    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    setPasswordStrength(strength);
  }, [formData.password]);

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return "bg-red-500";
    if (passwordStrength <= 4) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return "Lemah";
    if (passwordStrength <= 4) return "Sedang";
    return "Kuat";
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError("Nama lengkap harus diisi");
      return false;
    }

    if (!formData.email.trim()) {
      setError("Email harus diisi");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Format email tidak valid");
      return false;
    }

    if (formData.password.length < 8) {
      setError("Password minimal 8 karakter");
      return false;
    }

    if (passwordStrength < 3) {
      setError(
        "Password terlalu lemah, gunakan kombinasi huruf besar, kecil, angka, dan simbol"
      );
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password tidak cocok");
      return false;
    }

    if (!agreedToTerms) {
      setError("Anda harus menyetujui syarat dan ketentuan");
      return false;
    }

    return true;
  };

  const handleGoogleRegister = async () => {
    console.log("Google register button clicked!");
    
    try {
      setLoading(true);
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

      console.log("Starting Google OAuth...");
      console.log("Redirect URL:", `${window.location.origin}/auth/callback?next=/dashboard&source=register`);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard&source=register`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
          skipBrowserRedirect: false,
        },
      });

      console.log("OAuth response:", { data, error });

      if (error) throw error;
    } catch (error: any) {
      console.error("Google registration error:", error);
      let errorMessage = error.message || "Terjadi kesalahan saat registrasi dengan Google";
      
      // Handle PKCE errors specifically
      if (error.code === "bad_code_verifier" || error.message?.includes("code challenge") || error.message?.includes("code verifier")) {
        errorMessage = "Sesi login telah kedaluwarsa. Silakan refresh halaman dan coba lagi";
        // Clear storage on PKCE error
        if (typeof window !== 'undefined') {
          const supabaseStorageKeys = Object.keys(localStorage).filter(key => 
            key.startsWith('sb-') || key.startsWith('supabase.')
          );
          supabaseStorageKeys.forEach(key => localStorage.removeItem(key));
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      // Register user with Supabase
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.fullName,
            role: "customer",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      if (data.user) {
        // Create user profile in database
        const { error: profileError } = await supabase.from("users").insert({
          id: data.user.id,
          email: formData.email,
          name: formData.fullName,
          role: "customer",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("Error creating user profile:", profileError);
        }
      }

      setSuccess(
        "Registrasi berhasil! Silakan cek email Anda untuk verifikasi."
      );

      // Redirect after delay
      setTimeout(() => {
        router.push("/auth/login?message=check-email");
      }, 3000);
    } catch (error: any) {
      console.error("Registration error:", error);

      // Handle specific errors
      if (error.message?.includes("already registered")) {
        setError(
          "Email ini sudah terdaftar. Silakan login atau gunakan email lain."
        );
      } else if (error.message?.includes("weak password")) {
        setError(
          "Password terlalu lemah. Gunakan kombinasi huruf, angka, dan simbol."
        );
      } else {
        setError(error.message || "Terjadi kesalahan saat registrasi");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 py-12 ${
      darkMode 
        ? "bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900" 
        : "bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100"
    }`}>
      {/* Decorative background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-30 ${
          darkMode ? "bg-emerald-800" : "bg-emerald-200"
        }`}></div>
        <div className={`absolute bottom-0 left-0 w-96 h-96 rounded-full blur-3xl opacity-30 ${
          darkMode ? "bg-amber-800" : "bg-amber-200"
        }`}></div>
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
                  className="w-9 h-9 text-white -rotate-45 icon-fixed"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  style={{ width: '36px', height: '36px', minWidth: '36px', minHeight: '36px' }}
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
          <h1 className={`text-3xl font-bold mb-2 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}>
            Mulai Perjalanan Anda
          </h1>
          <p className={
            darkMode ? "text-gray-300" : "text-gray-600"
          }>
            Daftar dan temukan ribuan e-book pilihan
          </p>
        </div>

        {/* Register Card */}
        <div className={`rounded-3xl shadow-2xl border p-8 ${
          darkMode 
            ? "bg-stone-800/90 backdrop-blur-xl border-stone-700" 
            : "bg-white/80 backdrop-blur-xl border-white/50"
        }`}>
          {success && (
            <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0 icon-fixed"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <p className="text-sm text-green-700 font-medium">
                    {success}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Jika tidak menemukan email verifikasi, periksa folder spam.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0 icon-fixed"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Google Register Button */}
          <button
            onClick={handleGoogleRegister}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold py-4 px-4 rounded-2xl hover:bg-gray-50 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-100 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group mb-6"
          >
            <svg
              className="w-6 h-6 icon-fixed"
              viewBox="0 0 24 24"
              style={{ width: '24px', height: '24px', minWidth: '24px', minHeight: '24px' }}
            >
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
            <span className="group-hover:text-emerald-700 transition-colors">
              {loading ? "Memproses..." : "Daftar dengan Google"}
            </span>
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 font-medium">
                Atau daftar dengan email
              </span>
            </div>
          </div>

          {/* Email Register Form */}
          <form onSubmit={handleEmailRegister} className="space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className={`block text-sm font-semibold mb-2 ${
                  darkMode ? "text-gray-200" : "text-gray-700"
                }`}
              >
                Nama Lengkap
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400 icon-fixed"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  className={`w-full pl-12 pr-4 py-3.5 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all ${
                    darkMode 
                      ? "bg-stone-700/50 border-stone-600 text-white placeholder-stone-400" 
                      : "bg-white/50 border-gray-300 text-gray-900 placeholder-gray-500"
                  }`}
                  placeholder="John Doe"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className={`block text-sm font-semibold mb-2 ${
                  darkMode ? "text-gray-200" : "text-gray-700"
                }`}
              >
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400 icon-fixed"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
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
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className={`w-full pl-12 pr-4 py-3.5 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all ${
                    darkMode 
                      ? "bg-stone-700/50 border-stone-600 text-white placeholder-stone-400" 
                      : "bg-white/50 border-gray-300 text-gray-900 placeholder-gray-500"
                  }`}
                  placeholder="nama@email.com"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className={`block text-sm font-semibold mb-2 ${
                  darkMode ? "text-gray-200" : "text-gray-700"
                }`}
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400 icon-fixed"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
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
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className={`w-full pl-12 pr-12 py-3.5 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all ${
                    darkMode 
                      ? "bg-stone-700/50 border-stone-600 text-white placeholder-stone-400" 
                      : "bg-white/50 border-gray-300 text-gray-900 placeholder-gray-500"
                  }`}
                  placeholder="Minimal 8 karakter"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-emerald-600 transition-colors"
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5 icon-fixed"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29-3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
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
                  )}
                </button>
              </div>
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs ${
                      darkMode ? "text-gray-400" : "text-gray-600"
                    }`}>
                      Kekuatan Password:
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        passwordStrength <= 2
                          ? "text-red-600"
                          : passwordStrength <= 4
                          ? "text-yellow-600"
                          : "text-green-600"
                      }`}
                    >
                      {getPasswordStrengthText()}
                    </span>
                  </div>
                  <div className={`w-full rounded-full h-2 ${
                    darkMode ? "bg-stone-600" : "bg-gray-200"
                  }`}>
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                      style={{ width: `${(passwordStrength / 6) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className={`block text-sm font-semibold mb-2 ${
                  darkMode ? "text-gray-200" : "text-gray-700"
                }`}
              >
                Konfirmasi Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="w-5 h-5 text-emerald-400 icon-fixed"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px' }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className={`w-full pl-12 pr-12 py-3.5 border-2 rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 transition-all ${
                    darkMode 
                      ? "bg-stone-700/50 border-stone-600 text-white placeholder-stone-400" 
                      : "bg-white/50 border-gray-300 text-gray-900 placeholder-gray-500"
                  }`}
                  placeholder="Ulangi password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-emerald-600 transition-colors"
                >
                  {showConfirmPassword ? (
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
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29-3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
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
                  )}
                </button>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2 cursor-pointer mt-0.5"
              />
              <label
                htmlFor="terms"
                className={`text-sm cursor-pointer ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              >
                Saya menyetujui{" "}
                <Link
                  href="/terms"
                  className="text-emerald-600 hover:text-emerald-700 font-semibold"
                >
                  Syarat & Ketentuan
                </Link>{" "}
                dan{" "}
                <Link
                  href="/privacy"
                  className="text-emerald-600 hover:text-emerald-700 font-semibold"
                >
                  Kebijakan Privasi
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !agreedToTerms}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 px-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-xl shadow-emerald-200 hover:shadow-2xl hover:shadow-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
            >
              {loading ? "Memproses..." : "Daftar Sekarang"}
            </button>
          </form>

          <p className={`mt-8 text-center text-sm ${
            darkMode ? "text-gray-400" : "text-gray-600"
          }`}>
            Sudah punya akun?{" "}
            <Link
              href="/auth/login"
              className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              Masuk di sini
            </Link>
          </p>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 text-sm transition-colors group ${
              darkMode ? "text-gray-400 hover:text-emerald-400" : "text-gray-600 hover:text-emerald-600"
            }`}
          >
            <svg
              className="w-4 h-4 group-hover:-translate-x-1 transition-transform icon-fixed"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ width: '16px', height: '16px', minWidth: '16px', minHeight: '16px' }}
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
    </div>
  );
}
