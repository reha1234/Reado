"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { SortType } from "@/types/book";

interface BooksToolbarProps {
  darkMode: boolean;
  viewMode: "grid" | "list";
  sortBy: SortType;
  filteredBooks: number;
  totalBooks: number;
  hasFilters: boolean;
  onViewModeChange: (mode: "grid" | "list") => void;
  onSortChange: (sort: SortType) => void;
  onClearFilters: () => void;
}

export default function BooksToolbar({
  darkMode,
  viewMode,
  sortBy,
  filteredBooks,
  totalBooks,
  hasFilters,
  onViewModeChange,
  onSortChange,
  onClearFilters,
}: BooksToolbarProps) {
  return (
    <div
      className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        darkMode ? "bg-stone-800/90 border-stone-700" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        <span
          className={`text-sm ${darkMode ? "text-stone-300" : "text-gray-600"}`}
        >
          Menampilkan{" "}
          <span
            className={`font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
          >
            {filteredBooks}
          </span>{" "}
          dari{" "}
          <span
            className={`font-bold ${darkMode ? "text-white" : "text-gray-900"}`}
          >
            {totalBooks}
          </span>{" "}
          buku
        </span>
        {hasFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
          >
            <svg
              className="w-4 h-4"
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
            Reset filter
          </button>
        )}
      </div>
      <div className="flex items-center gap-4 w-full sm:w-auto">
        {/* Sort Dropdown */}
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortType)}
          className={`flex-1 sm:flex-initial px-4 py-2.5 border-2 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-sm ${
            darkMode
              ? "bg-stone-800 border-stone-600 text-stone-100"
              : "bg-white border-gray-200 text-gray-900"
          }`}
        >
          <option value="popular">🔥 Terpopuler</option>
          <option value="newest">✨ Terbaru</option>
          <option value="price-low">💰 Termurah</option>
          <option value="price-high">💎 Termahal</option>
          <option value="rating">⭐ Rating Tertinggi</option>
        </select>

        {/* View Mode Toggle */}
        <div
          className={`hidden sm:flex items-center gap-2 p-1 rounded-xl ${
            darkMode ? "bg-stone-700" : "bg-gray-100"
          }`}
        >
          <button
            onClick={() => onViewModeChange("grid")}
            className={`p-2 rounded-lg transition-all ${
              viewMode === "grid"
                ? `shadow-md text-emerald-600 ${
                    darkMode ? "bg-stone-600" : "bg-white"
                  }`
                : "text-gray-500"
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => onViewModeChange("list")}
            className={`p-2 rounded-lg transition-all ${
              viewMode === "list"
                ? `shadow-md text-emerald-600 ${
                    darkMode ? "bg-stone-600" : "bg-white"
                  }`
                : "text-gray-500"
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
