"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { createBrowserClient } from "@supabase/ssr";

interface UserEbook {
  id: string;
  ebook_id: string;
  granted_at: string;
  purchase_type: string;
  ebooks: {
    id: string;
    title: string;
    author: string;
    cover_image?: string;
    cover_url?: string;
    description?: string;
  };
}

interface Purchase {
  id: string;
  order_number: string;
  total: number;
  created_at: string;
  payment_status: string;
  purchase_items: Array<{
    ebook_id: string;
    price: number;
    quantity: number;
    purchase_type: string;
    ebooks: {
      title: string;
      author: string;
      cover_image?: string;
      cover_url?: string;
    };
  }>;
}

export default function DashboardPage() {
  const { darkMode } = useTheme();
  const { user, isLoading, signOut } = useAuth();
  const [myEbooks, setMyEbooks] = useState<UserEbook[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [activeTab, setActiveTab] = useState<'library' | 'transactions' | 'reread'>('library');
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Load user ebooks and purchases when user is available
  useEffect(() => {
    if (user && !isLoading) {
      loadMyEbooks();
      loadPurchases();
      
      // Check if redirected from payment success
      const orderId = searchParams.get('order_id');
      if (orderId) {
        // Refresh after a short delay to ensure data is saved
        setTimeout(() => {
          loadMyEbooks();
          loadPurchases();
        }, 2000);
      }
      
      // Check if we need to seed mock data
      const shouldSeed = searchParams.get('seed');
      if (shouldSeed === 'true') {
        seedMockData();
      }
    }
  }, [user, isLoading, searchParams]);

  const seedMockData = async () => {
    try {
      const response = await fetch('/api/mock-data/seed', {
        method: 'POST',
      });
      const result = await response.json();
      if (result.success) {
        alert('Mock data berhasil ditambahkan!');
        // Reload data after seeding - wait a bit longer to ensure DB is updated
        // Try multiple times to ensure data is loaded
        setTimeout(() => {
          loadMyEbooks();
          loadPurchases();
        }, 1000);
        setTimeout(() => {
          loadMyEbooks();
          loadPurchases();
        }, 2500);
        // Force re-render by updating URL (remove seed param)
        router.replace('/dashboard');
      } else {
        const errorMsg = result.error || (result.details ? JSON.stringify(result.details) : 'Unknown error');
        alert('Gagal menambahkan mock data: ' + errorMsg);
        console.error('Seed error details:', result);
      }
    } catch (error) {
      console.error('Error seeding mock data:', error);
      alert('Terjadi kesalahan saat menambahkan mock data: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const loadMyEbooks = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_ebooks')
        .select(`
          id,
          ebook_id,
          created_at,
          granted_at,
          purchase_type,
          ebooks:ebook_id (
            id,
            title,
            author,
            cover_image,
            cover_url,
            description
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading ebooks:', error);
        setMyEbooks([]);
      } else {
        setMyEbooks(data || []);
      }
    } catch (error) {
      console.error('Error loading my ebooks:', error);
      setMyEbooks([]);
    }
  };

  const loadPurchases = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select(`
          id,
          order_number,
          total,
          created_at,
          payment_status,
          payment_method,
          purchase_items (
            ebook_id,
            price,
            quantity,
            purchase_type,
            ebooks:ebook_id (
              title,
              author,
              cover_image,
              cover_url
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading purchases:', error);
        setPurchases([]);
      } else {
        // Filter out purchases with no items (in case of data inconsistency)
        const validPurchases = (data || []).filter((p: any) => 
          p.purchase_items && p.purchase_items.length > 0
        );
        setPurchases(validPurchases);
      }
    } catch (error) {
      console.error('Error loading purchases:', error);
      setPurchases([]);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };
  
  // Use isLoading from AuthContext instead of local loading state
  const loading = isLoading;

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
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/books"
                className="flex-shrink-0 inline-flex items-center gap-3 bg-white text-emerald-700 font-bold px-8 py-4 rounded-2xl hover:bg-emerald-50 transition-all shadow-xl hover:scale-105"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Jelajahi Toko</span>
              </Link>
              {myEbooks.length === 0 && purchases.length === 0 && (
                <button
                  onClick={seedMockData}
                  className="flex-shrink-0 inline-flex items-center gap-3 bg-amber-500 text-white font-bold px-8 py-4 rounded-2xl hover:bg-amber-600 transition-all shadow-xl hover:scale-105"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Tambahkan Mock Data</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          {[
            { icon: "📚", label: "E-Book Dimiliki", value: myEbooks.length, color: "from-emerald-500 to-teal-600", bgColor: darkMode ? "bg-stone-800" : "bg-emerald-50" },
            { icon: "🛒", label: "Total Pembelian", value: purchases.length, color: "from-teal-500 to-cyan-600", bgColor: darkMode ? "bg-stone-800" : "bg-teal-50" },
            { icon: "💰", label: "Total Pengeluaran", value: `Rp ${purchases.reduce((sum, p) => sum + (p.total || 0), 0).toLocaleString('id-ID')}`, color: "from-amber-500 to-orange-600", bgColor: darkMode ? "bg-stone-800" : "bg-amber-50" },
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
              {myEbooks.length === 0 ? (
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
                  {myEbooks.map((item) => (
                    <Link 
                      key={item.id} 
                      href={`/books/${item.ebook_id}`}
                      className="group cursor-pointer"
                    >
                      <div className={`aspect-[2/3] rounded-2xl mb-4 overflow-hidden shadow-lg hover:shadow-2xl transition-all ${
                        item.ebooks.cover_image || item.ebooks.cover_url 
                          ? '' 
                          : 'bg-gradient-to-br from-emerald-200 to-teal-300'
                      }`}>
                        {item.ebooks.cover_image ? (
                          <img 
                            src={item.ebooks.cover_image} 
                            alt={item.ebooks.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : item.ebooks.cover_url ? (
                          <div className={`w-full h-full ${item.ebooks.cover_url} group-hover:scale-110 transition-transform duration-500`}></div>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                            <span className="text-4xl">📖</span>
                          </div>
                        )}
                      </div>
                      <h4 className={`font-bold text-sm mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {item.ebooks.title}
                      </h4>
                      <p className={`text-xs ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>{item.ebooks.author}</p>
                    </Link>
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
                      className={`p-5 border-2 rounded-2xl hover:shadow-xl transition-all ${
                        darkMode 
                          ? 'border-stone-600 hover:border-stone-500' 
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className={`font-bold text-lg mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            Order: {purchase.order_number}
                          </h4>
                          <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>
                            {new Date(purchase.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold text-lg mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            Rp {purchase.total?.toLocaleString('id-ID')}
                          </p>
                          <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold ${
                            purchase.payment_status === 'completed' || purchase.payment_status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700'
                              : purchase.payment_status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {purchase.payment_status === 'completed' || purchase.payment_status === 'PAID' ? '✓ PAID' : 
                             purchase.payment_status === 'pending' ? '⏱ Pending' : '✗ Gagal'}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {purchase.purchase_items?.map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-stone-700 rounded-xl">
                            <div className={`w-16 h-24 rounded-lg flex-shrink-0 ${
                              item.ebooks?.cover_image || item.ebooks?.cover_url 
                                ? '' 
                                : 'bg-gradient-to-br from-amber-200 to-orange-300'
                            }`}>
                              {item.ebooks?.cover_image ? (
                                <img src={item.ebooks.cover_image} alt={item.ebooks.title} className="w-full h-full object-cover rounded-lg" />
                              ) : item.ebooks?.cover_url ? (
                                <div className={`w-full h-full ${item.ebooks.cover_url} rounded-lg`}></div>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center rounded-lg">
                                  <span className="text-2xl">📖</span>
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className={`font-semibold mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                {item.ebooks?.title || 'Unknown Book'}
                              </h5>
                              <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-gray-600'}`}>
                                {item.ebooks?.author || ''} • Qty: {item.quantity}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                              </p>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                item.purchase_type === 'buy' 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-amber-100 text-amber-700'
                              }`}>
                                {item.purchase_type === 'buy' ? 'Beli' : 'Langganan'}
                              </span>
                            </div>
                          </div>
                        ))}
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