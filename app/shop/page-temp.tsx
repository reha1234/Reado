"use client";

import { useState, useEffect } from "react";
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

type FilterType = 'all' | 'publisher' | 'genre' | 'author';
type SortType = 'popular' | 'newest' | 'price-low' | 'price-high' | 'rating';

export default function ShopPage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [filteredEbooks, setFilteredEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortType>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showFilters, setShowFilters] = useState(false);

  // Mock data
  const mockEbooks: Ebook[] = [
    {
      id: "1",
      title: "Atomic Habits",
      author: "James Clear",
      publisher: "Gramedia Pustaka Utama",
      price: 89000,
      subscription_price: 8900,
      cover_url: "bg-gradient-to-br from-blue-400 to-blue-600",
      rating: 4.8,
      total_reviews: 2453,
      genre: ["Self-Improvement", "Psychology"],
      tags: ["Habits", "Productivity", "Mindset"],
      pages: 320,
      language: "id",
      is_bestseller: true,
      is_new: false,
    },
    {
      id: "2",
      title: "Filosofi Teras",
      author: "Henry Manampiring",
      publisher: "Penerbit Buku Kompas",
      price: 79000,
      subscription_price: 7900,
      cover_url: "bg-gradient-to-br from-emerald-400 to-teal-600",
      rating: 4.6,
      total_reviews: 1834,
      genre: ["Philosophy", "Self-Help"],
      tags: ["Stoicism", "Mental Health"],
      pages: 296,
      language: "id",
      is_bestseller: true,
      is_new: false,
    },
    {
      id: "3",
      title: "Deep Work",
      author: "Cal Newport",
      publisher: "Grand Central Publishing",
      price: 92000,
      subscription_price: 9200,
      cover_url: "bg-gradient-to-br from-indigo-400 to-blue-600",
      rating: 4.7,
      total_reviews: 1256,
      genre: ["Productivity", "Business"],
      tags: ["Focus", "Work"],
      pages: 304,
      language: "id",
      is_bestseller: false,
      is_new: true,
    },
  ];

  const genres = ["Self-Improvement", "Psychology", "Philosophy", "Business", "Productivity"];
  const publishers = ["Gramedia Pustaka Utama", "Penerbit Buku Kompas", "Grand Central Publishing"];
  const authors = ["James Clear", "Henry Manampiring", "Cal Newport"];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setEbooks(mockEbooks);
      setFilteredEbooks(mockEbooks);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let result = [...ebooks];

    // Search filter
    if (searchQuery) {
      result = result.filter(
        (ebook) =>
          ebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Genre filter
    if (selectedFilters.length > 0 && activeFilter === 'genre') {
      result = result.filter((ebook) =>
        ebook.genre.some((g) => selectedFilters.includes(g))
      );
    }

    // Price filter
    result = result.filter(
      (ebook) =>
        ebook.price >= priceRange[0] && ebook.price <= priceRange[1]
    );

    // Sort
    switch (sortBy) {
      case 'popular':
        result.sort((a, b) => b.total_reviews - a.total_reviews);
        break;
      case 'newest':
        result.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
        break;
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    setFilteredEbooks(result);
  }, [searchQuery, selectedFilters, activeFilter, priceRange, sortBy, ebooks]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedFilters([]);
    setActiveFilter('all');
    setPriceRange([0, 500000]);
    setSortBy('popular');
  };

  const getFilterOptions = () => {
    if (activeFilter === 'publisher') return publishers;
    if (activeFilter === 'genre') return genres;
    if (activeFilter === 'author') return authors;
    return [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-emerald-100/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl rotate-45 flex items-center justify-center shadow-lg shadow-emerald-200">
                    <svg className="w-7 h-7 text-white -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-pulse"></div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Reado
                </span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link href="/shop" className="text-emerald-600 font-semibold border-b-2 border-emerald-600">
                  Toko
                </Link>
                <Link href="/categories" className="text-gray-700 hover:text-emerald-600 font-semibold transition-colors">
                  Kategori
                </Link>
                <Link href="/dashboard" className="text-gray-700 hover:text-emerald-600 font-semibold transition-colors">
                  Dashboard
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/cart" className="relative p-2.5 text-gray-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">0</span>
              </Link>
              <Link
                href="/auth/login"
                className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-6 py-2.5 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
              >
                Masuk
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Temukan E-Book Impian Anda
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Jelajahi ribuan e-book berkualitas dari penulis terbaik
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari judul buku, penulis, atau genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-6 py-4 pr-12 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-white/30"
              />
              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Filter</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Reset
                </button>
              </div>

              {/* Filter Type Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter Berdasarkan
                </label>
                <select
                  value={activeFilter}
                  onChange={(e) => {
                    setActiveFilter(e.target.value as FilterType);
                    setSelectedFilters([]);
                  }}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="all">Semua</option>
                  <option value="genre">Genre</option>
                  <option value="publisher">Penerbit</option>
                  <option value="author">Penulis</option>
                </select>
              </div>

              {/* Dynamic Filter Options */}
              {activeFilter !== 'all' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {activeFilter === 'genre' ? 'Genre' : activeFilter === 'publisher' ? 'Penerbit' : 'Penulis'}
                  </label>
                  <div className="space-y-2">
                    {getFilterOptions().map((option) => (
                      <label key={option} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedFilters.includes(option)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFilters([...selectedFilters, option]);
                            } else {
                              setSelectedFilters(selectedFilters.filter((f) => f !== option));
                            }
                          }}
                          className="w-4 h-4 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500"
                        />
                        <span className="text-sm text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rentang Harga
                </label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="Min"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urutkan
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="popular">Terpopuler</option>
                  <option value="newest">Terbaru</option>
                  <option value="price-low">Harga Terendah</option>
                  <option value="price-high">Harga Tertinggi</option>
                  <option value="rating">Rating Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-gray-600">
                    Menampilkan <span className="font-bold text-gray-900">{filteredEbooks.length}</span> e-book
                  </span>
                  {selectedFilters.length > 0 && (
                    <div className="flex items-center gap-2">
                      {selectedFilters.map((filter) => (
                        <span
                          key={filter}
                          className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {filter}
                          <button
                            onClick={() => setSelectedFilters(selectedFilters.filter((f) => f !== filter))}
                            className="ml-2 text-emerald-500 hover:text-emerald-700"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* View Mode Toggle */}
                <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === 'grid'
                        ? 'bg-white shadow-md text-emerald-600'
                        : 'text-gray-500'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${
                      viewMode === 'list'
                        ? 'bg-white shadow-md text-emerald-600'
                        : 'text-gray-500'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center py-20">
                <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            {/* Products Grid View */}
            {!loading && viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredEbooks.map((ebook) => (
                  <div
                    key={ebook.id}
                    className="group bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden hover:shadow-2xl transition-all duration-300"
                  >
                    {/* Cover Image */}
                    <div className="relative aspect-[2/3] overflow-hidden">
                      <div className={`w-full h-full ${ebook.cover_url}`}></div>
                      
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {ebook.is_bestseller && (
                          <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            🔥 BEST
                          </span>
                        )}
                        {ebook.is_new && (
                          <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            ✨ NEW
                          </span>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <Link
                          href={`/cart/${ebook.id}`}
                          className="bg-white text-gray-900 font-bold px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all"
                        >
                          Lihat Detail
                        </Link>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-5">
                      {/* Genre Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {ebook.genre.slice(0, 2).map((genre) => (
                          <span
                            key={genre}
                            className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg font-medium"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>

                      {/* Title & Author */}
                      <h3 className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {ebook.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">{ebook.author}</p>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="font-bold text-gray-900">{ebook.rating}</span>
                        </div>
                        <span className="text-xs text-gray-500">({ebook.total_reviews} ulasan)</span>
                      </div>

                      {/* Prices */}
                      <div className="space-y-3 mb-4">
                        {/* Buy Option */}
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-3 border-2 border-emerald-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                              </svg>
                              BELI & DOWNLOAD
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-emerald-700">
                              Rp {ebook.price.toLocaleString('id-ID')}
                            </span>
                          </div>
                          <p className="text-xs text-emerald-600 mt-1">Milik selamanya + Download</p>
                        </div>

                        {/* Subscription Option */}
                        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-3 border-2 border-amber-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                              </svg>
                              BACA BULANAN
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-amber-700">
                              Rp {ebook.subscription_price.toLocaleString('id-ID')}
                            </span>
                            <span className="text-sm text-amber-600">/bulan</span>
                          </div>
                          <p className="text-xs text-amber-600 mt-1">Baca online tanpa batas</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl">
                          + Keranjang
                        </button>
                        <button className="px-4 bg-white border-2 border-emerald-600 text-emerald-600 font-bold rounded-xl hover:bg-emerald-50 transition-all">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredEbooks.length === 0 && (
              <div className="text-center py-20">
                <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-8">
                  <span className="text-6xl">🔍</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Tidak Ada Hasil
                </h3>
                <p className="text-gray-600 mb-6">
                  Coba ubah filter atau kata kunci pencarian Anda
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-8 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
                >
                  Reset Semua Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
