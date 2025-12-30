import React from "react";
import Link from "next/link";

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  footerText?: string;
  footerLink?: {
    text: string;
    href: string;
  };
}

export default function AuthCard({
  children,
  title,
  subtitle,
  footerText,
  footerLink,
}: AuthCardProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-white"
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
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{title}</h1>
            {subtitle && <p className="text-gray-600 text-sm">{subtitle}</p>}
          </div>

          {/* Content */}
          {children}

          {/* Footer */}
          {(footerText || footerLink) && (
            <div className="mt-6 text-center text-sm text-gray-600">
              {footerText}{" "}
              {footerLink && (
                <Link
                  href={footerLink.href}
                  className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
                >
                  {footerLink.text}
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Copyright */}
        <div className="text-center mt-6 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} Your App Name. All rights reserved.
          </p>
          <p className="mt-1">
            <Link
              href="/privacy"
              className="hover:text-gray-700 hover:underline"
            >
              Privacy Policy
            </Link>
            {" · "}
            <Link href="/terms" className="hover:text-gray-700 hover:underline">
              Terms of Service
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
