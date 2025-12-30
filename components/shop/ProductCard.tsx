import Link from "next/link";
import { useState, useEffect } from "react";

interface Ebook {
  id: string;
  title: string;
  author: string;
  price: number;
  subscription_price: number;
  cover_url: string;
  rating: number;
  total_reviews: number;
  genre: string[];
  is_bestseller: boolean;
  is_new: boolean;
}

interface ProductCardProps {
  ebook: Ebook;
  viewMode?: 'grid' | 'list';
  addToCart: (ebook: Ebook, purchaseType: 'buy' | 'subscription') => void;
}

export default function ProductCard({ ebook, viewMode = 'grid', addToCart }: ProductCardProps) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  if (viewMode === 'list') {
    return (
      <div className={`group rounded-2xl overflow-hidden transition-all hover:scale-[1.02] hover:shadow-2xl flex ${
        darkMode
          ? "bg-stone-800 border border-stone-700"
          : "bg-white border-2 border-gray-100 shadow-lg"
      }`}>
        {/* Cover Image */}
        <div className="relative w-48 flex-shrink-0">
          <div className={`w-full h-full ${ebook.cover_url}`}></div>
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {ebook.is_bestseller && (
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                🔥 BEST
              </span>
            )}
            {ebook.is_new && (
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                ✨ NEW
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex-1">
            {/* Genre Tags */}
            <div className="flex flex-wrap gap-2 mb-3">
              {ebook.genre.map((genre) => (
                <span
                  key={genre}
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    darkMode
                      ? "bg-emerald-900/50 text-emerald-300"
                      : "bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700"
                  }`}
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* Title & Author */}
            <h3 className={`text-xl font-bold mb-2 group-hover:text-emerald-600 transition-colors ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
              {ebook.title}
            </h3>
            <p className={`mb-1 ${darkMode ? "text-stone-400" : "text-gray-600"}`}>
              Oleh <span className="font-semibold">{ebook.author}</span>
            </p>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                <svg className={`w-5 h-5 ${darkMode ? "text-yellow-400" : "text-amber-400"} fill-current`} viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className={`font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>{ebook.rating}</span>
              </div>
              <span className={`text-sm ${darkMode ? "text-stone-500" : "text-gray-500"}`}>
                ({ebook.total_reviews} ulasan)
              </span>
            </div>
          </div>

          {/* Pricing & Actions */}
          <div className="flex items-end gap-4">
            <div className="flex-1 space-y-2">
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-3 border-2 border-emerald-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 mb-1">BELI & DOWNLOAD</p>
                    <p className="text-2xl font-bold text-emerald-700">
                      Rp {ebook.price.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <button 
                    onClick={() => addToCart(ebook, 'buy')}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
                  >
                    Beli
                  </button>
                </div>
              </div>
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-3 border-2 border-amber-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-amber-700 mb-1">BACA BULANAN</p>
                    <p className="text-2xl font-bold text-amber-700">
                      Rp {ebook.subscription_price.toLocaleString('id-ID')}<span className="text-sm">/bln</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => addToCart(ebook, 'subscription')}
                    className="bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold px-6 py-3 rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg"
                  >
                    Langganan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div className="group bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-white/50 overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300">
      {/* Cover Image */}
      <div className="relative aspect-[2/3] overflow-hidden">
        <div className={`w-full h-full ${ebook.cover_url} group-hover:scale-110 transition-transform duration-500`}></div>
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {ebook.is_bestseller && (
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
              🔥 BESTSELLER
            </span>
          )}
          {ebook.is_new && (
            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
              ✨ BARU
            </span>
          )}
        </div>
      </div>

      {/* Quick View Button */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
        <Link
          href={`/shop/${ebook.id}`}
          className="bg-white text-gray-900 font-bold px-6 py-3 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform shadow-xl hover:bg-emerald-50"
        >
          Lihat Detail
        </Link>
      </div>

      {/* Product Info */}
      <div className="p-5">
        {/* Genre Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {ebook.genre.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg font-medium"
            >
              {genre}
            </span>
          ))}
        </div>

        {/* Title & Author */}
        <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
          {ebook.title}
        </h3>
        <p className="text-sm text-gray-600 mb-3">{ebook.author}</p>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-bold text-gray-900">{ebook.rating}</span>
          </div>
          <span className="text-xs text-gray-500">({ebook.total_reviews} ulasan)</span>
        </div>

        {/* Prices */}
        <div className="space-y-3 mb-4">
          {/* Buy Option */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-3 border-2 border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
                BELI & DOWNLOAD
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-700">
                Rp {ebook.price.toLocaleString('id-ID')}
              </span>
            </div>
            <p className="text-xs text-emerald-600 mt-1">Milik selamanya + Download</p>
          </div>

          {/* Subscription Option */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-3 border-2 border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                BACA BULANAN
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-700">
                Rp {ebook.subscription_price.toLocaleString('id-ID')}
              </span>
              <span className="text-sm text-amber-600">/bulan</span>
            </div>
            <p className="text-xs text-amber-600 mt-1">Baca online tanpa batas</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button 
            onClick={() => addToCart(ebook, 'buy')}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl"
          >
            + Keranjang
          </button>
          <button className="px-4 bg-white border-2 border-emerald-600 text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
