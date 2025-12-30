"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import Image from "next/image";

interface Ebook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  price: number;
  rental_price?: number;
  cover_url: string;
  genre: string[];
  tags: string[];
  rating: number;
  total_views: number;
  total_likes: number;
  total_sales: number;
  is_rental_available: boolean;
  is_purchase_available: boolean;
  discount_percentage?: number;
  created_at: string;
}

type FilterType = "all" | "publisher" | "genre" | "author";
type SortType =
  | "trending-day"
  | "trending-week"
  | "trending-month"
  | "best-seller"
  | "newest"
  | "discount";

export default function ShopPage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [filteredEbooks, setFilteredEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [selectedPublisher, setSelectedPublisher] = useState<string[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string[]>([]);
  const [selectedAuthor, setSelectedAuthor] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortType>("trending-day");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);

  // Filter options
  const [publishers, setPublishers] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);

  // Cart & Wishlist
  const [cart, setCart] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    fetchEbooks();
    loadUserPreferences();
  }, []);

  useEffect(() => {
    filterAndSortEbooks();
  }, [
    searchQuery,
    filterType,
    selectedPublisher,
    selectedGenre,
    selectedAuthor,
    sortBy,
    priceRange,
    ebooks,
  ]);

  const fetchEbooks = async () => {
    try {
      // Mock data - nanti ganti dengan query Supabase
      const mockEbooks: Ebook[] = [
        {
          id: "1",
          title: "Atomic Habits",
          author: "James Clear",
          publisher: "Gramedia",
          price: 89000,
          rental_price: 15000,
          cover_url: "",
          genre: ["Self-Help", "Psychology"],
          tags: ["habits", "productivity", "self-improvement"],
          rating: 4.8,
          total_views: 15420,
          total_likes: 2341,
          total_sales: 892,
          is_rental_available: true,
          is_purchase_available: true,
          discount_percentage: 15,
          created_at: "2024-01-15",
        },
        {
          id: "2",
          title: "Filosofi Teras",
          author: "Henry Manampiring",
          publisher: "Penerbit Buku Kompas",
          price: 79000,
          rental_price: 12000,
          cover_url: "",
          genre: ["Philosophy", "Self-Help"],
          tags: ["stoicism", "philosophy", "wisdom"],
          rating: 4.9,
          total_views: 23100,
          total_likes: 3456,
          total_sales: 1234,
          is_rental_available: true,
          is_purchase_available: true,
          created_at: "2024-02-20",
        },
        // Add more mock data...
      ];

      setEbooks(mockEbooks);

      // Extract unique publishers, genres, authors
      const uniquePublishers = [...new Set(mockEbooks.map((e) => e.publisher))];
      const uniqueGenres = [...new Set(mockEbooks.flatMap((e) => e.genre))];
      const uniqueAuthors = [...new Set(mockEbooks.map((e) => e.author))];

      setPublishers(uniquePublishers);
      setGenres(uniqueGenres);
      setAuthors(uniqueAuthors);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching ebooks:", error);
      setLoading(false);
    }
  };

  const loadUserPreferences = () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") setDarkMode(true);

    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedWishlist = localStorage.getItem("wishlist");
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
  };

  const filterAndSortEbooks = () => {
    let filtered = [...ebooks];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (ebook) =>
          ebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.tags.some((tag) =>
            tag.toLowerCase().includes(searchQuery.toLowerCase())
          )
      );
    }

    // Publisher filter
    if (selectedPublisher.length > 0) {
      filtered = filtered.filter((ebook) =>
        selectedPublisher.includes(ebook.publisher)
      );
    }

    // Genre filter
    if (selectedGenre.length > 0) {
      filtered = filtered.filter((ebook) =>
        ebook.genre.some((g) => selectedGenre.includes(g))
      );
    }

    // Author filter
    if (selectedAuthor.length > 0) {
      filtered = filtered.filter((ebook) =>
        selectedAuthor.includes(ebook.author)
      );
    }

    // Price filter
    filtered = filtered.filter(
      (ebook) => ebook.price >= priceRange[0] && ebook.price <= priceRange[1]
    );

    // Sort
    switch (sortBy) {
      case "trending-day":
        filtered.sort((a, b) => b.total_views - a.total_views);
        break;
      case "trending-week":
        filtered.sort(
          (a, b) =>
            b.total_views + b.total_likes - (a.total_views + a.total_likes)
        );
        break;
      case "trending-month":
        filtered.sort(
          (a, b) =>
            b.total_views +
            b.total_likes +
            b.total_sales * 10 -
            (a.total_views + a.total_likes + a.total_sales * 10)
        );
        break;
      case "best-seller":
        filtered.sort((a, b) => b.total_sales - a.total_sales);
        break;
      case "newest":
        filtered.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case "discount":
        filtered.sort(
          (a, b) => (b.discount_percentage || 0) - (a.discount_percentage || 0)
        );
        break;
    }

    setFilteredEbooks(filtered);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    localStorage.setItem("theme", !darkMode ? "dark" : "light");
  };

  const toggleCart = (ebookId: string) => {
    const newCart = cart.includes(ebookId)
      ? cart.filter((id) => id !== ebookId)
      : [...cart, ebookId];
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const toggleWishlist = (ebookId: string) => {
    const newWishlist = wishlist.includes(ebookId)
      ? wishlist.filter((id) => id !== ebookId)
      : [...wishlist, ebookId];
    setWishlist(newWishlist);
    localStorage.setItem("wishlist", JSON.stringify(newWishlist));
    
    // Dispatch custom event for real-time updates
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const toggleFilter = (type: FilterType, value: string) => {
    switch (type) {
      case "publisher":
        setSelectedPublisher((prev) =>
          prev.includes(value)
            ? prev.filter((p) => p !== value)
            : [...prev, value]
        );
        break;
      case "genre":
        setSelectedGenre((prev) =>
          prev.includes(value)
            ? prev.filter((g) => g !== value)
            : [...prev, value]
        );
        break;
      case "author":
        setSelectedAuthor((prev) =>
          prev.includes(value)
            ? prev.filter((a) => a !== value)
            : [...prev, value]
        );
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-amber-50 to-stone-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-gray-600 font-medium">Memuat katalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900"
          : "bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100"
      }`}
    >
      {/* Navbar */}
      <nav
        className={`sticky top-0 z-50 backdrop-blur-xl border-b shadow-sm transition-colors ${
          darkMode
            ? "bg-stone-900/70 border-stone-700"
            : "bg-white/70 border-emerald-100/50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl rotate-45 flex items-center justify-center shadow-lg shadow-emerald-200">
                  <svg
                    className="w-7 h-7 text-white -rotate-45"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
              </div>
              <span
                className={`text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent`}
              >
                Reado
              </span>
            </Link>

            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-3 rounded-xl transition-all ${
                  darkMode
                    ? "bg-amber-500 hover:bg-amber-600 text-white"
                    : "bg-stone-700 hover:bg-stone-800 text-amber-300"
                }`}
              >
                {darkMode ? (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                  </svg>
                )}
              </button>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative p-3 hover:bg-pink-50 dark:hover:bg-pink-900/20 rounded-xl transition-all"
              >
                <svg
                  className={`w-6 h-6 ${
                    darkMode ? "text-pink-400" : "text-pink-600"
                  }`}
                  fill="none"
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
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative p-3 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all"
              >
                <svg
                  className={`w-6 h-6 ${
                    darkMode ? "text-emerald-400" : "text-emerald-600"
                  }`}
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
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {cart.length}
                  </span>
                )}
              </Link>

              <Link
                href="/dashboard"
                className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, penulis, penerbit, atau tag..."
              className={`w-full pl-14 pr-4 py-4 rounded-2xl border-2 focus:ring-4 transition-all text-lg ${
                darkMode
                  ? "bg-stone-800 border-stone-700 text-white placeholder-stone-400 focus:border-emerald-500 focus:ring-emerald-900/50"
                  : "bg-white border-emerald-200 focus:border-emerald-400 focus:ring-emerald-100"
              }`}
            />
            <svg
              className={`absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 ${
                darkMode ? "text-emerald-400" : "text-emerald-500"
              }`}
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

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div
              className={`rounded-2xl p-6 sticky top-28 ${
                darkMode
                  ? "bg-stone-800/50 backdrop-blur-xl border border-stone-700"
                  : "bg-white/80 backdrop-blur-xl border border-white/50 shadow-xl"
              }`}
            >
              <h3
                className={`text-xl font-bold mb-6 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Filter
              </h3>

              {/* Filter Type Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
                {[
                  { type: "all" as FilterType, label: "Semua", icon: "🌐" },
                  {
                    type: "publisher" as FilterType,
                    label: "Penerbit",
                    icon: "🏢",
                  },
                  { type: "genre" as FilterType, label: "Genre", icon: "📚" },
                  {
                    type: "author" as FilterType,
                    label: "Penulis",
                    icon: "✍️",
                  },
                ].map((filter) => (
                  <button
                    key={filter.type}
                    onClick={() => setFilterType(filter.type)}
                    className={`flex-shrink-0 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
                      filterType === filter.type
                        ? darkMode
                          ? "bg-emerald-600 text-white"
                          : "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg"
                        : darkMode
                        ? "bg-stone-700 text-stone-300 hover:bg-stone-600"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    <span className="mr-1">{filter.icon}</span>
                    {filter.label}
                  </button>
                ))}
              </div>

              {/* Filter Options */}
              <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin">
                {filterType === "publisher" &&
                  publishers.map((publisher) => (
                    <label
                      key={publisher}
                      className="flex items-center cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPublisher.includes(publisher)}
                        onChange={() => toggleFilter("publisher", publisher)}
                        className="w-5 h-5 text-emerald-600 border-2 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                      <span
                        className={`ml-3 group-hover:text-emerald-600 transition-colors ${
                          darkMode ? "text-stone-300" : "text-gray-700"
                        }`}
                      >
                        {publisher}
                      </span>
                    </label>
                  ))}

                {filterType === "genre" &&
                  genres.map((genre) => (
                    <label
                      key={genre}
                      className="flex items-center cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGenre.includes(genre)}
                        onChange={() => toggleFilter("genre", genre)}
                        className="w-5 h-5 text-emerald-600 border-2 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                      <span
                        className={`ml-3 group-hover:text-emerald-600 transition-colors ${
                          darkMode ? "text-stone-300" : "text-gray-700"
                        }`}
                      >
                        {genre}
                      </span>
                    </label>
                  ))}

                {filterType === "author" &&
                  authors.map((author) => (
                    <label
                      key={author}
                      className="flex items-center cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAuthor.includes(author)}
                        onChange={() => toggleFilter("author", author)}
                        className="w-5 h-5 text-emerald-600 border-2 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                      <span
                        className={`ml-3 group-hover:text-emerald-600 transition-colors ${
                          darkMode ? "text-stone-300" : "text-gray-700"
                        }`}
                      >
                        {author}
                      </span>
                    </label>
                  ))}
              </div>

              {/* Price Range */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-stone-700">
                <h4
                  className={`font-bold mb-4 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Rentang Harga
                </h4>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="500000"
                    step="10000"
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([priceRange[0], parseInt(e.target.value)])
                    }
                    className="w-full accent-emerald-600"
                  />
                  <div
                    className={`flex justify-between text-sm ${
                      darkMode ? "text-stone-400" : "text-gray-600"
                    }`}
                  >
                    <span>Rp {priceRange[0].toLocaleString("id-ID")}</span>
                    <span>Rp {priceRange[1].toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>

              {/* Clear Filters */}
              <button
                onClick={() => {
                  setSelectedPublisher([]);
                  setSelectedGenre([]);
                  setSelectedAuthor([]);
                  setSearchQuery("");
                  setPriceRange([0, 500000]);
                }}
                className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all ${
                  darkMode
                    ? "bg-stone-700 text-white hover:bg-stone-600"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                Reset Filter
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Sort Options */}
            <div className="flex flex-wrap gap-3 mb-8">
              {[
                {
                  value: "trending-day" as SortType,
                  label: "🔥 Trending Hari Ini",
                  color: "from-red-500 to-orange-500",
                },
                {
                  value: "trending-week" as SortType,
                  label: "📈 Trending Minggu Ini",
                  color: "from-orange-500 to-amber-500",
                },
                {
                  value: "trending-month" as SortType,
                  label: "⭐ Trending Bulan Ini",
                  color: "from-amber-500 to-yellow-500",
                },
                {
                  value: "best-seller" as SortType,
                  label: "👑 Best Seller",
                  color: "from-purple-500 to-pink-500",
                },
                {
                  value: "newest" as SortType,
                  label: "🆕 Terbaru",
                  color: "from-emerald-500 to-teal-500",
                },
                {
                  value: "discount" as SortType,
                  label: "💰 Diskon",
                  color: "from-blue-500 to-cyan-500",
                },
              ].map((sort) => (
                <button
                  key={sort.value}
                  onClick={() => setSortBy(sort.value)}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                    sortBy === sort.value
                      ? `bg-gradient-to-r ${sort.color} text-white shadow-lg scale-105`
                      : darkMode
                      ? "bg-stone-800 text-stone-300 hover:bg-stone-700"
                      : "bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200"
                  }`}
                >
                  {sort.label}
                </button>
              ))}
            </div>

            {/* Results Count */}
            <div
              className={`mb-6 ${
                darkMode ? "text-stone-400" : "text-gray-600"
              }`}
            >
              Menampilkan{" "}
              <span className="font-bold text-emerald-600">
                {filteredEbooks.length}
              </span>{" "}
              hasil
            </div>

            {/* Ebooks Grid */}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredEbooks.map((ebook) => (
                <div
                  key={ebook.id}
                  className={`group rounded-2xl overflow-hidden transition-all hover:scale-105 hover:shadow-2xl ${
                    darkMode
                      ? "bg-stone-800 border border-stone-700"
                      : "bg-white border-2 border-gray-100 shadow-lg"
                  }`}
                >
                  {/* Cover */}
                  <Link
                    href={`/shop/${ebook.id}`}
                    className="block relative aspect-[2/3] bg-gradient-to-br from-emerald-200 to-teal-300 overflow-hidden"
                  >
                    {ebook.discount_percentage && (
                      <div className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                        -{ebook.discount_percentage}%
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                      <button className="bg-white text-gray-900 font-bold px-6 py-3 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform">
                        Lihat Detail
                      </button>
                    </div>
                  </Link>

                  <div className="p-5">
                    {/* Genre Tags */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {ebook.genre.slice(0, 2).map((g, idx) => (
                        <span
                          key={idx}
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            darkMode
                              ? "bg-emerald-900/50 text-emerald-300"
                              : "bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700"
                          }`}
                        >
                          {g}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <Link href={`/shop/${ebook.id}`}>
                      <h3
                        className={`font-bold text-lg mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        {ebook.title}
                      </h3>
                    </Link>

                    {/* Author */}
                    <p
                      className={`text-sm mb-3 ${
                        darkMode ? "text-stone-400" : "text-gray-600"
                      }`}
                    >
                      ✍️ {ebook.author}
                    </p>

                    {/* Publisher */}
                    <div className="flex items-center gap-2 mb-4">
                      <svg
                        className={`w-4 h-4 ${
                          darkMode ? "text-amber-400" : "text-amber-600"
                        }`}
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      </svg>
                      <span
                        className={`text-xs ${
                          darkMode ? "text-stone-500" : "text-gray-500"
                        }`}
                      >
                        {ebook.publisher}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <svg
                            className={`w-4 h-4 ${
                              darkMode ? "text-yellow-400" : "text-yellow-500"
                            }`}
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span
                            className={`text-sm font-semibold ${
                              darkMode ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {ebook.rating}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <svg
                            className={`w-4 h-4 ${
                              darkMode ? "text-red-400" : "text-red-500"
                            }`}
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L23 10z" />
                          </svg>
                          <span
                            className={`text-sm ${
                              darkMode ? "text-stone-400" : "text-gray-600"
                            }`}
                          >
                            {ebook.total_likes}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`text-xs px-2 py-1 rounded-full ${
                          ebook.total_sales > 1000
                            ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                            : darkMode
                            ? "bg-stone-700 text-stone-300"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        🏆 {ebook.total_sales} terjual
                      </div>
                    </div>

                    {/* Price Section */}
                    <div className="space-y-3 mb-4">
                      {/* Original Price */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          {ebook.discount_percentage ? (
                            <>
                              <span
                                className={`text-sm line-through ${
                                  darkMode ? "text-stone-500" : "text-gray-400"
                                }`}
                              >
                                Rp {ebook.price.toLocaleString("id-ID")}
                              </span>
                              <span
                                className={`font-bold text-lg ${
                                  darkMode
                                    ? "text-emerald-400"
                                    : "text-emerald-600"
                                }`}
                              >
                                Rp{" "}
                                {(
                                  ebook.price *
                                  (1 - ebook.discount_percentage / 100)
                                ).toLocaleString("id-ID")}
                              </span>
                            </>
                          ) : (
                            <span
                              className={`font-bold text-lg ${
                                darkMode
                                  ? "text-emerald-400"
                                  : "text-emerald-600"
                              }`}
                            >
                              Rp {ebook.price.toLocaleString("id-ID")}
                            </span>
                          )}
                        </div>

                        {/* Rental Available */}
                        {ebook.is_rental_available && (
                          <div
                            className={`text-xs px-3 py-1 rounded-full ${
                              darkMode
                                ? "bg-blue-900/50 text-blue-300"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            📖 Rp {ebook.rental_price?.toLocaleString("id-ID")}
                            /bulan
                          </div>
                        )}
                      </div>

                      {/* Purchase vs Rental Note */}
                      <div
                        className={`text-xs ${
                          darkMode ? "text-stone-500" : "text-gray-500"
                        } italic`}
                      >
                        {ebook.is_purchase_available &&
                        ebook.is_rental_available
                          ? "📥 Beli = download selamanya | 📖 Sewa = baca online per bulan"
                          : ebook.is_purchase_available
                          ? "📥 Dapat diunduh selamanya"
                          : "📖 Hanya tersedia untuk disewa"}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {/* Cart Button */}
                      <button
                        onClick={() => toggleCart(ebook.id)}
                        className={`flex-1 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                          cart.includes(ebook.id)
                            ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                            : darkMode
                            ? "bg-stone-700 hover:bg-stone-600 text-white"
                            : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                        }`}
                      >
                        {cart.includes(ebook.id) ? (
                          <>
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
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            Di Keranjang
                          </>
                        ) : (
                          <>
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
                            {ebook.is_purchase_available ? "Beli" : "Sewa"}
                          </>
                        )}
                      </button>

                      {/* Wishlist Button */}
                      <button
                        onClick={() => toggleWishlist(ebook.id)}
                        className={`p-3 rounded-xl transition-all ${
                          wishlist.includes(ebook.id)
                            ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white"
                            : darkMode
                            ? "bg-stone-700 hover:bg-stone-600 text-pink-400"
                            : "bg-gradient-to-r from-pink-50 to-rose-50 hover:from-pink-100 hover:to-rose-100 text-pink-600"
                        }`}
                      >
                        {wishlist.includes(ebook.id) ? (
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        ) : (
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
                              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>

                    {/* Reading Mood */}
                    <div
                      className={`mt-4 pt-4 border-t text-sm italic ${
                        darkMode
                          ? "border-stone-700 text-stone-400"
                          : "border-gray-200 text-gray-500"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span>Terasa seperti mengulang kembali membaca...</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* No Results */}
            {filteredEbooks.length === 0 && (
              <div className="text-center py-16">
                <div className="w-32 h-32 mx-auto mb-6 relative">
                  <div
                    className={`absolute inset-0 rounded-full ${
                      darkMode
                        ? "bg-gradient-to-r from-stone-800 to-stone-900"
                        : "bg-gradient-to-r from-emerald-100 to-teal-100"
                    }`}
                  ></div>
                  <svg
                    className="absolute inset-0 w-full h-full text-emerald-500 p-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3
                  className={`text-2xl font-bold mb-2 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Tidak ditemukan buku yang cocok
                </h3>
                <p
                  className={`mb-6 ${
                    darkMode ? "text-stone-400" : "text-gray-600"
                  }`}
                >
                  Coba ubah filter atau kata kunci pencarian
                </p>
                <button
                  onClick={() => {
                    setSelectedPublisher([]);
                    setSelectedGenre([]);
                    setSelectedAuthor([]);
                    setSearchQuery("");
                    setPriceRange([0, 500000]);
                  }}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-8 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
                >
                  Reset Semua Filter
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Reading Atmosphere Section */}
        <div
          className={`mt-16 p-8 rounded-2xl ${
            darkMode
              ? "bg-gradient-to-r from-stone-800 via-stone-900 to-emerald-900/30 border border-stone-700"
              : "bg-gradient-to-r from-emerald-50 via-amber-50/50 to-stone-100 border border-white/50"
          }`}
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2
                className={`text-3xl font-bold mb-4 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                🌳 Seperti Pohon yang Tumbuh
              </h2>
              <p
                className={`text-lg mb-6 ${
                  darkMode ? "text-stone-300" : "text-gray-700"
                }`}
              >
                Setiap buku adalah cabang baru dari pohon pengetahuan.
                <span className="block mt-2 italic text-emerald-600 dark:text-emerald-400">
                  "Makin ke bawah, makin tua seperti akar yang dalam. Makin ke
                  atas, makin segar seperti daun yang baru tumbuh."
                </span>
              </p>
              <div className="flex flex-wrap gap-3">
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    darkMode
                      ? "bg-stone-700 text-stone-300"
                      : "bg-white text-gray-700 border border-gray-200"
                  }`}
                >
                  📚 Koleksi Abadi
                </span>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    darkMode
                      ? "bg-emerald-900/50 text-emerald-300"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  🌱 Bacaan Segar
                </span>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    darkMode
                      ? "bg-amber-900/50 text-amber-300"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  🕰 Nostalgia Membaca
                </span>
              </div>
            </div>
            <div className="relative">
              <div
                className={`aspect-square rounded-2xl overflow-hidden ${
                  darkMode
                    ? "bg-gradient-to-br from-stone-800 to-emerald-900"
                    : "bg-gradient-to-br from-emerald-200 to-amber-100"
                }`}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-48 h-48 mx-auto mb-4 relative">
                      {/* Tree Illustration */}
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-12 h-32 bg-gradient-to-t from-amber-900 to-amber-700 rounded-t-lg"></div>
                      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-32 h-32 bg-gradient-to-br from-emerald-500 to-teal-400 rounded-full"></div>
                      <div className="absolute top-4 left-1/3 w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-300 rounded-full"></div>
                      <div className="absolute top-4 right-1/3 w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-300 rounded-full"></div>
                    </div>
                    <p
                      className={`text-xl font-semibold ${
                        darkMode ? "text-emerald-300" : "text-emerald-600"
                      }`}
                    >
                      Reado - Tumbuh Bersama Membaca
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
          <div
            className={`flex justify-around items-center h-20 border-t backdrop-blur-xl ${
              darkMode
                ? "bg-stone-900/90 border-stone-700"
                : "bg-white/90 border-gray-200"
            }`}
          >
            <Link href="/library" className="flex flex-col items-center">
              <svg
                className={`w-6 h-6 ${
                  darkMode ? "text-emerald-400" : "text-emerald-600"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"
                />
              </svg>
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-stone-300" : "text-gray-700"
                }`}
              >
                Library
              </span>
            </Link>

            <Link
              href="/wishlist"
              className="flex flex-col items-center relative"
            >
              <svg
                className={`w-6 h-6 ${
                  darkMode ? "text-pink-400" : "text-pink-600"
                }`}
                fill="none"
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
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-stone-300" : "text-gray-700"
                }`}
              >
                Wishlist
              </span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link href="/" className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl rotate-45 flex items-center justify-center -mt-4 shadow-lg">
                <svg
                  className="w-6 h-6 text-white -rotate-45"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
            </Link>

            <Link href="/cart" className="flex flex-col items-center relative">
              <svg
                className={`w-6 h-6 ${
                  darkMode ? "text-emerald-400" : "text-emerald-600"
                }`}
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
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-stone-300" : "text-gray-700"
                }`}
              >
                Cart
              </span>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>

            <Link href="/dashboard" className="flex flex-col items-center">
              <svg
                className={`w-6 h-6 ${
                  darkMode ? "text-amber-400" : "text-amber-600"
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-stone-300" : "text-gray-700"
                }`}
              >
                Profile
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center">
            <div className="relative">
              {/* Tree Loading Animation */}
              <div className="w-32 h-32 mx-auto mb-6">
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-16 bg-gradient-to-t from-amber-700 to-amber-900 rounded-t-lg animate-pulse"></div>
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full animate-pulse"></div>
                <div className="absolute top-6 left-1/3 w-12 h-12 bg-gradient-to-br from-emerald-300 to-teal-400 rounded-full animate-pulse delay-100"></div>
                <div className="absolute top-6 right-1/3 w-12 h-12 bg-gradient-to-br from-emerald-300 to-teal-400 rounded-full animate-pulse delay-200"></div>
              </div>

              <p
                className={`text-xl font-semibold mb-2 ${
                  darkMode ? "text-emerald-300" : "text-emerald-600"
                }`}
              >
                Reado
              </p>
              <p className="text-white">Memuat katalog buku...</p>
              <p className="text-sm text-gray-300 mt-2">
                "Membaca adalah akar dari semua pengetahuan"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
