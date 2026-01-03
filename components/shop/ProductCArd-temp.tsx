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

interface ProductCardProps {
  ebook: Ebook;
  viewMode: 'grid' | 'list';
  addToCart: (ebook: Ebook, purchaseType: 'buy' | 'subscription') => void;
}

export default function ProductCard({ ebook, viewMode, addToCart }: ProductCardProps) {
  if (viewMode === 'list') {
    return (
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-6 hover:shadow-2xl transition-all duration-300 dark:bg-gray-800/90 dark:border-gray-700">
        <div className="flex gap-6">
          {/* Cover Image */}
          <Link href={`/shop/${ebook.id}`} className="flex-shrink-0">
            <div className={`${ebook.cover_url} w-32 h-48 rounded-xl shadow-lg flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform`}>
              <span className="text-4xl">📚</span>
            </div>
          </Link>

          {/* Info */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <Link href={`/shop/${ebook.id}`}>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer line-clamp-2">
                    {ebook.title}
                  </h3>
                </Link>
                <p className="text-gray-600 dark:text-gray-400 mb-2">{ebook.author}</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">{ebook.publisher}</p>
              </div>
              
              {/* Badges */}
              <div className="flex flex-col gap-2 ml-4">
                {ebook.is_bestseller && (
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md whitespace-nowrap">
                    🔥 Bestseller
                  </span>
                )}
                {ebook.is_new && (
                  <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md whitespace-nowrap">
                    ✨ Baru
                  </span>
                )}
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${i < Math.floor(ebook.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{ebook.rating}</span>
              <span className="text-sm text-gray-500 dark:text-gray-500">({ebook.total_reviews})</span>
            </div>

            {/* Genre Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {ebook.genre.slice(0, 3).map((genre, idx) => (
                <span key={idx} className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-medium">
                  {genre}
                </span>
              ))}
            </div>

            {/* Price & Actions */}
            <div className="mt-auto flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                  Rp {ebook.price.toLocaleString('id-ID')}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  atau Rp {ebook.subscription_price.toLocaleString('id-ID')}/bulan
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => addToCart(ebook, 'buy')}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-xl"
                >
                  🛒 Tambah
                </button>
                <Link
                  href={`/shop/${ebook.id}`}
                  className="border-2 border-emerald-600 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 font-bold px-6 py-2.5 rounded-xl transition-all"
                >
                  Detail
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div className="group bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden hover:shadow-2xl transition-all duration-300 dark:bg-gray-800/90 dark:border-gray-700">
      {/* Cover Image */}
      <Link href={`/shop/${ebook.id}`} className="relative block">
        <div className={`${ebook.cover_url} aspect-[3/4] flex items-center justify-center text-white relative overflow-hidden cursor-pointer`}>
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Lihat Detail</span>
          </div>
          
          <div className="text-center p-4 z-10">
            <div className="text-5xl mb-2">📚</div>
          </div>

          {/* Badges */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            {ebook.is_bestseller && (
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                🔥
              </span>
            )}
            {ebook.is_new && (
              <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                ✨
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link href={`/shop/${ebook.id}`}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-2 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer min-h-[3rem]">
            {ebook.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-1">{ebook.author}</p>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-3.5 h-3.5 ${i < Math.floor(ebook.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{ebook.rating}</span>
        </div>

        {/* Genre */}
        <div className="flex flex-wrap gap-1 mb-3">
          {ebook.genre.slice(0, 2).map((genre, idx) => (
            <span key={idx} className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-full text-xs font-medium">
              {genre}
            </span>
          ))}
        </div>

        {/* Price */}
        <div className="mb-3">
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
            Rp {ebook.price.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            atau Rp {ebook.subscription_price.toLocaleString('id-ID')}/bln
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={() => addToCart(ebook, 'buy')}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-xl text-sm"
          >
            🛒 Tambah ke Keranjang
          </button>
          <Link
            href={`/shop/${ebook.id}`}
            className="block w-full text-center border-2 border-emerald-600 dark:border-emerald-400 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 font-bold py-2.5 px-4 rounded-xl transition-all text-sm"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </div>
  );
}