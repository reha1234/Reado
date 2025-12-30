import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";

export default async function Header() {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookies().get(name)?.value;
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-emerald-100/50 shadow-sm dark:bg-gray-900/70 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl rotate-45 flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-emerald-900">
                <svg
                  className="w-7 h-7 text-white -rotate-45"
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
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-pulse"></div>
            </div>
            <div>
              <Link href="/">
                <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-400">
                  Reado
                </span>
              </Link>
              <p className="text-xs text-emerald-600/70 font-medium dark:text-emerald-400/70">
                Tumbuh Bersama Bacaan
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-emerald-700 hover:text-emerald-900 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-emerald-300 dark:hover:text-emerald-100"
            >
              Beranda
            </Link>
            <Link
              href="/products"
              className="text-gray-700 hover:text-emerald-700 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300 dark:hover:text-emerald-300"
            >
              Produk
            </Link>
            <Link
              href="/search"
              className="text-gray-700 hover:text-emerald-700 font-medium px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300 dark:hover:text-emerald-300"
            >
              Pencarian
            </Link>

            {/* Cart Icon */}
            <Link
              href="/cart"
              className="relative text-gray-700 hover:text-emerald-700 p-2 rounded-lg hover:bg-emerald-50 transition-all dark:text-gray-300 dark:hover:text-emerald-300"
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
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </Link>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Auth Buttons */}
            {session?.user ? (
              <Link
                href="/dashboard"
                className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-emerald-700 hover:text-emerald-900 font-semibold px-5 py-2.5 rounded-xl hover:bg-emerald-50 transition-all dark:text-emerald-300"
                >
                  Masuk
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <MobileMenu session={session} />
          </div>
        </div>
      </div>
    </nav>
  );
}
