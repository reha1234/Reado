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
  description?: string;
  publication_date?: string;
  isbn?: string;
}

interface ProductCardProps {
  ebook: Ebook;
  viewMode: 'grid' | 'list';
  addToCart: (ebook: Ebook, purchaseType: 'buy' | 'subscription') => void;
  toggleWishlist: (ebookId: string) => void;
  isInWishlist: boolean;
}

export default function ProductCard({ ebook, viewMode, addToCart, toggleWishlist, isInWishlist }: ProductCardProps) {
  if (viewMode === 'list') {
    return (
      <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 hover:shadow-2xl transition-all duration-300 dark:bg-gray-800/90 dark:border-gray-700">
        <div className="flex gap-4 items-center">
          {/* Cover Image */}
          <Link href={`/books/${ebook.id}`} className="flex-shrink-0">
            <div className={`${ebook.cover_url} w-20 h-28 rounded-xl shadow-lg flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform`}>
              <span className="text-3xl">📚</span>
            </div>
          </Link>

          {/* Info - Simplified */}
          <div className="flex-1">
            <Link href={`/books/${ebook.id}`}>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer line-clamp-2">
                {ebook.title}
              </h3>
            </Link>

            {/* Rating */}
            <div className="flex items-center gap-2">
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
          </div>

          {/* Badges */}
          <div className="flex flex-col gap-2">
            {ebook.is_bestseller && (
              <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md whitespace-nowrap">
                🔥
              </span>
            )}
            {ebook.is_new && (
              <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md whitespace-nowrap">
                ✨
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(ebook.id);
            }}
            className={`p-2 rounded-lg transition-all ${
              isInWishlist
                ? 'bg-red-100 text-red-600 hover:bg-red-200'
                : 'bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-red-500'
            }`}
            title={isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
          >
            <svg className="w-5 h-5" fill={isInWishlist ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Grid View - Simplified
  return (
    <div className="group bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden hover:shadow-2xl transition-all duration-300 dark:bg-gray-800/90 dark:border-gray-700">
      {/* Cover Image */}
      <Link href={`/books/${ebook.id}`} className="relative block">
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
            {/* Wishlist Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(ebook.id);
              }}
              className={`p-2 rounded-full transition-all ${
                isInWishlist
                  ? 'bg-red-100 text-red-600 hover:bg-red-200 shadow-lg'
                  : 'bg-white/90 text-gray-400 hover:bg-white hover:text-red-500 shadow-lg'
              }`}
              title={isInWishlist ? "Hapus dari Wishlist" : "Tambah ke Wishlist"}
            >
              <svg className="w-4 h-4" fill={isInWishlist ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
            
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

      {/* Content - Simplified */}
      <div className="p-4">
        <Link href={`/books/${ebook.id}`}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer">
            {ebook.title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2">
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
      </div>
    </div>
  );
}
