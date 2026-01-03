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

interface FilterSidebarProps {
  selectedFilters: string[];
  setSelectedFilters: (filters: string[]) => void;
  activeFilter: 'all' | 'publisher' | 'genre' | 'author';
  setActiveFilter: (filter: 'all' | 'publisher' | 'genre' | 'author') => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  clearFilters: () => void;
  getFilterOptions: () => string[];
  ebooks: Ebook[];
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
  ebooks
}: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    price: true,
    publisher: false,
    author: false,
    genre: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFilterToggle = (filter: string) => {
    if (selectedFilters.includes(filter)) {
      setSelectedFilters(selectedFilters.filter(f => f !== filter));
    } else {
      setSelectedFilters([...selectedFilters, filter]);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getMaxPrice = () => {
    if (ebooks.length === 0) return 500000;
    return Math.max(...ebooks.map(e => e.price));
  };

  const filterOptions = getFilterOptions();

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Filter</h2>
        <button
          onClick={clearFilters}
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Reset
        </button>
      </div>

      {/* Filter Type Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">Filter Berdasarkan</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'publisher', label: 'Penerbit' },
            { value: 'genre', label: 'Genre' },
            { value: 'author', label: 'Penulis' },
            { value: 'all', label: 'Semua' }
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value as any)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeFilter === filter.value
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Filter Options */}
      {activeFilter !== 'all' && filterOptions.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3 capitalize">
            {activeFilter === 'publisher' ? 'Penerbit' : activeFilter === 'genre' ? 'Genre' : 'Penulis'}
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {filterOptions.map((option) => (
              <label key={option} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
                <input
                  type="checkbox"
                  checked={selectedFilters.includes(option)}
                  onChange={() => handleFilterToggle(option)}
                  className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">{option}</span>
                <span className="text-xs text-gray-500 ml-auto">
                  ({ebooks.filter(e => 
                    activeFilter === 'publisher' ? e.publisher === option :
                    activeFilter === 'genre' ? e.genre.includes(option) :
                    e.author === option
                  ).length})
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-700">Rentang Harga</h3>
          <span className="text-xs text-gray-500">
            {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
          </span>
        </div>
        
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-600">Minimum</label>
            <input
              type="range"
              min="0"
              max={getMaxPrice()}
              value={priceRange[0]}
              onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Maksimum</label>
            <input
              type="range"
              min="0"
              max={getMaxPrice()}
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
        </div>

        {/* Quick Price Filters */}
        <div className="grid grid-cols-2 gap-2 mt-3">
          {[
            { min: 0, max: 50000, label: '< 50K' },
            { min: 50000, max: 100000, label: '50K-100K' },
            { min: 100000, max: 200000, label: '100K-200K' },
            { min: 200000, max: getMaxPrice(), label: '> 200K' }
          ].map((range) => (
            <button
              key={range.label}
              onClick={() => setPriceRange([range.min, range.max])}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded-lg hover:bg-gray-200 transition-colors"
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Special Filters */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Kategori Khusus</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
            <input
              type="checkbox"
              checked={selectedFilters.includes('bestseller')}
              onChange={() => handleFilterToggle('bestseller')}
              className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
            />
            <span className="text-sm text-gray-700">Bestseller</span>
            <span className="text-xs text-gray-500 ml-auto">
              ({ebooks.filter(e => e.is_bestseller).length})
            </span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
            <input
              type="checkbox"
              checked={selectedFilters.includes('new')}
              onChange={() => handleFilterToggle('new')}
              className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
            />
            <span className="text-sm text-gray-700">Baru</span>
            <span className="text-xs text-gray-500 ml-auto">
              ({ebooks.filter(e => e.is_new).length})
            </span>
          </label>
        </div>
      </div>

      {/* Active Filters Display */}
      {selectedFilters.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Filter Aktif</h3>
          <div className="flex flex-wrap gap-2">
            {selectedFilters.map((filter) => (
              <span
                key={filter}
                className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs flex items-center gap-1"
              >
                {filter}
                <button
                  onClick={() => handleFilterToggle(filter)}
                  className="hover:text-emerald-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}