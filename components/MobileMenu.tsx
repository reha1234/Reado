"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

interface MobileMenuProps {
  session: any;
}

export default function MobileMenu({ session }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-700 dark:text-gray-300"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
          />
        </svg>
      </button>

      {/* Mobile Menu Content */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-20 bg-white/95 backdrop-blur-xl border-b border-emerald-100/50 shadow-lg dark:bg-gray-900/95 dark:border-gray-800">
          <div className="px-4 py-6 space-y-4">
            <Link
              href="/"
              className="block text-emerald-700 hover:text-emerald-900 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-emerald-300"
              onClick={() => setIsOpen(false)}
            >
              Beranda
            </Link>
            <Link
              href="/products"
              className="block text-gray-700 hover:text-emerald-700 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300"
              onClick={() => setIsOpen(false)}
            >
              Produk
            </Link>
            <Link
              href="/search"
              className="block text-gray-700 hover:text-emerald-700 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300"
              onClick={() => setIsOpen(false)}
            >
              Pencarian
            </Link>
            <Link
              href="/cart"
              className="block text-gray-700 hover:text-emerald-700 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300"
              onClick={() => setIsOpen(false)}
            >
              Keranjang
            </Link>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-700 dark:text-gray-300">Tema:</span>
                <ThemeToggle />
              </div>

              {session?.user ? (
                <Link
                  href="/dashboard"
                  className="block bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all text-center"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
              ) : (
                <div className="space-y-3">
                  <Link
                    href="/auth/login"
                    className="block text-emerald-700 hover:text-emerald-900 font-semibold px-5 py-3 rounded-xl hover:bg-emerald-50 transition-all text-center dark:text-emerald-300"
                    onClick={() => setIsOpen(false)}
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all text-center"
                    onClick={() => setIsOpen(false)}
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
