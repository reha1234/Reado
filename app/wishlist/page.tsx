"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/contexts/ThemeContext";
import { useScaleFix } from "@/app/hooks/useScaleFix";
import DefaultBookCover from "@/components/books/DefaultBookCover";

interface WishlistItem {
  id: string;
  ebook_id: string;
  created_at: string;
  ebooks: {
    id: string;
    title: string;
    author: string;
    publisher: string;
    price: number;
    subscription_price: number;
    cover_url: string;
    rating: number;
    total_reviews: number;
    genre: string[];
    is_bestseller: boolean;
    is_new: boolean;
  };
}

export default function WishlistPage() {
  const { darkMode } = useTheme();
  
  // Fix untuk icon scaling issue
  useScaleFix();
  
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        // Load from localStorage for guests
        setIsAuthenticated(false);
        const localWishlistIds = JSON.parse(localStorage.getItem('wishlist') || '[]') as string[];
        
        // Fetch book data from Supabase ebooks table
        if (localWishlistIds.length > 0) {
          const { data: booksData, error: booksError } = await supabase
            .from('ebooks')
            .select('*')
            .in('id', localWishlistIds);
          
          if (booksError) {
            console.error('Error fetching books:', booksError);
            setWishlistItems([]);
          } else if (booksData && booksData.length > 0) {
            // Map book data to wishlist item format
            const wishlistItems = booksData.map(book => ({
              id: book.id,
              ebook_id: book.id,
              created_at: new Date().toISOString(),
              ebooks: {
                id: book.id,
                title: book.title,
                author: book.author,
                publisher: book.publisher || '',
                price: book.price || 0,
                subscription_price: book.subscription_price || 0,
                cover_url: book.cover_url || book.cover_image || '',
                rating: 0,
                total_reviews: 0,
                genre: book.genre || book.tags || [],
                is_bestseller: false,
                is_new: false,
              }
            }));
            setWishlistItems(wishlistItems);
          } else {
            setWishlistItems([]);
          }
        } else {
          setWishlistItems([]);
        }
      } else {
        // Load from database for authenticated users
        setIsAuthenticated(true);
        const { data, error } = await supabase
          .from('wishlist')
          .select(`
            id,
            ebook_id,
            created_at,
            ebooks:ebook_id (
              id,
              title,
              author,
              publisher,
              price,
              subscription_price,
              cover_url,
              cover_image,
              rating,
              total_reviews,
              genre,
              tags,
              is_bestseller,
              is_new
            )
          `)
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error loading wishlist:', error);
          setWishlistItems([]);
        } else {
          // Filter out items with null ebooks (in case ebook was deleted)
          const validItems = (data || []).filter(item => item.ebooks !== null);
          setWishlistItems(validItems);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (itemId: string, ebookId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        // Remove from localStorage
        const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const updated = localWishlist.filter((item: any) => item.ebook_id !== ebookId);
        localStorage.setItem('wishlist', JSON.stringify(updated));
        setWishlistItems(updated);
        
        // Trigger event for navbar update
        window.dispatchEvent(new Event('wishlistUpdated'));
      } else {
        // Remove from database
        const { error } = await supabase
          .from('wishlist')
          .delete()
          .eq('id', itemId);

        if (error) {
          console.error('Error removing from wishlist:', error);
          alert('Gagal menghapus dari wishlist');
        } else {
          setWishlistItems(wishlistItems.filter(item => item.id !== itemId));
          window.dispatchEvent(new Event('wishlistUpdated'));
        }
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Terjadi kesalahan');
    }
  };

  const addToCart = async (ebook: any, purchaseType: 'buy' | 'subscription') => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      // Handle both database structure (ebook.id) and direct structure
      const ebookId = ebook.id || ebook.ebook_id;
      if (!ebookId) {
        console.error('Ebook data:', ebook);
        alert('ID buku tidak ditemukan. Silakan refresh halaman dan coba lagi.');
        return;
      }

      const cartItem = {
        ebook_id: ebookId,
        id: ebookId,
        title: ebook.title,
        author: ebook.author,
        cover_url: ebook.cover_url || ebook.cover_image,
        price: purchaseType === 'buy' ? ebook.price : ebook.subscription_price,
        purchase_type: purchaseType,
        quantity: 1
      };

      if (!session) {
        // Add to localStorage
        const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const updatedCart = [...existingCart, cartItem];
        localStorage.setItem('cart', JSON.stringify(updatedCart));
      } else {
        // Add to database
        const { error } = await supabase
          .from('cart')
          .insert({
            user_id: session.user.id,
            ebook_id: ebookId,
            quantity: 1,
            purchase_type: purchaseType,
          });

        if (error) throw error;
      }

      window.dispatchEvent(new Event('cartUpdated'));
      alert(`${ebook.title} ditambahkan ke keranjang!`);
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      alert(error.message || 'Gagal menambahkan ke keranjang');
    }
  };

  const moveAllToCart = async () => {
    if (wishlistItems.length === 0) {
      alert('Wishlist kosong!');
      return;
    }

    try {
      for (const item of wishlistItems) {
        const ebook = item.ebooks || item;
        if (ebook) {
          await addToCart(ebook, 'buy');
        }
      }
      
      // Clear wishlist after moving all
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        localStorage.setItem('wishlist', '[]');
      } else {
        await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', session.user.id);
      }
      
      setWishlistItems([]);
      window.dispatchEvent(new Event('wishlistUpdated'));
      alert('Semua item dipindahkan ke keranjang!');
      router.push('/cart');
    } catch (error) {
      console.error('Error moving to cart:', error);
      alert('Gagal memindahkan ke keranjang');
    }
  };

  const clearWishlist = async () => {
    if (!confirm('Yakin ingin menghapus semua item dari wishlist?')) {
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        localStorage.setItem('wishlist', '[]');
      } else {
        await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', session.user.id);
      }

      setWishlistItems([]);
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      alert('Gagal menghapus wishlist');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-stone-900' : 'bg-emerald-50'}`}>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Memuat wishlist…
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-stone-900' : 'bg-emerald-50'} pt-24 pb-12`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              ❤️ Wishlist Saya
            </h1>
            <p className={`mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {wishlistItems.length} item yang Anda simpan
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <div className="flex gap-3">
              <button
                onClick={moveAllToCart}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl"
              >
                🛒 Pindahkan Semua ke Keranjang
              </button>
              <button
                onClick={clearWishlist}
                className={`border-2 font-bold py-3 px-6 rounded-xl transition-all ${
                  darkMode
                    ? 'border-red-400 text-red-400 hover:bg-red-900/20'
                    : 'border-red-600 text-red-600 hover:bg-red-50'
                }`}
              >
                🗑️ Hapus Semua
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <div className={`rounded-3xl shadow-2xl p-12 text-center ${
            darkMode ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="w-32 h-32 bg-gradient-to-br from-pink-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="text-7xl">💔</span>
            </div>
            <h2 className={`text-3xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Wishlist Anda Kosong
            </h2>
            <p className={`text-lg mb-8 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Belum ada buku yang Anda simpan. Mulai jelajahi dan tambahkan buku favorit Anda!
            </p>
            <Link
              href="/books"
              className="inline-block bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              🔍 Jelajahi E-book
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {wishlistItems.map((item) => {
              // Handle both database structure (item.ebooks) and localStorage structure (item itself is the ebook)
              const ebook = item.ebooks || item;
              const itemId = item.id || item.ebook_id || ebook?.id;
              const ebookId = ebook?.id || item.ebook_id;
              
              // Skip if ebook data is missing
              if (!ebook || !ebookId) {
                console.warn('Skipping item with missing ebook data:', item);
                return null;
              }

              // Use cover_image if available (actual URL), otherwise use cover_url (CSS class)
              const coverImage = ebook.cover_image || ebook.cover_url;
              const isImageUrl = coverImage && (coverImage.startsWith('http') || coverImage.startsWith('/'));
              
              return (
                <div
                  key={itemId}
                  className={`rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl ${
                    darkMode ? 'bg-gray-800' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col md:flex-row gap-6 p-6">
                    {/* Product Image */}
                    <Link href={`/books/${ebookId}`} className="flex-shrink-0">
                      <div className={`w-full md:w-48 h-64 rounded-xl shadow-lg flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform relative overflow-hidden group ${
                        isImageUrl ? '' : (coverImage || 'bg-gradient-to-br from-gray-400 to-gray-600')
                      }`}>
                        {isImageUrl ? (
                          <img 
                            src={coverImage} 
                            alt={ebook.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <DefaultBookCover
                            title={ebook.title}
                            author={ebook.author}
                            className="w-full h-full"
                            size="md"
                          />
                        )}
                        
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <span className="text-white font-bold text-lg">Lihat Detail</span>
                        </div>

                        {/* Badges */}
                        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                          {ebook.is_bestseller && (
                            <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                              🔥 Bestseller
                            </span>
                          )}
                          {ebook.is_new && (
                            <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                              ✨ Baru
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1 flex flex-col">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <Link href={`/books/${ebookId}`}>
                              <h3 className={`text-2xl font-bold mb-2 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer ${
                                darkMode ? 'text-white' : 'text-gray-900'
                              }`}>
                                {ebook.title}
                              </h3>
                            </Link>
                            <p className={`text-lg mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                              oleh <span className="font-semibold">{ebook.author}</span>
                            </p>
                            <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                              Penerbit: {ebook.publisher}
                            </p>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeFromWishlist(itemId, ebookId)}
                            className={`p-2 rounded-lg transition-all ${
                              darkMode
                                ? 'hover:bg-red-900/30 text-red-400'
                                : 'hover:bg-red-50 text-red-600'
                            }`}
                            title="Hapus dari Wishlist"
                          >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`w-5 h-5 ${i < Math.floor(ebook.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                            {ebook.rating}
                          </span>
                          <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                            ({ebook.total_reviews.toLocaleString()} ulasan)
                          </span>
                        </div>

                        {/* Genres */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {ebook.genre.map((g, idx) => (
                            <span
                              key={idx}
                              className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-sm font-medium"
                            >
                              {g}
                            </span>
                          ))}
                        </div>

                        {/* Added Date */}
                        {item.created_at && (
                          <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                            Ditambahkan: {new Date(item.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        )}
                      </div>

                      {/* Price & Actions */}
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div>
                          <p className={`text-3xl font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            Rp {ebook.price.toLocaleString('id-ID')}
                          </p>
                          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            atau Rp {ebook.subscription_price.toLocaleString('id-ID')}/bulan
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => addToCart(ebook, 'buy')}
                            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl"
                          >
                            🛒 Tambah ke Keranjang
                          </button>
                          <Link
                            href={`/books/${ebookId}`}
                            className={`border-2 font-bold py-3 px-6 rounded-xl transition-all text-center ${
                              darkMode
                                ? 'border-emerald-400 text-emerald-400 hover:bg-emerald-900/20'
                                : 'border-emerald-600 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            Lihat Detail
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Continue Shopping */}
        {wishlistItems.length > 0 && (
          <div className="mt-8 text-center">
            <Link
              href="/books"
              className={`inline-flex items-center gap-2 font-semibold ${
                darkMode
                  ? 'text-emerald-400 hover:text-emerald-300'
                  : 'text-emerald-600 hover:text-emerald-700'
              }`}
            >
              ← Lanjut Belanja
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}