"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/shop/ProductCard";
import FilterSidebar from "@/components/shop/FilterSidebar";
import Navbar from "@/components/layout/Navbar";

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
  const [darkMode, setDarkMode] = useState(false);

  // Check for saved dark mode preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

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
      rating: 4.9,
      total_reviews: 3891,
      genre: ["Philosophy", "Self-Help"],
      tags: ["Stoicism", "Mental Health", "Indonesia"],
      pages: 296,
      language: "id",
      is_bestseller: true,
      is_new: false,
    },
    {
      id: "3",
      title: "Sapiens",
      author: "Yuval Noah Harari",
      publisher: "Penguin Books",
      price: 125000,
      subscription_price: 12500,
      cover_url: "bg-gradient-to-br from-orange-400 to-red-500",
      rating: 4.7,
      total_reviews: 5672,
      genre: ["History", "Science"],
      tags: ["Anthropology", "Evolution", "Society"],
      pages: 512,
      language: "id",
      is_bestseller: true,
      is_new: false,
    },
  ];

  // Fetch data
  const fetchEbooks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ebooks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching ebooks:', error);
        setEbooks(mockEbooks);
        setFilteredEbooks(mockEbooks);
      } else {
        setEbooks(data || []);
        setFilteredEbooks(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      setEbooks(mockEbooks);
      setFilteredEbooks(mockEbooks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEbooks();
  }, []);

  // Filter logic
  useEffect(() => {
    let result = [...ebooks];

    if (searchQuery) {
      result = result.filter(ebook =>
        ebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ebook.author.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedFilters.length > 0) {
      result = result.filter(ebook => {
        if (activeFilter === 'publisher') return selectedFilters.includes(ebook.publisher);
        if (activeFilter === 'genre') return ebook.genre.some(g => selectedFilters.includes(g));
        if (activeFilter === 'author') return selectedFilters.includes(ebook.author);
        return true;
      });
    }

    result = result.filter(ebook => 
      ebook.price >= priceRange[0] && ebook.price <= priceRange[1]
    );

    switch (sortBy) {
      case 'newest':
        result = result.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
        break;
      case 'price-low':
        result = result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result = result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result = result.sort((a, b) => b.total_reviews - a.total_reviews);
    }

    setFilteredEbooks(result);
  }, [searchQuery, selectedFilters, activeFilter, sortBy, priceRange, ebooks]);

  const getFilterOptions = () => {
    if (activeFilter === 'publisher') return Array.from(new Set(ebooks.map(e => e.publisher)));
    if (activeFilter === 'genre') return Array.from(new Set(ebooks.flatMap(e => e.genre)));
    if (activeFilter === 'author') return Array.from(new Set(ebooks.map(e => e.author)));
    return [];
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedFilters([]);
    setActiveFilter('all');
    setPriceRange([0, 500000]);
    setSortBy('popular');
  };

  const addToCart = async (ebook: Ebook, purchaseType: 'buy' | 'subscription') => {
    try {
      const cartItem = {
        ebook_id: ebook.id,
        title: ebook.title,
        author: ebook.author,
        cover_url: ebook.cover_url,
        price: purchaseType === 'buy' ? ebook.price : ebook.subscription_price,
        purchase_type: purchaseType,
        quantity: 1
      };

      const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
      const updatedCart = [...existingCart, cartItem];
      localStorage.setItem('cart', JSON.stringify(updatedCart));

      // Trigger custom event for real-time cart updates
      window.dispatchEvent(new Event('cartUpdated'));

      alert(`${ebook.title} ditambahkan ke keranjang!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Gagal menambahkan ke keranjang');
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode
        ? "bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900"
        : "bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100"
    }`}>
      <Navbar showSearch={true} showHero={true} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <FilterSidebar
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
              activeFilter={activeFilter}
              setActiveFilter={setActiveFilter}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              clearFilters={clearFilters}
              getFilterOptions={getFilterOptions}
              ebooks={ebooks}
            />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  Menampilkan <span className="font-bold text-gray-900">{filteredEbooks.length}</span> dari <span className="font-bold">{ebooks.length}</span> produk
                </span>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  className="flex-1 sm:flex-initial px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-sm bg-white"
                >
                  <option value="popular">🔥 Terpopuler</option>
                  <option value="newest">✨ Terbaru</option>
                  <option value="price-low">💰 Termurah</option>
                  <option value="price-high">💎 Termahal</option>
                  <option value="rating">⭐ Rating Tertinggi</option>
                  <option value="alphabetical">A-Z</option>
                </select>

                <div className="hidden sm:flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-md text-emerald-600' : 'text-gray-500'}`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-md text-emerald-600' : 'text-gray-500'}`}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600 font-medium">Memuat produk...</p>
                </div>
              </div>
            )}

            {/* Products Grid View */}
            {!loading && viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredEbooks.map((ebook) => (
                  <ProductCard 
                    key={ebook.id} 
                    ebook={ebook} 
                    viewMode="grid" 
                    addToCart={addToCart} 
                  />
                ))}
              </div>
            )}

            {/* Products List View */}
            {!loading && viewMode === 'list' && (
              <div className="space-y-4">
                {filteredEbooks.map((ebook) => (
                  <ProductCard 
                    key={ebook.id} 
                    ebook={ebook} 
                    viewMode="list" 
                    addToCart={addToCart} 
                  />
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
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
