"use client";

import { useState } from "react";

interface Book {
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

interface FilterSidebarProps {
  selectedFilters: string[];
  setSelectedFilters: (filters: string[]) => void;
  activeFilter: 'all' | 'publisher' | 'genre' | 'author';
  setActiveFilter: (filter: 'all' | 'publisher' | 'genre' | 'author') => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  clearFilters: () => void;
  getFilterOptions: () => string[];
  books: Book[];
}

export default function FilterSidebar({
  selectedFilters,
  setSelectedFilters,
  activeFilter,
  setActiveFilter,
  priceRange,
  setPriceRange,
  clearFilters,
  getFilterOptions,
  books
}: FilterSidebarProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getMaxPrice = () => {
    if (books.length === 0) return 500000;
    return Math.max(...books.map(e => e.price));
  };

  const handleFilterToggle = (filter: string) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter(f => f !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

  const filterOptions = getFilterOptions();

  // Get unique publishers, genres, authors for counts
  const getFilterCounts = () => {
    const counts = {
      publisher: {} as Record<string, number>,
      genre: {} as Record<string, number>,
      author: {} as Record<string, number>,
      special: {
        bestseller: books.filter(b => b.is_bestseller).length,
        new: books.filter(b => b.is_new).length
      }
    };

    books.forEach(book => {
      // Publisher counts
      counts.publisher[book.publisher] = (counts.publisher[book.publisher] || 0) + 1;
      
      // Author counts
      counts.author[book.author] = (counts.author[book.author] || 0) + 1;
      
      // Genre counts
      book.genre.forEach(g => {
        counts.genre[g] = (counts.genre[g] || 0) + 1;
      });
    });

    return counts;
  };

  const filterCounts = getFilterCounts();

  return (
    <div className="sticky top-24 bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Filter Buku
        </h3>
        {(selectedFilters.length > 0 || priceRange[0] > 0 || priceRange[1] < 500000) && (
          <button
            onClick={clearFilters}
            className="text-sm text-red-600 hover:text-red-700 font-semibold"
          >
            Reset
          </button>
        )}
      </div>

      {/* Filter Type Selection */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Filter Berdasarkan:</h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-3 rounded-xl font-semibold transition-all ${
              activeFilter === 'all'
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-lg'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            🌐 Semua
          </button>
          <button
            onClick={() => setActiveFilter('publisher')}
            className={`px-4 py-3 rounded-xl font-semibold transition-all ${
              activeFilter === 'publisher'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            🏢 Penerbit
          </button>
          <button
            onClick={() => setActiveFilter('genre')}
            className={`px-4 py-3 rounded-xl font-semibold transition-all ${
              activeFilter === 'genre'
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-lg'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            📚 Genre
          </button>
          <button
            onClick={() => setActiveFilter('author')}
            className={`px-4 py-3 rounded-xl font-semibold transition-all ${
              activeFilter === 'author'
                ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-lg'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            ✍️ Penulis
          </button>
        </div>
      </div>

      {/* Filter Options */}
      {activeFilter !== 'all' && filterOptions.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">
            Pilih {activeFilter === 'publisher' ? 'Penerbit' : activeFilter === 'genre' ? 'Genre' : 'Penulis'}:
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
            {filterOptions.map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50 cursor-pointer transition-all group"
              >
                <input
                  type="checkbox"
                  checked={selectedFilters.includes(option)}
                  onChange={() => handleFilterToggle(option)}
                  className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-gray-700 group-hover:text-emerald-700 font-medium truncate">
                    {option}
                  </span>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0">
                  {activeFilter === 'publisher' 
                    ? filterCounts.publisher[option] || 0
                    : activeFilter === 'genre'
                    ? filterCounts.genre[option] || 0
                    : filterCounts.author[option] || 0}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-gray-900">Rentang Harga:</h4>
        </div>
        
        <div className="space-y-4">
          {/* Current Range Display */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="text-center">
              <div className="text-xs text-gray-600 mb-1">Harga Terpilih</div>
              <div className="text-lg font-bold text-emerald-700">
                {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
              </div>
            </div>
          </div>

          {/* Maximum Price Slider */}
          <div>
            <label className="block text-xs text-gray-600 mb-2">
              Maksimum: {formatPrice(priceRange[1])}
            </label>
            <input
              type="range"
              min="0"
              max={getMaxPrice()}
              step="10000"
              value={priceRange[1]}
              onChange={(e) => {
                const newMax = parseInt(e.target.value);
                if (newMax < priceRange[0]) {
                  setPriceRange([newMax, newMax]);
                } else {
                  setPriceRange([priceRange[0], newMax]);
                }
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-600 [&::-webkit-slider-thumb]:shadow-md"
            />
            <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
              <span>Rp 0</span>
              <span>{formatPrice(getMaxPrice())}</span>
            </div>
          </div>
          
          {/* Quick Price Filters */}
          <div>
            <div className="text-xs text-gray-600 mb-2">Filter Cepat:</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { min: 0, max: 50000, label: '< 50K' },
                { min: 50000, max: 100000, label: '50K-100K' },
                { min: 100000, max: 200000, label: '100K-200K' },
                { min: 200000, max: getMaxPrice(), label: '> 200K' }
              ].map((range) => (
                <button
                  key={range.label}
                  onClick={() => setPriceRange([range.min, range.max])}
                  className={`px-3 py-2 text-sm rounded-lg transition-all ${
                    priceRange[0] === range.min && priceRange[1] === range.max
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-300 font-semibold'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Special Filters */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Kategori Spesial:</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-3 rounded-xl hover:bg-amber-50 cursor-pointer transition-all group">
            <input
              type="checkbox"
              checked={selectedFilters.includes('bestseller')}
              onChange={() => handleFilterToggle('bestseller')}
              className="w-5 h-5 text-amber-600 border-2 border-gray-300 rounded focus:ring-amber-500 focus:ring-2 cursor-pointer"
            />
            <div className="flex-1">
              <span className="text-sm text-gray-700 group-hover:text-amber-700 font-medium">
                Buku Bestseller
              </span>
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0">
              ({filterCounts.special.bestseller})
            </span>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50 cursor-pointer transition-all group">
            <input
              type="checkbox"
              checked={selectedFilters.includes('new')}
              onChange={() => handleFilterToggle('new')}
              className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2 cursor-pointer"
            />
            <div className="flex-1">
              <span className="text-sm text-gray-700 group-hover:text-emerald-700 font-medium">
                Buku Baru
              </span>
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0">
              ({filterCounts.special.new})
            </span>
          </label>
        </div>
      </div>

      {/* Active Filters Display */}
      {selectedFilters.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-semibold text-gray-900 mb-3">Filter Aktif:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedFilters.map((filter) => (
              <span
                key={filter}
                className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full text-sm font-medium"
              >
                {filter}
                <button
                  onClick={() => handleFilterToggle(filter)}
                  className="hover:text-emerald-900"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}