"use client";

import { useState } from "react";
import DefaultBookCover from "@/components/books/DefaultBookCover";

interface Ebook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  price: number;
  subscription_price: number;
  cover_url: string;
  cover_image?: string;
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
  const [showPurchaseOptions, setShowPurchaseOptions] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-sm ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ));
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
        <div className="flex gap-6">
          <div className={`w-32 h-48 rounded-lg ${ebook.cover_url} flex items-center justify-center flex-shrink-0`}>
            <span className="text-white text-4xl font-bold">{ebook.title.charAt(0)}</span>
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{ebook.title}</h3>
                <p className="text-gray-600 mb-2">oleh {ebook.author}</p>
                <p className="text-sm text-gray-500">{ebook.publisher}</p>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                {ebook.is_bestseller && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                    BESTSELLER
                  </span>
                )}
                {ebook.is_new && (
                  <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                    BARU
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1">
                {renderStars(ebook.rating)}
                <span className="text-sm text-gray-600 ml-1">({ebook.total_reviews})</span>
              </div>
              <span className="text-sm text-gray-500">{ebook.pages} halaman</span>
              <span className="text-sm text-gray-500">{ebook.language.toUpperCase()}</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {ebook.genre.map((g, index) => (
                <span key={index} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                  {g}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatPrice(ebook.price)}</div>
                <div className="text-sm text-gray-500">atau {formatPrice(ebook.subscription_price)}/bulan</div>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => addToCart(ebook, 'buy')}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  Beli
                </button>
                <button
                  onClick={() => addToCart(ebook, 'subscription')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Berlangganan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group">
      <div className="h-64 relative">
        {ebook.cover_image ? (
          <img 
            src={ebook.cover_image} 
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
        
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {ebook.is_bestseller && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
              BESTSELLER
            </span>
          )}
          {ebook.is_new && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-bold">
              BARU
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">{ebook.title}</h3>
        <p className="text-gray-600 text-sm mb-3">{ebook.author}</p>
        
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            {renderStars(ebook.rating)}
          </div>
          <span className="text-xs text-gray-500">({ebook.total_reviews})</span>
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          {ebook.genre.slice(0, 2).map((g, index) => (
            <span key={index} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
              {g}
            </span>
          ))}
          {ebook.genre.length > 2 && (
            <span className="text-gray-500 text-xs">+{ebook.genre.length - 2}</span>
          )}
        </div>

        <div className="space-y-2">
          <div className="text-xl font-bold text-gray-900">{formatPrice(ebook.price)}</div>
          <div className="text-sm text-gray-500">{formatPrice(ebook.subscription_price)}/bulan</div>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={() => addToCart(ebook, 'buy')}
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            Beli
          </button>
          <button
            onClick={() => addToCart(ebook, 'subscription')}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Berlangganan
          </button>
        </div>
      </div>
    </div>
  );
}