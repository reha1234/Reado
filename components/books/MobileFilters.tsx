"use client";

import { FilterType, SortType } from "@/types/book";

interface MobileFiltersProps {
  show: boolean;
  searchQuery: string;
  activeFilter: FilterType;
  selectedFilters: string[];
  sortBy: SortType;
  priceRange: [number, number];
  filterOptions: string[];
  books: any[];
  onClose: () => void;
  onSearchChange: (value: string) => void;
  onFilterChange: (filter: FilterType) => void;
  onFilterToggle: (value: string) => void;
  onClearFilters: () => void;
  onSortChange: (sort: SortType) => void;
  onPriceRangeChange: (range: [number, number]) => void;
}

export default function MobileFilters({
  show,
  searchQuery,
  activeFilter,
  selectedFilters,
  sortBy,
  priceRange,
  filterOptions,
  books,
  onClose,
  onSearchChange,
  onFilterChange,
  onFilterToggle,
  onClearFilters,
  onSortChange,
  onPriceRangeChange,
}: MobileFiltersProps) {
  if (!show) return null;

  const getFilterCount = (option: string) => {
    if (activeFilter === "publisher")
      return books.filter((b) => b.publisher === option).length;
    if (activeFilter === "genre")
      return books.filter((b) => b.genre.includes(option)).length;
    if (activeFilter === "author")
      return books.filter((b) => b.author === option).length;
    return 0;
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white/95 backdrop-blur-xl p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Filter & Urutkan</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <svg
              className="w-6 h-6 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Search Bar */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Cari Buku</h3>
            <div className="relative">
              <input
                type="text"
                placeholder="Judul, penulis, genre..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:ring-2 transition-all text-sm font-medium placeholder-gray-500 bg-white text-gray-900 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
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

          {/* Filter Categories */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">
              Filter Berdasarkan
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(["all", "publisher", "genre", "author"] as FilterType[]).map(
                (filter) => (
                  <button
                    key={filter}
                    onClick={() => {
                      onFilterChange(filter);
                    }}
                    className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
                      activeFilter === filter
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {filter === "all" && "Semua"}
                    {filter === "publisher" && "Penerbit"}
                    {filter === "genre" && "Genre"}
                    {filter === "author" && "Penulis"}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Filter Options */}
          {filterOptions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">
                  Pilihan{" "}
                  {activeFilter === "publisher"
                    ? "Penerbit"
                    : activeFilter === "genre"
                    ? "Genre"
                    : "Penulis"}
                </h3>
                <button
                  onClick={() => {
                    // Clear selected filters
                    selectedFilters.forEach((filter) => onFilterToggle(filter));
                  }}
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Hapus semua
                </button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {filterOptions.map((option) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFilters.includes(option)}
                      onChange={() => onFilterToggle(option)}
                      className="w-5 h-5 text-emerald-600 rounded"
                    />
                    <span className="text-gray-700">{option}</span>
                    <span className="ml-auto text-sm text-gray-500">
                      ({getFilterCount(option)})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Rentang Harga</h3>
              <span className="text-sm font-medium text-emerald-600">
                Rp {priceRange[0].toLocaleString("id-ID")} - Rp{" "}
                {priceRange[1].toLocaleString("id-ID")}
              </span>
            </div>
            <div className="px-2 space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Minimum
                </label>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  step="10000"
                  value={priceRange[0]}
                  onChange={(e) =>
                    onPriceRangeChange([
                      parseInt(e.target.value),
                      priceRange[1],
                    ])
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Rp 0</span>
                  <span>Rp {priceRange[0].toLocaleString("id-ID")}</span>
                  <span>Rp 500.000</span>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">
                  Maksimum
                </label>
                <input
                  type="range"
                  min="0"
                  max="500000"
                  step="10000"
                  value={priceRange[1]}
                  onChange={(e) =>
                    onPriceRangeChange([
                      priceRange[0],
                      parseInt(e.target.value),
                    ])
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Rp 0</span>
                  <span>Rp {priceRange[1].toLocaleString("id-ID")}</span>
                  <span>Rp 500.000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">
              Urutkan Berdasarkan
            </h3>
            <div className="space-y-2">
              {(
                [
                  "popular",
                  "newest",
                  "price-low",
                  "price-high",
                  "rating",
                ] as SortType[]
              ).map((sort) => (
                <button
                  key={sort}
                  onClick={() => {
                    onSortChange(sort);
                    onClose();
                  }}
                  className={`w-full text-left p-3 rounded-xl transition-colors ${
                    sortBy === sort
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {sort === "popular" && "🔥 Terpopuler"}
                  {sort === "newest" && "✨ Terbaru"}
                  {sort === "price-low" && "💰 Termurah"}
                  {sort === "price-high" && "💎 Termahal"}
                  {sort === "rating" && "⭐ Rating Tertinggi"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
          >
            Tutup
          </button>
          <button
            onClick={() => {
              onClearFilters();
              onClose();
            }}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all"
          >
            Reset Semua
          </button>
        </div>
      </div>
    </div>
  );
}
