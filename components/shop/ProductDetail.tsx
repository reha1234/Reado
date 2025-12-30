import { useState, useEffect } from "react";
import Link from "next/link";

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

interface Ebook {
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
  tags: string[];
  pages: number;
  language: string;
  isbn: string;
  published_date: string;
  description: string;
  is_bestseller: boolean;
  is_new: boolean;
  preview_url?: string;
  reviews: Review[];
}

interface ProductDetailProps {
  ebook: Ebook;
  addToCart: (purchaseType: 'buy' | 'subscription') => void;
}

export default function ProductDetail({ ebook, addToCart }: ProductDetailProps) {
  const [selectedPurchaseType, setSelectedPurchaseType] = useState<'buy' | 'subscription'>('buy');
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews'>('description');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Product Image */}
      <div className="space-y-6">
        <div className={`relative aspect-[3/4] overflow-hidden rounded-3xl shadow-2xl ${
          darkMode ? "border border-stone-700" : ""
        }`}>
          <div className={`w-full h-full ${ebook.cover_url}`}></div>
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {ebook.is_bestseller && (
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                🔥 BESTSELLER
              </span>
            )}
            {ebook.is_new && (
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                ✨ BARU
              </span>
            )}
          </div>

          {/* Preview Button */}
          <button
            onClick={() => setShowPreview(true)}
            className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-xl text-gray-900 px-4 py-2 rounded-xl font-semibold shadow-lg hover:bg-white transition-all"
          >
            👁️ Preview
          </button>
        </div>

        {/* Thumbnail Gallery */}
        <div className="grid grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`aspect-[3/4] rounded-xl overflow-hidden cursor-pointer ${i === 1 ? 'ring-2 ring-emerald-600' : ''}`}>
              <div className={`w-full h-full ${ebook.cover_url} opacity-80`}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Product Info */}
      <div className="space-y-8">
        {/* Title & Basic Info */}
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            {ebook.title}
          </h1>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <svg className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-bold text-gray-900">{ebook.rating}</span>
              <span className="text-gray-500">({ebook.total_reviews} ulasan)</span>
            </div>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">{ebook.pages} halaman</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">{ebook.language}</span>
          </div>

          <p className="text-lg text-gray-600 mb-6">
            Oleh <span className="font-semibold text-gray-900">{ebook.author}</span>
          </p>
        </div>

        {/* Purchase Options */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900">Pilih Opsi Pembelian:</h3>
          
          {/* Buy Option */}
          <div 
            className={`border-2 rounded-2xl p-6 cursor-pointer transition-all ${
              selectedPurchaseType === 'buy' 
                ? 'border-emerald-600 bg-emerald-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedPurchaseType('buy')}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">📚 Beli & Download</h4>
                <p className="text-gray-600 text-sm mb-3">Milik selamanya, bisa di-download</p>
                <p className="text-3xl font-bold text-emerald-600">
                  Rp {ebook.price.toLocaleString('id-ID')}
                </p>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 ${
                selectedPurchaseType === 'buy' 
                  ? 'border-emerald-600 bg-emerald-600' 
                  : 'border-gray-300'
              }`}>
                {selectedPurchaseType === 'buy' && (
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Subscription Option */}
          <div 
            className={`border-2 rounded-2xl p-6 cursor-pointer transition-all ${
              selectedPurchaseType === 'subscription' 
                ? 'border-amber-600 bg-amber-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedPurchaseType('subscription')}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">📖 Berlangganan Bulanan</h4>
                <p className="text-gray-600 text-sm mb-3">Baca online tanpa batas</p>
                <p className="text-3xl font-bold text-amber-600">
                  Rp {ebook.subscription_price.toLocaleString('id-ID')}/bulan
                </p>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 ${
                selectedPurchaseType === 'subscription' 
                  ? 'border-amber-600 bg-amber-600' 
                  : 'border-gray-300'
              }`}>
                {selectedPurchaseType === 'subscription' && (
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <svg className="w-3 h-3 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => addToCart(selectedPurchaseType)}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-4 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
          >
            🛒 Tambah ke Keranjang
          </button>
          <button className="px-6 bg-white border-2 border-emerald-600 text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 transition-all">
            ❤️
          </button>
        </div>

        {/* Product Details */}
        <div className="border-t pt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Detail Produk</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Penerbit:</span>
              <p className="font-semibold text-gray-900">{ebook.publisher}</p>
            </div>
            <div>
              <span className="text-gray-500">ISBN:</span>
              <p className="font-semibold text-gray-900">{ebook.isbn}</p>
            </div>
            <div>
              <span className="text-gray-500">Tanggal Terbit:</span>
              <p className="font-semibold text-gray-900">{ebook.published_date}</p>
            </div>
            <div>
              <span className="text-gray-500">Bahasa:</span>
              <p className="font-semibold text-gray-900">{ebook.language}</p>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="border-t pt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {ebook.tags.map((tag) => (
              <span key={tag} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg text-sm font-medium">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
