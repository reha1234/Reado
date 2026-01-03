"use client";

import { useState } from "react";
import Link from "next/link";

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
  is_bestseller: boolean;
  is_new: boolean;
}

interface ProductDetailProps {
  ebook: Ebook;
  addToCart: (ebook: Ebook, purchaseType: 'buy' | 'subscription') => void;
}

export default function ProductDetail({ ebook, addToCart }: ProductDetailProps) {
  const [selectedTab, setSelectedTab] = useState<'description' | 'reviews' | 'details'>('description');
  const [purchaseType, setPurchaseType] = useState<'buy' | 'subscription'>('buy');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-lg ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ));
  };

  const handlePurchase = () => {
    addToCart(ebook, purchaseType);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="space-y-6">
          <div className={`h-96 rounded-2xl ${ebook.cover_url} flex items-center justify-center shadow-2xl`}>
            <span className="text-white text-7xl font-bold">{ebook.title.charAt(0)}</span>
          </div>
          
          {/* Badges */}
          <div className="flex gap-3">
            {ebook.is_bestseller && (
              <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold">
                🔥 BESTSELLER
              </span>
            )}
            {ebook.is_new && (
              <span className="bg-green-500 text-white px-4 py-2 rounded-full font-bold">
                ✨ BARU
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{ebook.title}</h1>
            <p className="text-xl text-gray-600 mb-2">oleh {ebook.author}</p>
            <p className="text-lg text-gray-500">{ebook.publisher}</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {renderStars(ebook.rating)}
              <span className="text-2xl font-bold text-gray-900 ml-2">{ebook.rating}</span>
            </div>
            <span className="text-gray-500">({ebook.total_reviews.toLocaleString()} ulasan)</span>
          </div>

          {/* Genre Tags */}
          <div className="flex flex-wrap gap-2">
            {ebook.genre.map((g, index) => (
              <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                {g}
              </span>
            ))}
          </div>

          {/* Price and Purchase */}
          <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="purchaseType"
                    value="buy"
                    checked={purchaseType === 'buy'}
                    onChange={() => setPurchaseType('buy')}
                    className="w-4 h-4 text-emerald-600"
                  />
                  <span className="font-medium">Beli Permanen</span>
                </label>
                <span className="text-2xl font-bold text-gray-900">{formatPrice(ebook.price)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="purchaseType"
                    value="subscription"
                    checked={purchaseType === 'subscription'}
                    onChange={() => setPurchaseType('subscription')}
                    className="w-4 h-4 text-emerald-600"
                  />
                  <span className="font-medium">Berlangganan</span>
                </label>
                <span className="text-2xl font-bold text-blue-600">{formatPrice(ebook.subscription_price)}/bulan</span>
              </div>
            </div>

            <button
              onClick={handlePurchase}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                purchaseType === 'buy'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {purchaseType === 'buy' ? 'Beli Sekarang' : 'Mulai Berlangganan'}
            </button>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
            <div>
              <span className="text-sm text-gray-500">Halaman</span>
              <p className="font-bold text-gray-900">{ebook.pages} halaman</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Bahasa</span>
              <p className="font-bold text-gray-900">{ebook.language.toUpperCase()}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b">
            <div className="flex gap-8">
              {[
                { id: 'description', label: 'Deskripsi' },
                { id: 'details', label: 'Detail' },
                { id: 'reviews', label: 'Ulasan' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id as any)}
                  className={`pb-3 px-1 border-b-2 font-medium transition-colors ${
                    selectedTab === tab.id
                      ? 'border-emerald-600 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="py-6">
            {selectedTab === 'description' && (
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed">
                  Temukan wawasan mendalam dalam buku "{ebook.title}" karya {ebook.author}. 
                  Buku ini menawarkan perspektif baru dan pembelajaran berharga yang akan mengubah cara Anda melihat dunia.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  Dengan gaya penulisan yang engaging dan konten yang terstruktur dengan baik, 
                  buku ini cocok untuk pembaca dari berbagai latar belakang yang ingin meningkatkan pemahaman mereka.
                </p>
                <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 rounded">
                  <p className="font-bold text-emerald-900 mb-2">Apa yang akan Anda pelajari:</p>
                  <ul className="list-disc list-inside text-emerald-800 space-y-1">
                    <li>Konsep fundamental dan teori dasar</li>
                    <li>Aplikasi praktis dalam kehidupan sehari-hari</li>
                    <li>Studi kasus dan contoh nyata</li>
                    <li>Strategi implementasi yang efektif</li>
                  </ul>
                </div>
              </div>
            )}

            {selectedTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Judul</span>
                    <p className="font-bold text-gray-900">{ebook.title}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Penulis</span>
                    <p className="font-bold text-gray-900">{ebook.author}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Penerbit</span>
                    <p className="font-bold text-gray-900">{ebook.publisher}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">ISBN</span>
                    <p className="font-bold text-gray-900">978-{Math.random().toString().slice(2, 13)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Halaman</span>
                    <p className="font-bold text-gray-900">{ebook.pages}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Bahasa</span>
                    <p className="font-bold text-gray-900">{ebook.language.toUpperCase()}</p>
                  </div>
                </div>
                
                <div>
                  <span className="text-sm text-gray-500">Tags</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {ebook.tags.map((tag, index) => (
                      <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{ebook.rating} dari 5</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStars(ebook.rating)}
                      <span className="text-gray-500">({ebook.total_reviews} ulasan)</span>
                    </div>
                  </div>
                  <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                    Tulis Ulasan
                  </button>
                </div>

                {/* Sample Reviews */}
                <div className="space-y-4">
                  {[
                    {
                      name: "Ahmad Rizki",
                      rating: 5,
                      date: "2 hari yang lalu",
                      comment: "Buku yang sangat inspiratif! Sangat membantu dalam pengembangan diri."
                    },
                    {
                      name: "Siti Nurhaliza",
                      rating: 4,
                      date: "1 minggu yang lalu",
                      comment: "Konten bagus, namun beberapa bagian terasa sedikit bertele-tele."
                    },
                    {
                      name: "Budi Santoso",
                      rating: 5,
                      date: "2 minggu yang lalu",
                      comment: "Wajib dibaca! Mengubah cara pandang saya tentang banyak hal."
                    }
                  ].map((review, index) => (
                    <div key={index} className="border-b pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-bold text-gray-900">{review.name}</p>
                          <div className="flex items-center gap-2">
                            {renderStars(review.rating)}
                            <span className="text-sm text-gray-500">{review.date}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Back Button */}
          <div className="pt-6 border-t">
            <Link 
              href="/books"
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium"
            >
              ← Kembali ke Toko
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}