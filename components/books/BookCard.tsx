"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { useRouter } from "next/navigation";
import { CartItem } from "@/lib/services/cart.service";
import DefaultBookCover from "@/components/books/DefaultBookCover";
import { Book } from "@/types/book";

interface BookCardProps {
  book: Book;
  viewMode: "grid" | "list";
  wishlist: string[];
  cartItems: CartItem[];
  onWishlistToggle: (bookId: string, e: React.MouseEvent) => void;
  onCartToggle: (book: Book, e: React.MouseEvent) => void;
}

export default function BookCard({
  book,
  viewMode,
  wishlist,
  cartItems,
  onWishlistToggle,
  onCartToggle,
}: BookCardProps) {
  const { darkMode } = useTheme();
  const router = useRouter();

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${
              i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  const handleBookClick = () => {
    router.push(`/books/${book.id}`);
  };

  return (
    <div
      onClick={handleBookClick}
      className={`backdrop-blur-xl rounded-3xl shadow-lg border overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
        viewMode === "list" ? "flex flex-col md:flex-row" : ""
      } ${
        darkMode
          ? "bg-stone-800/80 border-stone-700"
          : "bg-white/80 border-white/50"
      }`}
    >
      {/* Cover */}
      <div
        className={`relative ${
          viewMode === "list"
            ? "md:w-48 md:flex-shrink-0 aspect-[3/4]"
            : "aspect-[3/4]"
        }`}
      >
        {(book as any).cover_image ? (
          <img
            src={(book as any).cover_image}
            alt={book.title}
            className="w-full h-full object-cover rounded-xl"
          />
        ) : (
          <DefaultBookCover
            title={book.title}
            author={book.author}
            className="w-full h-full rounded-xl"
            size={viewMode === "list" ? "sm" : "md"}
          />
        )}

        {/* Action Buttons on Cover */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          <button
            onClick={(e) => onWishlistToggle(book.id, e)}
            className={`p-2 rounded-full transition-all shadow-lg ${
              wishlist.includes(book.id)
                ? "bg-red-500 text-white"
                : "bg-white/90 backdrop-blur text-gray-600 hover:bg-white"
            }`}
            title="Tambah ke wishlist"
          >
            <svg
              className="w-5 h-5"
              fill={wishlist.includes(book.id) ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
          <button
            onClick={(e) => onCartToggle(book, e)}
            className={`p-2 rounded-full transition-all shadow-lg ${
              cartItems.some((item) => item.ebook_id === book.id)
                ? "bg-emerald-600 text-white"
                : "bg-white/90 backdrop-blur text-gray-600 hover:bg-white"
            }`}
            title={
              cartItems.some((item) => item.ebook_id === book.id)
                ? "Hapus dari keranjang"
                : "Tambah ke keranjang"
            }
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </button>
        </div>

        {/* Badges */}
        {book.is_bestseller && (
          <div className="absolute top-3 left-3 z-10 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">
            BESTSELLER
          </div>
        )}
        {book.is_new && (
          <div className="absolute bottom-3 left-3 z-10 bg-emerald-400 text-emerald-900 text-xs font-bold px-3 py-1 rounded-full">
            BARU
          </div>
        )}
      </div>

      {/* Content */}
      <div
        className={`p-4 flex-1 ${
          darkMode ? "text-stone-100" : "text-gray-900"
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <h3
            className={`text-lg font-bold line-clamp-2 ${
              darkMode ? "text-stone-100" : "text-gray-900"
            }`}
          >
            {book.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {renderStars(book.rating)}
          <span className="text-sm text-gray-500">({book.total_reviews})</span>
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{book.author}</p>

        <div className="flex flex-wrap gap-1 mb-3">
          {book.genre.slice(0, 2).map((g, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
            >
              {g}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div
              className={`text-lg font-bold ${
                darkMode ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              Rp {book.price.toLocaleString("id-ID")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
