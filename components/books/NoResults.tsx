"use client";

import { useTheme } from "@/contexts/ThemeContext";

export default function NoResults() {
  const { darkMode } = useTheme();

  return (
    <div className="col-span-full text-center py-12">
      <div
        className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
          darkMode ? "bg-stone-700" : "bg-gray-100"
        }`}
      >
        <svg
          className={`w-10 h-10 ${
            darkMode ? "text-stone-400" : "text-gray-400"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3
        className={`text-xl font-bold mb-2 ${
          darkMode ? "text-stone-100" : "text-gray-900"
        }`}
      >
        Buku Tidak Ditemukan
      </h3>
      <p className={`mb-6 ${darkMode ? "text-stone-300" : "text-gray-600"}`}>
        Tidak ada buku yang sesuai dengan pencarian atau filter Anda.
      </p>
    </div>
  );
}
