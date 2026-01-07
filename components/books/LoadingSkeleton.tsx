"use client";

import { useTheme } from "@/contexts/ThemeContext";

interface LoadingSkeletonProps {
  count?: number;
  viewMode?: "grid" | "list";
}

export default function LoadingSkeleton({
  count = 6,
  viewMode = "grid",
}: LoadingSkeletonProps) {
  const { darkMode } = useTheme();

  return (
    <div
      className={
        viewMode === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          : "space-y-6"
      }
    >
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className={`backdrop-blur-xl rounded-3xl shadow-lg border p-4 animate-pulse ${
            viewMode === "list" ? "flex flex-col md:flex-row" : ""
          } ${
            darkMode
              ? "bg-stone-800/80 border-stone-700"
              : "bg-white/80 border-white/50"
          }`}
        >
          <div
            className={`${
              viewMode === "list"
                ? "md:w-48 md:flex-shrink-0 aspect-[3/4]"
                : "aspect-[3/4]"
            } rounded-2xl mb-4 ${darkMode ? "bg-stone-700" : "bg-gray-200"}`}
          ></div>
          <div className="flex-1 p-4">
            <div
              className={`h-4 rounded mb-2 ${
                darkMode ? "bg-stone-700" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`h-3 rounded mb-3 ${
                darkMode ? "bg-stone-700" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`h-6 rounded mb-4 ${
                darkMode ? "bg-stone-700" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`h-10 rounded-xl ${
                darkMode ? "bg-stone-700" : "bg-gray-200"
              }`}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
