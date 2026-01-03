"use client";

import { useState } from "react";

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

interface ProductTabsProps {
  ebook: Ebook;
}

export default function ProductTabs({ ebook }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews' | 'related'>('description');

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-sm ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ));
  };

  const tabs = [
    { id: 'description', label: 'Deskripsi', icon: '📖' },
    { id: 'details', label: 'Detail Produk', icon: '📋' },
    { id: 'reviews', label: 'Ulasan', icon: '⭐' },
    { id: 'related', label: 'Terkait', icon: '🔗' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Tab Headers */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-4 py-3 text-center font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'description' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Tentang Buku Ini</h3>
              <div className="prose prose-gray max-w-none">
                <p className="text-gray-700 leading-relaxed mb-4">
                  "{ebook.title}" adalah karya masterpiece dari {ebook.author} yang menawarkan 
                  wawasan mendalam dan perspektif baru dalam bidang {ebook.genre.join(', ').toLowerCase()}. 
                  Buku ini dirancang untuk membantu pembaca memahami konsep-konsep kompleks dengan cara yang mudah dipahami.
                </p>
                
                <p className="text-gray-700 leading-relaxed mb-4">
                  Dengan pendekatan yang sistematis dan contoh-contoh praktis, penulis berhasil 
                  menghadirkan konten yang tidak hanya informatif tetapi juga inspiratif. Setiap bab 
                  dibangun secara bertahap, memungkinkan pembaca untuk mengikuti alur pemikiran dengan lancar.
                </p>

                <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 rounded-lg my-6">
                  <h4 className="font-bold text-emerald-900 mb-3">🎯 Target Pembaca:</h4>
                  <ul className="list-disc list-inside text-emerald-800 space-y-2">
                    <li>Profesional yang ingin meningkatkan kompetensi</li>
                    <li>Mahasiswa dan pelajar yang mencari referensi berkualitas</li>
                    <li>Siapa saja yang tertarik dengan pengembangan diri</li>
                    <li>Pembaca yang mencari inspirasi dan motivasi</li>
                  </ul>
                </div>

                <h4 className="font-bold text-gray-900 mb-3">🔑 Poin Utama:</h4>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-600 mt-1">✓</span>
                    <span className="text-gray-700">Pemahaman fundamental tentang konsep dasar</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-600 mt-1">✓</span>
                    <span className="text-gray-700">Strategi implementasi praktis dalam kehidupan nyata</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-600 mt-1">✓</span>
                    <span className="text-gray-700">Studi kasus relevan dan analisis mendalam</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-emerald-600 mt-1">✓</span>
                    <span className="text-gray-700">Tips dan trik untuk aplikasi sehari-hari</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Informasi Produk</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Judul Buku</span>
                    <p className="font-bold text-gray-900">{ebook.title}</p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Penulis</span>
                    <p className="font-bold text-gray-900">{ebook.author}</p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Penerbit</span>
                    <p className="font-bold text-gray-900">{ebook.publisher}</p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Jumlah Halaman</span>
                    <p className="font-bold text-gray-900">{ebook.pages} halaman</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Bahasa</span>
                    <p className="font-bold text-gray-900">{ebook.language.toUpperCase()}</p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">ISBN</span>
                    <p className="font-bold text-gray-900">978-{Math.random().toString().slice(2, 13)}</p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Tanggal Terbit</span>
                    <p className="font-bold text-gray-900">
                      {new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  
                  <div className="border-b pb-3">
                    <span className="text-sm text-gray-500">Format</span>
                    <p className="font-bold text-gray-900">Digital (PDF, EPUB)</p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <span className="text-sm text-gray-500">Genre</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {ebook.genre.map((g, index) => (
                    <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <span className="text-sm text-gray-500">Tags</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {ebook.tags.map((tag, index) => (
                    <span key={index} className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Ulasan Pembaca</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {renderStars(ebook.rating)}
                    <span className="text-2xl font-bold text-gray-900 ml-2">{ebook.rating}</span>
                  </div>
                  <span className="text-gray-500">({ebook.total_reviews.toLocaleString()} ulasan)</span>
                </div>
              </div>
              <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                Tulis Ulasan
              </button>
            </div>

            {/* Rating Distribution */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-bold text-gray-900 mb-3">Distribusi Rating</h4>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const percentage = Math.random() * 100;
                  return (
                    <div key={rating} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-3">{rating}</span>
                      <span className="text-yellow-400">★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-400 h-2 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">
                        {Math.round(percentage)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sample Reviews */}
            <div className="space-y-4">
              {[
                {
                  name: "Andi Pratama",
                  rating: 5,
                  date: "3 hari yang lalu",
                  verified: true,
                  comment: "Buku yang luar biasa! Sangat membantu dalam pengembangan karir saya. Konten disajikan dengan sangat baik dan mudah dipahami."
                },
                {
                  name: "Maya Sari",
                  rating: 4,
                  date: "1 minggu yang lalu",
                  verified: true,
                  comment: "Kualitas konten sangat bagus. Beberapa bagian mungkin terlalu teknis untuk pemula, tapi overall sangat worth it."
                },
                {
                  name: "Budi Hartono",
                  rating: 5,
                  date: "2 minggu yang lalu",
                  verified: false,
                  comment: "Recommended! Sudah saya rekomendasikan ke teman-teman. Penjelasannya detail dan aplikatif."
                },
                {
                  name: "Rina Wijaya",
                  rating: 4,
                  date: "3 minggu yang lalu",
                  verified: true,
                  comment: "Good book! Isinya relevan dengan kebutuhan saat ini. Hanya saja format digital bisa lebih dioptimalkan."
                }
              ].map((review, index) => (
                <div key={index} className="border-b pb-4 last:border-b-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-900">{review.name}</p>
                        {review.verified && (
                          <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full">
                            ✓ Terverifikasi
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(review.rating)}
                        <span className="text-sm text-gray-500">{review.date}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'related' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Buku Terkait</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: "The Power of Habit",
                    author: "Charles Duhigg",
                    price: 95000,
                    rating: 4.6,
                    cover_url: "bg-gradient-to-br from-purple-400 to-purple-600"
                  },
                  {
                    title: "Deep Work",
                    author: "Cal Newport",
                    price: 89000,
                    rating: 4.7,
                    cover_url: "bg-gradient-to-br from-indigo-400 to-indigo-600"
                  },
                  {
                    title: "Mindset",
                    author: "Carol Dweck",
                    price: 79000,
                    rating: 4.5,
                    cover_url: "bg-gradient-to-br from-pink-400 to-pink-600"
                  }
                ].map((book, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                    <div className={`h-32 rounded-lg ${book.cover_url} flex items-center justify-center mb-3`}>
                      <span className="text-white text-2xl font-bold">{book.title.charAt(0)}</span>
                    </div>
                    <h4 className="font-bold text-gray-900 mb-1 line-clamp-1">{book.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                    <div className="flex items-center gap-2 mb-2">
                      {renderStars(book.rating)}
                      <span className="text-xs text-gray-500">({book.rating})</span>
                    </div>
                    <p className="font-bold text-emerald-600">
                      Rp {book.price.toLocaleString('id-ID')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 text-center">
                <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                  Lihat Semua Buku Terkait
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}