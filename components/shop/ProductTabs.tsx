import { useState } from "react";

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

interface Ebook {
  description: string;
  author: string;
  publisher: string;
  language: string;
  pages: number;
  isbn: string;
  published_date: string;
  genre: string[];
  rating: number;
  total_reviews: number;
  reviews: Review[];
}

interface ProductTabsProps {
  ebook: Ebook;
}

export default function ProductTabs({ ebook }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews'>('description');

  return (
    <div className="mt-16">
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {['description', 'details', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab
                  ? 'border-emerald-600 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab === 'description' ? 'Deskripsi' : tab === 'details' ? 'Detail' : 'Ulasan'}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-8">
        {activeTab === 'description' && (
          <div className="prose max-w-none">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Deskripsi Produk</h3>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{ebook.description}</p>
          </div>
        )}

        {activeTab === 'details' && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Informasi Lengkap</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Genre</h4>
                <div className="flex flex-wrap gap-2">
                  {ebook.genre.map((genre) => (
                    <span key={genre} className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-lg text-sm font-medium">
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Format</h4>
                <p className="text-gray-600 dark:text-gray-300">Digital (PDF, EPUB)</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Ulasan Pembeli</h3>
            <div className="space-y-6">
              {ebook.reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-200 dark:border-gray-700 pb-6">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{review.user_name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'text-amber-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`} viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{review.created_at}</span>
                      </div>
                    </div>
                    <button className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400">
                      👍 {review.helpful_count} membantu
                    </button>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
