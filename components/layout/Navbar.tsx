"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth, useIsAdmin, useIsCustomer } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import type { User } from "@supabase/supabase-js";

interface NavbarProps {
  showSearch?: boolean;
  showHero?: boolean;
  minimal?: boolean;
  initialUser?: User | null;
}

export default function Navbar({ showSearch = false, showHero = true, minimal = false, initialUser }: NavbarProps) {
  const { darkMode, toggleDarkMode } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [authMenuOpen, setAuthMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Initialize mounted state
  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth context dengan safety check - use isLoading to prevent hydration mismatch
  let authContext: ReturnType<typeof useAuth> | null = null;
  let isAdmin = false;
  let isCustomer = false;
  let isLoading = true;
  let signOut = async () => {};

  try {
    authContext = useAuth();
    isLoading = authContext.isLoading;
    signOut = authContext.signOut;
    
    // Gunakan helper functions
    isAdmin = useIsAdmin();
    isCustomer = useIsCustomer();
  } catch (error) {
    // Jika AuthContext belum tersedia, gunakan initialUser dari server
    console.warn("AuthContext not available yet, using initialUser");
    isLoading = false;
  }

  // Use initialUser for initial render to prevent hydration mismatch
  // Once mounted and AuthContext is loaded, use AuthContext user
  // This ensures server and client render the same initial state
  const effectiveUser = mounted && authContext && !isLoading 
    ? (authContext.user ?? initialUser) 
    : initialUser;
  const isAuthenticated = !!effectiveUser;
  
  // Debug logging for auth state
  useEffect(() => {
    if (mounted) {
      console.log("🧭 Navbar: Auth state check:", {
        hasUser: !!effectiveUser,
        userEmail: effectiveUser?.email,
        hasInitialUser: !!initialUser,
        isLoading,
        mounted,
        isAuthenticated,
      });
    }
  }, [effectiveUser, initialUser, isLoading, mounted, isAuthenticated]);

  // Load cart count from localStorage
  useEffect(() => {
    if (!mounted) return;

    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartCount(cart.length || 0);
      } catch (error) {
        console.error("Error parsing cart data:", error);
        setCartCount(0);
      }
    };

    const updateWishlistCount = () => {
      try {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        setWishlistCount(wishlist.length || 0);
      } catch (error) {
        console.error("Error parsing wishlist data:", error);
        setWishlistCount(0);
      }
    };

    updateCartCount();
    updateWishlistCount();
    
    // Listen for cart updates
    const handleStorageChange = () => {
      updateCartCount();
      updateWishlistCount();
    };

    window.addEventListener('cartUpdated', updateCartCount);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('wishlistUpdated', updateWishlistCount);
    
    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('wishlistUpdated', updateWishlistCount);
    };
  }, [mounted]);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close auth menu when clicking outside
  useEffect(() => {
    if (!mounted) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (authMenuOpen && !target.closest('.auth-menu-container')) {
        setAuthMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [authMenuOpen, mounted]);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
      setSearchQuery("");
      setMobileMenuOpen(false);
    }
  };

  // Navigation items - simplified to icons only
  const navItems = [
    { 
      href: "/books", 
      label: "Buku",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor"  xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    { 
      href: "/dashboard", 
      label: "Dashboard",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      show: isAuthenticated
    },
    { 
      href: "/cart", 
      label: "Keranjang",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
  ];

  const authItems = isAuthenticated ? [
    { 
      href: "/dashboard", 
      label: "Dashboard", 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    { 
      href: "#", 
      label: "Keluar", 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      ),
      onClick: async () => {
        await signOut();
      }
    },
  ] : [
    { 
      href: "/auth/login", 
      label: "Masuk", 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
        </svg>
      )
    },
    { 
      href: "/auth/register", 
      label: "Daftar",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      )
    },
  ];

  // Show loading state ONLY during SSR (before mounted)
  // Once mounted, show actual UI even if loading (to prevent flicker)
  // The isAuthenticated check will handle showing correct UI
  if (!mounted) {
    // Loading state untuk SSR - use same structure as final render to prevent layout shift
    return (
      <nav className={`sticky top-0 z-50 ${
        darkMode 
          ? "bg-stone-900 backdrop-blur-xl border-stone-700" 
          : "bg-emerald-50 backdrop-blur-xl border-green-200 shadow-lg"
      } border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="h-12 w-32 bg-green-200 dark:bg-stone-700 rounded animate-pulse"></div>
            <div className="h-10 w-24 bg-emerald-200 dark:bg-stone-700 rounded animate-pulse"></div>
          </div>
        </div>
      </nav>
    );
  }

  if (minimal) {
    return (
      <nav className={`sticky top-0 z-50 ${
        darkMode 
          ? "bg-stone-900 backdrop-blur-xl border-stone-700" 
          : "bg-emerald-50 backdrop-blur-xl border-green-200"
      } border-b shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-3 group">
              <div className={`w-10 h-10 rounded-xl rotate-45 flex items-center justify-center shadow-lg group-hover:rotate-[50deg] transition-transform ${
                darkMode 
                  ? "bg-gradient-to-br from-green-600 via-emerald-700 to-amber-800" 
                  : "bg-gradient-to-br from-green-500 via-emerald-600 to-amber-700"
              }`}>
                <svg className="w-6 h-6 text-white -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className={`text-xl font-bold bg-clip-text text-transparent ${
                darkMode 
                  ? "bg-gradient-to-r from-green-400 via-emerald-300 to-amber-300" 
                  : "bg-gradient-to-r from-green-600 via-emerald-700 to-amber-800"
              }`}>Reado</span>
            </Link>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className={`sticky top-0 z-50 ${
      darkMode 
        ? "bg-stone-900 backdrop-blur-xl border-stone-700" 
        : "bg-emerald-50 backdrop-blur-xl border-green-200 shadow-lg"
    } border-b`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className={`w-12 h-12 rounded-2xl rotate-45 flex items-center justify-center shadow-lg group-hover:rotate-[50deg] transition-transform ${
              darkMode 
                ? "bg-gradient-to-br from-green-600 via-emerald-700 to-amber-800" 
                : "bg-gradient-to-br from-green-500 via-emerald-600 to-amber-700"
            }`}>
              <svg className="w-7 h-7 text-white -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <span className={`text-2xl font-bold bg-clip-text text-transparent ${
                darkMode 
                  ? "bg-gradient-to-r from-green-400 via-emerald-300 to-amber-300" 
                  : "bg-gradient-to-r from-green-600 via-emerald-700 to-amber-800"
              }`}>Reado</span>
              <span className={`text-xs font-medium block ${
                darkMode 
                  ? "text-green-300/70" 
                  : "text-green-700/70"
              }`}>Tumbuh Bersama Bacaan</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Main Navigation */}
            {navItems.map((item) => (
              (!('show' in item) || item.show) && (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center justify-center p-2 font-medium transition-colors rounded-xl ${
                    pathname === item.href
                      ? darkMode
                        ? "text-green-400 bg-green-900/30 border border-green-700/50"
                        : "text-green-800 bg-green-200/80 border border-green-400 shadow-sm"
                      : darkMode 
                        ? "text-stone-300 hover:text-green-300 hover:bg-stone-800/50" 
                        : "text-gray-800 hover:text-green-800 hover:bg-green-200/60"
                  }`}
                  title={item.label}
                >
                  <span>{item.icon}</span>
                  {item.href === "/cart" && cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-bounce">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </Link>
              )
            ))}

            {/* Action Icons */}
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-green-300/50 dark:border-stone-600">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                title="Wishlist"
                className={`relative p-2 rounded-xl transition-all ${
                  darkMode 
                    ? "hover:bg-pink-900/30 text-pink-400 hover:text-pink-300" 
                    : "hover:bg-pink-50 text-pink-600 hover:text-pink-700"
                }`}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Theme Toggle */}
              <button
                onClick={toggleDarkMode}
                title={darkMode ? "Mode Terang" : "Mode Gelap"}
                className={`p-2 rounded-xl transition-all ${
                  darkMode
                    ? "bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
                    : "bg-gradient-to-br from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 text-amber-300 shadow-lg"
                }`}
              >
                {darkMode ? (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M17.293 13.293A8 8 0 016.707 6.707a8.001 8.001 0 1010.586 6.586z" />
                  </svg>
                )}
              </button>

              {/* Auth Section */}
              <div className="relative auth-menu-container">
                {isAuthenticated ? (
                  <div className="flex items-center gap-3">
                    {/* User Profile Section */}
                    <div className="relative flex items-center gap-3 px-3 py-2 rounded-xl bg-green-100/50 dark:bg-stone-800/50 border-2 border-green-400 dark:border-emerald-500 shadow-md">
                      {/* Online Status Indicator */}
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-stone-900 animate-pulse z-10" title="Online"></div>
                      {/* User Avatar */}
                      <Link 
                        href="/profile"
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                      >
                        {/* Avatar Container - Fixed size to prevent resizing */}
                        <div className="relative w-10 h-10 flex-shrink-0" style={{ width: '40px', height: '40px', minWidth: '40px', minHeight: '40px', maxWidth: '40px', maxHeight: '40px' }}>
                          {(effectiveUser?.user_metadata?.avatar_url || effectiveUser?.user_metadata?.picture) ? (
                            <img
                              src={effectiveUser.user_metadata.avatar_url || effectiveUser.user_metadata.picture}
                              alt="Profile"
                              className="w-full h-full rounded-full border-2 border-green-400 dark:border-emerald-500 shadow-md object-cover icon-fixed"
                              style={{ 
                                width: '100%', 
                                height: '100%', 
                                minWidth: '100%', 
                                minHeight: '100%', 
                                maxWidth: '100%', 
                                maxHeight: '100%',
                                transform: 'scale(1)',
                                objectFit: 'cover'
                              }}
                              onError={(e) => {
                                // Fallback to initials if image fails to load
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                  const fallback = parent.querySelector('.avatar-fallback') as HTMLElement;
                                  if (fallback) fallback.style.display = 'flex';
                                }
                              }}
                            />
                          ) : null}
                          <div 
                            className={`absolute inset-0 w-full h-full rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-md icon-fixed ${(effectiveUser?.user_metadata?.avatar_url || effectiveUser?.user_metadata?.picture) ? 'hidden avatar-fallback' : ''}`}
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              minWidth: '100%', 
                              minHeight: '100%', 
                              maxWidth: '100%', 
                              maxHeight: '100%',
                              transform: 'scale(1)'
                            }}
                          >
                            {effectiveUser?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || effectiveUser?.email?.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="hidden md:block">
                          <p className={`text-sm font-semibold ${
                            darkMode ? 'text-white' : 'text-gray-800'
                          } max-w-[120px] truncate`}>
                            {effectiveUser?.user_metadata?.full_name || effectiveUser?.email?.split("@")[0]}
                          </p>
                          <p className={`text-xs ${
                            darkMode ? 'text-gray-400' : 'text-gray-600'
                          } truncate`}>
                            Lihat Profil
                          </p>
                        </div>
                      </Link>
                      
                      {/* Menu Toggle Button */}
                      <button
                        onClick={() => setAuthMenuOpen(!authMenuOpen)}
                        className="p-1 rounded-lg hover:bg-green-200 dark:hover:bg-stone-700 transition-colors focus:outline-none"
                        title="Menu"
                      >
                        <svg 
                          className={`w-5 h-5 transition-transform ${
                            darkMode ? 'text-stone-300' : 'text-gray-700'
                          } ${authMenuOpen ? 'rotate-180' : ''}`} 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAuthMenuOpen(!authMenuOpen)}
                    title="Akun Saya"
                    className={`p-2 rounded-xl transition-all flex items-center gap-2 ${
                      darkMode 
                        ? "text-stone-300 hover:bg-stone-800 hover:text-green-300" 
                        : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </button>
                )}

                {/* Dropdown Menu */}
                {authMenuOpen && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg border ${
                    darkMode 
                      ? "bg-stone-800 border-stone-700" 
                      : "bg-emerald-50 border-green-300/60"
                  } overflow-hidden z-50`}>
                    <div className="py-1">
                      {isAuthenticated ? (
                        <>
                          {/* User Info */}
                          <div className={`px-4 py-3 border-b ${
                            darkMode 
                              ? "border-stone-700" 
                              : "border-green-200"
                          }`}>
                            <p className={`text-sm font-medium truncate ${
                              darkMode 
                                ? "text-white" 
                                : "text-gray-900"
                            }`}>
                              {effectiveUser?.user_metadata?.full_name || effectiveUser?.email?.split("@")[0]}
                            </p>
                            <p className={`text-xs truncate ${
                              darkMode 
                                ? "text-gray-400" 
                                : "text-gray-600"
                            }`}>
                              {effectiveUser?.email}
                            </p>
                          </div>

                          {/* Profile Links */}
                          <Link
                            href="/profile"
                            onClick={() => setAuthMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                              darkMode 
                                ? "text-stone-300 hover:bg-stone-700 hover:text-green-300" 
                                : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                            }`}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Profile
                          </Link>

                          <Link
                            href="/dashboard"
                            onClick={() => setAuthMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                              darkMode 
                                ? "text-stone-300 hover:bg-stone-700 hover:text-green-300" 
                                : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                            }`}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Dashboard
                          </Link>

                          {isAdmin && (
                            <Link
                              href="/admin"
                              onClick={() => setAuthMenuOpen(false)}
                              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                                darkMode 
                                  ? "text-stone-300 hover:bg-stone-700 hover:text-green-300" 
                                  : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                              }`}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              Admin
                            </Link>
                          )}

                          {/* Divider */}
                          <div className="border-t border-gray-200 dark:border-stone-700 my-1"></div>

                          {/* Logout */}
                          <button
                            onClick={() => {
                              setAuthMenuOpen(false);
                              signOut();
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20`}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Keluar
                          </button>
                        </>
                      ) : (
                        /* Auth Items for non-authenticated users */
                        authItems.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setAuthMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-2.5 font-medium transition-colors ${
                              item.href === "/auth/register"
                                ? "bg-gradient-to-r from-green-600 via-emerald-600 to-amber-700 text-white hover:from-green-700 hover:via-emerald-700 hover:to-amber-800 shadow-lg"
                                : darkMode 
                                  ? "text-stone-300 hover:bg-stone-700 hover:text-green-300" 
                                  : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                            }`}
                          >
                            {item.icon}
                            <span>{item.label}</span>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-xl transition-all ${
              darkMode 
                ? "bg-stone-800 text-stone-300 hover:bg-stone-700" 
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Search Bar (if showSearch) */}
        {showSearch && (
          <div className={`py-4 border-t ${
            darkMode 
              ? "border-stone-700" 
              : "border-green-200"
          }`}>
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari buku favorit Anda..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-2xl border-2 focus:ring-4 focus:ring-green-100 dark:focus:ring-emerald-900/30 focus:border-green-500 transition-all ${
                    darkMode 
                      ? "bg-stone-800 border-stone-700 text-white placeholder-stone-400" 
                      : "bg-white border-green-300 text-gray-900 placeholder-gray-600 shadow-sm"
                  }`}
                />
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className={`w-5 h-5 ${darkMode ? "text-stone-400" : "text-gray-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </form>
          </div>
        )}

       {/* Mobile Menu */}
{mobileMenuOpen && (
  <div className={`lg:hidden border-t ${
    darkMode 
      ? "bg-stone-900 border-stone-700" 
      : "bg-emerald-50 border-green-200"
  }`}>
    <div className="py-4 space-y-1">
      {/* Navigation Items */}
      {navItems.map((item) => (
        (!('show' in item) || item.show) && (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center justify-between px-4 py-3 font-medium transition-colors ${
              pathname === item.href
                ? darkMode
                  ? "text-green-400 bg-green-900/30 border-l-2 border-green-600"
                  : "text-green-700 bg-green-50 border-l-2 border-green-500"
                : darkMode 
                  ? "text-stone-300 hover:bg-stone-800 hover:text-green-300" 
                  : "text-gray-700 hover:bg-green-50/50 hover:text-green-700"
            }`}
          >
            <div className="flex items-center gap-3">
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
            {item.href === "/cart" && cartCount > 0 && (
              <span className="bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-bounce">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        )
      ))}

      {/* Wishlist */}
      <Link
        href="/wishlist"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center justify-between px-4 py-3 font-medium transition-colors ${
          darkMode 
            ? "text-stone-300 hover:bg-stone-800 hover:text-pink-400" 
            : "text-gray-700 hover:bg-pink-50 hover:text-pink-600"
        }`}
      >
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <span>Wishlist</span>
        </div>
        {wishlistCount > 0 && (
          <span className="bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
            {wishlistCount > 99 ? '99+' : wishlistCount}
          </span>
        )}
      </Link>

      {/* Dark Mode Toggle Mobile */}
      <button
        onClick={toggleDarkMode}
        className={`w-full flex items-center justify-between px-4 py-3 font-medium transition-all ${
          darkMode 
            ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-lg" 
            : "bg-gradient-to-r from-stone-700 to-stone-800 text-amber-300 hover:from-stone-800 hover:to-stone-900 shadow-lg"
        }`}
      >
        <div className="flex items-center gap-3">
          {darkMode ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.293 13.293A8 8 0 016.707 6.707a8.001 8.001 0 1010.586 6.586z" />
            </svg>
          )}
          <span>{darkMode ? "Mode Terang" : "Mode Gelap"}</span>
        </div>
        <span className="text-xs bg-black/20 dark:bg-white/20 px-2 py-1 rounded">
          {darkMode ? "☀️" : "🌙"}
        </span>
      </button>

      {/* Auth Items */}
      <div className="border-t border-gray-200 dark:border-stone-700 pt-3 mt-3">
        {isAuthenticated ? (
          <>
            {/* User Profile Section Mobile */}
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 mb-2 rounded-xl transition-colors relative ${
                darkMode 
                  ? "bg-stone-800 hover:bg-stone-700 border-2 border-emerald-500" 
                  : "bg-green-100 hover:bg-green-200 border-2 border-green-400"
              }`}
            >
              {/* Online Status Indicator */}
              <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-stone-900 animate-pulse z-10" title="Online"></div>
              {/* Mobile Avatar Container - Fixed size to prevent resizing */}
              <div className="relative w-12 h-12 flex-shrink-0" style={{ width: '48px', height: '48px', minWidth: '48px', minHeight: '48px', maxWidth: '48px', maxHeight: '48px' }}>
                {(effectiveUser?.user_metadata?.avatar_url || effectiveUser?.user_metadata?.picture) ? (
                  <img
                    src={effectiveUser.user_metadata.avatar_url || effectiveUser.user_metadata.picture}
                    alt="Profile"
                    className="w-full h-full rounded-full border-2 border-green-400 dark:border-emerald-500 shadow-md object-cover icon-fixed"
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      minWidth: '100%', 
                      minHeight: '100%', 
                      maxWidth: '100%', 
                      maxHeight: '100%',
                      transform: 'scale(1)',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        const fallback = parent.querySelector('.avatar-fallback-mobile') as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }
                    }}
                  />
                ) : null}
                <div 
                  className={`absolute inset-0 w-full h-full rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-md icon-fixed ${(effectiveUser?.user_metadata?.avatar_url || effectiveUser?.user_metadata?.picture) ? 'hidden avatar-fallback-mobile' : ''}`}
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    minWidth: '100%', 
                    minHeight: '100%', 
                    maxWidth: '100%', 
                    maxHeight: '100%',
                    transform: 'scale(1)'
                  }}
                >
                  {effectiveUser?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || effectiveUser?.email?.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="flex-1">
                <p className={`text-sm font-semibold ${
                  darkMode 
                    ? "text-white" 
                    : "text-gray-900"
                }`}>
                  {effectiveUser?.user_metadata?.full_name || effectiveUser?.email?.split("@")[0]}
                </p>
                <p className={`text-xs ${
                  darkMode 
                    ? "text-gray-400" 
                    : "text-gray-600"
                }`}>
                  {effectiveUser?.email}
                </p>
                <p className={`text-xs mt-1 ${
                  darkMode 
                    ? "text-emerald-400" 
                    : "text-green-700"
                } font-medium`}>
                  Lihat Profil →
                </p>
              </div>
            </Link>
            
            <div className={`px-4 py-2 border-b mb-2 ${
              darkMode 
                ? "border-stone-700" 
                : "border-green-200"
            }`}></div>
            
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                signOut();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-left"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Keluar
            </button>
          </>
        ) : (
          authItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 font-medium transition-colors ${
                item.href === "/auth/register"
                  ? "bg-gradient-to-r from-green-600 via-emerald-600 to-amber-700 text-white shadow-lg"
                  : darkMode 
                    ? "text-stone-300 hover:bg-stone-800 hover:text-green-300" 
                    : "text-gray-700 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  </div>
        )}
      </div>
    </nav>
  );
}