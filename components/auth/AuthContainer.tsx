import React from "react";
import Link from "next/link";

interface AuthContainerProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  type: "login" | "register";
}

export default function AuthContainer({
  children,
  title,
  subtitle,
  type,
}: AuthContainerProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg
                className="w-6 h-6 text-white"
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
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              BrandName
            </span>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-8 pb-6">
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
              {title}
            </h1>
            <p className="text-gray-600 text-center text-sm">{subtitle}</p>
          </div>

          {/* Content */}
          <div className="px-8 pb-8">{children}</div>

          {/* Footer */}
          <div className="px-8 py-6 bg-gradient-to-r from-gray-50 to-white border-t border-gray-100">
            <div className="text-center text-sm text-gray-600">
              {type === "login" ? (
                <>
                  Belum punya akun?{" "}
                  <Link
                    href="/auth/register"
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  >
                    Daftar gratis
                  </Link>
                </>
              ) : (
                <>
                  Sudah punya akun?{" "}
                  <Link
                    href="/auth/login"
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  >
                    Masuk di sini
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Copyright & Links */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Your Brand. All rights reserved.
          </p>
          <div className="mt-2 space-x-4">
            <Link
              href="/privacy"
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/help"
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Help Center
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
