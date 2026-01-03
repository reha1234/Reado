"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { useTheme } from "@/contexts/ThemeContext";

interface Purchase {
  id: string;
  ebook_id: string;
  price: number;
  created_at: string;
  payment_status: string;
  ebook: {
    title: string;
    author: string;
    cover_url: string;
  };
}

export default function DashboardPage() {
  const { darkMode } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [activeTab, setActiveTab] = useState<'library' | 'transactions' | 'reread'>('library');
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        setPurchases([]);
      }
      
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        darkMode 
          ? 'bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900' 
          : 'bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100'
      }`}>
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className={`font-medium ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>Memuat perpustakaan Anda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      darkMode 
        ? 'bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900' 
        : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
    }`}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner - Fresh to Mature Gradient */}
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse"></span>
                Selamat datang kembali
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-3">
                Halo, {user?.user_metadata?.full_name || "Pembaca"}! 🌱
              </h1>
              <p className="text-emerald-50 text-lg">
                Mari lanjutkan perjalanan membaca dan tumbuh bersama setiap halaman
              </p>
            </div>
            <Link
              href="/books"
              className="flex-shrink-0 inline-flex items-center gap-3 bg-white text-emerald-700 font-bold px-8 py-4 rounded-2xl hover:bg-emerald-50 transition-all shadow-xl hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Jelajahi Toko</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          {[
            { icon: "📚", label: "E-Book Dimiliki", value: purchases.length, color: "from-emerald-500 to-teal-600", bgColor: darkMode ? "bg-stone-800" : "bg-emerald-50" },
            { icon: "🛒", label: "Total Pembelian", value: purchases.length, color: "from-teal-500 to-cyan-600", bgColor: darkMode ? "bg-stone-800" : "bg-teal-50" },
            { icon: "💰", label: "Total Pengeluaran", value: "Rp 0", color: "from-amber-500 to-orange-600", bgColor: darkMode ? "bg-stone-800" : "bg-amber-50" },
            { icon: "🔄", label: "Dibaca Ulang", value: "0", color: "from-stone-500 to-stone-700", bgColor: darkMode ? "bg-stone-800" : "bg-stone-50" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className={`${stat.bgColor} rounded-2xl p-6 border-2 ${darkMode ? 'border-stone-700' : 'border-white'} hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer`}
            >
              <div className="text-4xl mb-3">{stat.icon}</div>
              <div className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1`}>
                {stat.value}
              </div>
              <div className={`text-sm font-medium ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className={`${darkMode ? 'bg-stone-800/90 border-stone-700' : 'bg-white/80 border-white/50'} backdrop-blur-xl rounded-3xl shadow-xl border p-6 md:p-8`}>
          <div className={`border-b-2 ${darkMode ? 'border-stone-600' : 'border-gray-200'} mb-8`}>
            <div className="flex gap-2 md:gap-6 overflow-x-auto scrollbar-hide -mx-2 px-2">
              <button
                onClick={() => setActiveTab('library')}
                className={`flex-shrink-0 pb-4 px-4 font-bold transition-all relative whitespace-nowrap ${
                  activeTab === 'library'
                    ? 'text-emerald-600'
                    : darkMode ? 'text-stone-400 hover:text-stone-200' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  📚 Perpustakaan Saya
                </span>
                {activeTab === 'library' && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`flex-shrink-0 pb-4 px-4 font-bold transition-all relative whitespace-nowrap ${
                  activeTab === 'transactions'
                    ? 'text-amber-600'
                    : darkMode ? 'text-stone-400 hover:text-stone-200' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  🧾 Riwayat Transaksi
                </span>
                {activeTab === 'transactions' && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 to-orange-600 rounded-full"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('reread')}
                className={`flex-shrink-0 pb-4 px-4 font-bold transition-all relative whitespace-nowrap ${
                  activeTab === 'reread'
                    ? 'text-stone-600'
                    : darkMode ? 'text-stone-400 hover:text-stone-200' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  🔄 Baca Ulang
                </span>
                {activeTab === 'reread' && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-stone-600 to-stone-800 rounded-full"></div>
                )}
              </button>
            </div>
          </div>

          {/* Library Tab */}
          {activeTab === 'library' && (
            <div>
              {purchases.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-32 h-32 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <span className="text-6xl">📚</span>
                  </div>
                  <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Perpustakaan Anda Masih Kosong
                  </h3>
                  <p className={`mb-8 max-w-md mx-auto ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>
                    Mulai tumbuhkan koleksi bacaan Anda. Setiap buku adalah langkah baru dalam perjalanan pengetahuan!
                  </p>
                  <Link
                    href="/books"
                    className="inline-flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-8 py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>Mulai Belanja</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {purchases.map((purchase) => (
                    <div key={purchase.id} className="group cursor-pointer">
                      <div className="aspect-[2/3] bg-gradient-to-br from-emerald-200 to-teal-300 rounded-2xl mb-4 overflow-hidden shadow-lg hover:shadow-2xl transition-all">
                        <div className="w-full h-full group-hover:scale-110 transition-transform duration-500"></div>
                      </div>
                      <h4 className={`font-bold text-sm mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {purchase.ebook.title}
                      </h4>
                      <p className={`text-xs ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>{purchase.ebook.author}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div>
              {purchases.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-32 h-32 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <span className="text-6xl">🧾</span>
                  </div>
                  <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Belum Ada Transaksi
                  </h3>
                  <p className={`mb-8 max-w-md mx-auto ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>
                    Riwayat pembelian Anda akan muncul di sini
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {purchases.map((purchase) => (
                    <div
                      key={purchase.id}
                      className={`flex items-center gap-4 p-5 border-2 rounded-2xl hover:shadow-xl transition-all ${
                        darkMode 
                          ? 'border-stone-600 hover:border-stone-500' 
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="w-20 h-28 bg-gradient-to-br from-amber-200 to-orange-300 rounded-xl flex-shrink-0 shadow-md"></div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 mb-1">
                          {purchase.ebook.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {purchase.ebook.author}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(purchase.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-amber-600 mb-2 text-lg">
                          Rp {purchase.price.toLocaleString('id-ID')}
                        </p>
                        <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold ${
                          purchase.payment_status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : purchase.payment_status === 'pending'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {purchase.payment_status === 'completed' ? '✓ Berhasil' : 
                           purchase.payment_status === 'pending' ? '⏱ Pending' : '✗ Gagal'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Re-read Tab - Nostalgia Feature */}
          {activeTab === 'reread' && (
            <div className="text-center py-20">
              <div className="w-32 h-32 bg-gradient-to-br from-stone-100 to-stone-300 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                <span className="text-6xl">🔄</span>
              </div>
              <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Ulangi Momen Membaca Terbaik
              </h3>
              <p className={`mb-6 max-w-md mx-auto ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>
                Seperti pohon yang makin matang, setiap pembacaan ulang membawa perspektif baru
              </p>
              <div className={`max-w-lg mx-auto rounded-2xl p-8 border-2 mb-8 ${
                darkMode 
                  ? 'bg-stone-800 border-stone-600' 
                  : 'bg-gradient-to-br from-stone-50 to-amber-50 border-stone-200'
              }`}>
                <p className={`italic mb-4 ${darkMode ? 'text-stone-300' : 'text-gray-700'}`}>
                  "Membaca buku yang sama di waktu yang berbeda adalah seperti bertemu teman lama - 
                  selalu ada cerita baru yang terungkap."
                </p>
                <div className="flex items-center justify-center gap-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full border-2 border-white"></div>
                    ))}
                  </div>
                  <span className={`text-sm font-medium ${darkMode ? 'text-stone-300' : 'text-gray-600'}`}>+1,234 pembaca sudah membaca ulang</span>
                </div>
              </div>
              <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-gray-500'}`}>
                Mulai tandai buku favorit Anda untuk fitur ini
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}