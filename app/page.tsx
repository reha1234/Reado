"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/contexts/ThemeContext";

export default function HomePage() {
  const { darkMode } = useTheme();
  const [user, setUser] = useState<any>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        // Debug info untuk user yang login
        const debugData = {
          user: {
            id: session.user.id,
            email: session.user.email,
            created_at: session.user.created_at,
            user_metadata: session.user.user_metadata,
            app_metadata: session.user.app_metadata
          },
          session: {
            expires_at: session.expires_at,
            access_token: session.access_token?.substring(0, 20) + '...'
          },
          timestamp: new Date().toISOString(),
          message: "User is logged in"
        };
        setDebugInfo(debugData);
      } else {
        setUser(null);
        // Debug info untuk user yang belum login
        const debugData = {
          user: null,
          session: null,
          timestamp: new Date().toISOString(),
          message: "No active session found"
        };
        setDebugInfo(debugData);
      }
    };

    checkAuth();
  }, []);

  return (
    <div className={`min-h-screen ${
      darkMode 
        ? 'bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900' 
        : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
    }`}>
      {/* Hero Section - Segar seperti daun baru */}
      <section className="relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${
          darkMode ? 'from-stone-700/20 via-transparent to-transparent' : 'from-emerald-100/50 via-transparent to-transparent'
        }`}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                darkMode ? 'bg-emerald-900/50 text-emerald-300' : 'bg-emerald-100 text-emerald-700'
              }`}>
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Bacaan Segar Setiap Hari
              </div>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-br from-emerald-700 via-teal-600 to-emerald-800 bg-clip-text text-transparent">
                  Tumbuh
                </span>
                <br />
                <span className={darkMode ? 'text-stone-200' : 'text-gray-800'}>Bersama</span>
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Setiap Halaman
                </span>
              </h1>
              <p className={`text-xl leading-relaxed max-w-lg ${
                darkMode ? 'text-stone-300' : 'text-gray-600'
              }`}>
                Seperti pohon yang terus tumbuh, setiap buku membawa Anda ke
                tingkat pemahaman yang lebih dalam. Mulai perjalanan membaca
                Anda hari ini.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/auth/register"
                  className="group relative inline-flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-lg px-8 py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl shadow-emerald-200 hover:shadow-2xl hover:-translate-y-1"
                >
                  <span>Mulai Membaca</span>
                  <svg
                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
                <Link
                  href="/auth/login"
                  className={`inline-flex items-center justify-center gap-3 font-bold text-lg px-8 py-4 rounded-2xl border-2 transition-all ${
                    darkMode 
                      ? 'bg-stone-800 text-stone-200 border-stone-600 hover:border-stone-500 hover:bg-stone-700' 
                      : 'bg-white text-emerald-700 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50'
                  }`}
                >
                  <span>Sudah Punya Akun</span>
                </Link>
              </div>
            </div>

            {/* Ilustrasi Buku dengan Tree Effect */}
            <div className="relative hidden lg:block">
              <div className="relative z-10">
                {/* Floating Books */}
                <div className="absolute top-0 right-0 w-48 h-64 bg-gradient-to-br from-emerald-200 to-emerald-300 rounded-2xl shadow-2xl transform rotate-6 hover:rotate-12 transition-transform"></div>
                <div className="absolute top-12 right-12 w-48 h-64 bg-gradient-to-br from-teal-200 to-teal-300 rounded-2xl shadow-2xl transform -rotate-3 hover:rotate-3 transition-transform"></div>
                <div className="absolute top-24 right-24 w-48 h-64 bg-gradient-to-br from-amber-200 to-amber-300 rounded-2xl shadow-2xl transform rotate-12 hover:rotate-18 transition-transform"></div>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-200 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-amber-200 rounded-full blur-3xl opacity-50"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats - Fresh Section */}
      <section className={`py-16 ${
        darkMode ? 'bg-stone-800/50' : 'bg-white/50'
      } backdrop-blur`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                number: "15,000+",
                label: "E-Book Segar",
                color: "text-emerald-600",
              },
              {
                number: "8,000+",
                label: "Pembaca Aktif",
                color: "text-teal-600",
              },
              {
                number: "750+",
                label: "Penulis Berpengalaman",
                color: "text-amber-600",
              },
              {
                number: "100+",
                label: "Kategori Lengkap",
                color: "text-orange-600",
              },
            ].map((stat, idx) => (
              <div
                key={idx}
                className={`text-center p-6 rounded-2xl border transition-all hover:-translate-y-2 ${
                  darkMode 
                    ? 'bg-gradient-to-br from-stone-800 to-stone-900 border-stone-700 hover:shadow-stone-900/50' 
                    : 'bg-gradient-to-br from-white to-gray-50 border-gray-100 hover:shadow-xl'
                }`}
              >
                <div
                  className={`text-4xl md:text-5xl font-bold ${stat.color} mb-2`}
                >
                  {stat.number}
                </div>
                <div className={`font-medium ${
                  darkMode ? 'text-stone-300' : 'text-gray-600'
                }`}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paket Berlangganan - Gradient from Fresh to Mature */}
      <section className={`py-20 ${
        darkMode 
          ? 'bg-gradient-to-b from-stone-800 to-stone-900' 
          : 'bg-gradient-to-b from-emerald-50 to-amber-50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-16 ${
            darkMode ? 'text-stone-100' : 'text-gray-900'
          }`}>
            <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${
              darkMode ? 'text-stone-100' : 'text-gray-900'
            }`}>
              Paket Membaca Tanpa Batas
            </h2>
            <p className={`text-xl max-w-2xl mx-auto ${
              darkMode ? 'text-stone-300' : 'text-gray-600'
            }`}>
              Pilih paket yang sesuai dengan selera bacaan Anda. Dari yang segar
              hingga yang klasik.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Fresh Package */}
            <div className={`group relative ${
              darkMode 
                ? 'bg-gradient-to-br from-stone-700 to-stone-800' 
                : 'bg-gradient-to-br from-emerald-500 to-teal-600'
            } rounded-3xl p-8 text-white overflow-hidden hover:scale-105 transition-transform shadow-2xl`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10">
                <div className="inline-block bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  FRESH READS
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Segar</h3>
                <p className={`text-emerald-100 mb-6`}>
                  Buku-buku baru dan trending
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 45K</span>
                  <p className={`font-bold ${
                    darkMode ? 'text-emerald-400' : 'text-emerald-600'
                  }`}>/30 hari</p>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 5,000+ buku baru",
                    "Update mingguan",
                    "Rekomendasi personal",
                    "Download offline",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-emerald-600 font-bold py-4 rounded-xl hover:bg-emerald-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>

            {/* Premium Package - Most Popular */}
            <div className={`group relative ${
              darkMode 
                ? 'bg-gradient-to-br from-stone-700 to-stone-800' 
                : 'bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600'
            } rounded-3xl p-8 text-white overflow-hidden scale-105 shadow-2xl border-4 ${
              darkMode ? 'border-stone-600' : 'border-amber-300'
            }`}>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-700 to-orange-700 px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                🌟 PALING POPULER
              </div>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10 mt-4">
                <div className="inline-block bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  PREMIUM ACCESS
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Premium</h3>
                <p className={`text-sm mb-2 ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>
                  Akses penuh semua koleksi
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 99K</span>
                  <span className="text-amber-100">/30 hari</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 15,000+ semua buku",
                    "Konten eksklusif",
                    "Audio book premium",
                    "Tanpa iklan",
                    "Download unlimited",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-amber-600 font-bold py-4 rounded-xl hover:bg-amber-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>

            {/* Classic Package */}
            <div className={`group relative ${
              darkMode 
                ? 'bg-gradient-to-br from-stone-700 to-stone-800' 
                : 'bg-gradient-to-br from-stone-600 to-stone-800'
            } rounded-3xl p-8 text-white overflow-hidden hover:scale-105 transition-transform shadow-2xl`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20"></div>
              <div className="relative z-10">
                <div className="inline-block bg-white/10 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                  CLASSIC COLLECTION
                </div>
                <h3 className="text-3xl font-bold mb-2">Paket Klasik</h3>
                <p className="text-stone-300 mb-6">
                  Karya abadi sepanjang masa
                </p>
                <div className="mb-6">
                  <span className="text-5xl font-bold">Rp 55K</span>
                  <span className="text-stone-300">/30 hari</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {[
                    "Akses 3,000+ buku klasik",
                    "Literatur timeless",
                    "Edisi khusus",
                    "Catatan sejarah",
                  ].map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full bg-white text-stone-700 font-bold py-4 rounded-xl hover:bg-stone-50 transition-all shadow-xl">
                  Pilih Paket
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Buku Populer - Horizontal Scroll */}
      <section className={`py-20 ${
        darkMode ? 'bg-gradient-to-b from-stone-800 to-stone-900' : 'bg-gradient-to-b from-amber-50 to-stone-100'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className={`text-4xl font-bold mb-2 ${
                darkMode ? 'text-stone-100' : 'text-gray-900'
              }`}>
                Buku Populer Minggu Ini
              </h2>
              <p className={darkMode ? 'text-stone-300' : 'text-gray-600'}>Bacaan favorit pembaca Reado</p>
            </div>
            <Link
              href="/books"
              className={`hidden md:flex items-center gap-2 font-semibold group ${
                darkMode 
                  ? 'text-emerald-400 hover:text-emerald-300' 
                  : 'text-emerald-600 hover:text-emerald-700'
              }`}
            >
              <span>Lihat Semua</span>
              <svg
                className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </Link>
          </div>

          <div className="overflow-x-auto pb-8 -mx-4 px-4 scrollbar-hide">
            <div className="flex gap-6 w-max">
              {[
                {
                  title: "Atomic Habits",
                  author: "James Clear",
                  price: 89000,
                  cover: "bg-gradient-to-br from-blue-400 to-blue-600",
                  badge: "NEW",
                },
                {
                  title: "Filosofi Teras",
                  author: "Henry Manampiring",
                  price: 79000,
                  cover: "bg-gradient-to-br from-emerald-400 to-teal-600",
                  badge: "TRENDING",
                },
                {
                  title: "Sapiens",
                  author: "Yuval Noah Harari",
                  price: 95000,
                  cover: "bg-gradient-to-br from-orange-400 to-red-500",
                  badge: "BEST SELLER",
                },
                {
                  title: "The Psychology of Money",
                  author: "Morgan Housel",
                  price: 85000,
                  cover: "bg-gradient-to-br from-purple-400 to-pink-600",
                },
                {
                  title: "Bicara Itu Ada Seninya",
                  author: "Oh Su Hyang",
                  price: 69000,
                  cover: "bg-gradient-to-br from-pink-400 to-rose-600",
                },
                {
                  title: "Sebuah Seni Untuk Bersikap Bodo Amat",
                  author: "Mark Manson",
                  price: 75000,
                  cover: "bg-gradient-to-br from-gray-600 to-stone-800",
                  badge: "CLASSIC",
                },
              ].map((book, idx) => (
                <div
                  key={idx}
                  className="group w-48 flex-shrink-0 cursor-pointer"
                >
                  <div className="relative mb-4 overflow-hidden rounded-2xl shadow-xl group-hover:shadow-2xl transition-all">
                    {book.badge && (
                      <div className="absolute top-3 left-3 z-10 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
                        {book.badge}
                      </div>
                    )}
                    <div
                      className={`aspect-[2/3] ${book.cover} group-hover:scale-110 transition-transform duration-500`}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                      <button className="bg-white text-gray-900 font-semibold px-6 py-2 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform">
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                  <h3 className={`font-bold mb-1 line-clamp-2 transition-colors ${
                    darkMode ? 'text-stone-100 group-hover:text-emerald-400' : 'text-gray-900 group-hover:text-emerald-600'
                  }`}>
                    {book.title}
                  </h3>
                  <p className={`text-sm mb-2 ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>{book.author}</p>
                  <p className={`font-bold ${
                    darkMode ? 'text-emerald-400' : 'text-emerald-600'
                  }`}>
                    Rp {book.price.toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Re-read Section - Nostalgia */}
      <section className={`py-20 relative overflow-hidden ${
        darkMode 
          ? 'bg-gradient-to-br from-stone-800 via-stone-700 to-stone-800' 
          : 'bg-gradient-to-br from-stone-100 via-amber-100 to-orange-100'
      }`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-amber-600 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-stone-600 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6 ${
                darkMode ? 'bg-amber-900/50 text-amber-300' : 'bg-amber-200 text-amber-800'
              }`}>
                <span>📖</span>
                Kenangan Membaca
              </div>
              <h2 className={`text-4xl md:text-5xl font-bold mb-6 leading-tight ${
                darkMode ? 'text-stone-100' : 'text-gray-900'
              }`}>
                Ulangi Momen
                <br />
                <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Membaca Terbaik
                </span>
              </h2>
              <p className={`text-xl leading-relaxed mb-8 ${
                darkMode ? 'text-stone-300' : 'text-gray-700'
              }`}>
                Seperti mengunjungi pohon tua yang pernah Anda panjat dulu,
                kembalilah ke buku-buku favorit dan temukan makna baru. Setiap
                pembacaan ulang membawa perspektif yang berbeda.
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: "🔄",
                    text: "Tandai buku favorit untuk dibaca ulang",
                  },
                  { icon: "💭", text: "Catat perubahan pemikiran Anda" },
                  { icon: "🌱", text: "Tumbuh bersama setiap pembacaan" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-4 p-4 rounded-xl backdrop-blur ${
                      darkMode ? 'bg-stone-800/60' : 'bg-white/60'
                    }`}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <p className={`font-medium ${
                      darkMode ? 'text-stone-300' : 'text-gray-700'
                    }`}>{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className={`rounded-3xl p-8 shadow-2xl ${
                darkMode 
                  ? 'bg-gradient-to-br from-amber-900/50 to-orange-900/50' 
                  : 'bg-gradient-to-br from-amber-200 to-orange-200'
              }`}>
                <div className={`rounded-2xl p-6 mb-4 ${
                  darkMode ? 'bg-stone-800' : 'bg-white'
                }`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-stone-400 to-stone-600 rounded-xl"></div>
                    <div>
                      <h4 className={`font-bold ${
                        darkMode ? 'text-stone-100' : 'text-gray-900'
                      }`}>
                        Laskar Pelangi
                      </h4>
                      <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>Andrea Hirata</p>
                    </div>
                  </div>
                  <p className={`text-sm italic mb-3 ${
                    darkMode ? 'text-stone-300' : 'text-gray-700'
                  }`}>
                    "Membacanya lagi setelah 5 tahun, saya menemukan makna yang
                    berbeda..."
                  </p>
                  <div className="flex gap-2">
                    <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full">
                      Dibaca 3x
                    </span>
                    <span className="bg-emerald-100 text-emerald-700 text-xs px-3 py-1 rounded-full">
                      Favorit
                    </span>
                  </div>
                </div>
                <div className={`rounded-2xl p-6 ${
                  darkMode ? 'bg-stone-800' : 'bg-white'
                }`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl"></div>
                    <div>
                      <h4 className={`font-bold ${
                        darkMode ? 'text-stone-100' : 'text-gray-900'
                      }`}>
                        Negeri 5 Menara
                      </h4>
                      <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>A. Fuadi</p>
                    </div>
                  </div>
                  <p className={`text-sm italic mb-3 ${
                    darkMode ? 'text-stone-300' : 'text-gray-700'
                  }`}>
                    "Setiap kali membaca, saya teringat masa-masa perjuangan
                    dulu..."
                  </p>
                  <div className="flex gap-2">
                    <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full">
                      Dibaca 5x
                    </span>
                    <span className="bg-purple-100 text-purple-700 text-xs px-3 py-1 rounded-full">
                      Inspirasi
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-br from-stone-700 via-stone-800 to-stone-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-emerald-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-amber-500 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Siap Tumbuh Bersama{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-amber-400 bg-clip-text text-transparent">
              Reado
            </span>
            ?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Bergabunglah dengan ribuan pembaca yang telah menemukan keajaiban
            dalam setiap halaman
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link
              href="/auth/register"
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold px-8 py-4 rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all shadow-xl"
            >
              Mulai Perjalanan Membaca
            </Link>
            <Link
              href="/books"
              className="bg-white/10 backdrop-blur text-white font-bold px-8 py-4 rounded-xl border-2 border-white/20 hover:bg-white/20 transition-all"
            >
              Jelajahi Koleksi
            </Link>
          </div>
          
          {/* Debug Section */}
          <div className="mt-8 p-4 bg-stone-800/50 rounded-xl border border-stone-600">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-emerald-400">🔍 Debug Auth Status</h3>
              <button
                onClick={() => setDebugMode(!debugMode)}
                className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                {debugMode ? 'Sembunyikan Debug' : 'Tampilkan Debug'}
              </button>
            </div>
            
            {debugMode && (
              <div className="text-left space-y-4">
                <div className="p-3 bg-stone-900 rounded-lg border border-stone-700">
                  <p className="text-sm font-semibold text-emerald-400 mb-2">Status Login:</p>
                  <div className="space-y-1 text-xs">
                    <p><strong>User:</strong> {user ? '✅ Logged In' : '❌ Not Logged In'}</p>
                    <p><strong>Email:</strong> {user?.email || 'Tidak ada'}</p>
                    <p><strong>Role:</strong> {user?.user_metadata?.role || 'N/A'}</p>
                    <p><strong>Session:</strong> {debugInfo?.session ? '✅ Active' : '❌ None'}</p>
                    <p><strong>Expires:</strong> {debugInfo?.session?.expires_at ? new Date(debugInfo.session.expires_at * 1000).toLocaleString() : 'N/A'}</p>
                    <p><strong>Timestamp:</strong> {debugInfo?.timestamp}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(debugInfo, null, 2));
                      alert('Debug info copied to clipboard!');
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-2 rounded-lg transition-colors"
                  >
                    📋 Copy Debug Info
                  </button>
                  <button
                    onClick={async () => {
                      await supabase.auth.signOut();
                      localStorage.clear();
                      sessionStorage.clear();
                      // Clear all Supabase cookies manually
                      document.cookie.split(';').forEach(cookie => {
                        const eqPos = cookie.indexOf('=');
                        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
                        if (name.includes('sb-') || name.includes('supabase')) {
                          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
                          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
                        }
                      });
                      window.location.reload();
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-2 rounded-lg transition-colors"
                  >
                    🗑️ Force Clear All
                  </button>
                </div>
                
                <div className="text-xs text-gray-400">
                  <p>💡 <strong>Info:</strong> Jika Anda tidak bisa mengakses halaman login/register, berarti middleware mendeteksi session aktif dan me-redirect ke dashboard.</p>
                  <p>🔧 <strong>Solusi:</strong> Gunakan tombol "Clear Session" di atas untuk menghapus semua session.</p>
                  <p>⚠️ <strong>Cache Issue:</strong> Jika masih di-redirect ke /api/auth/callback, clear browser cache dengan Ctrl+Shift+R atau hard refresh.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
