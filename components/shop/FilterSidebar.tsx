import { useState, useEffect } from "react";

interface FilterSidebarProps {
  selectedFilters: string[];
  setSelectedFilters: (filters: string[]) => void;
  activeFilter: 'all' | 'publisher' | 'genre' | 'author';
  setActiveFilter: (filter: 'all' | 'publisher' | 'genre' | 'author') => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  clearFilters: () => void;
  getFilterOptions: () => string[];
  ebooks: any[];
}

type FilterType = 'all' | 'publisher' | 'genre' | 'author';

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
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  }, []);

  const toggleFilter = (option: string) => {
    if (selectedFilters.includes(option)) {
      setSelectedFilters(selectedFilters.filter(f => f !== option));
    } else {
      setSelectedFilters([...selectedFilters, option]);
    }
  };

  return (
    <div className={`sticky top-24 backdrop-blur-xl rounded-3xl shadow-xl border p-6 space-y-6 ${
      darkMode
        ? "bg-stone-800/50 border-stone-700"
        : "bg-white/80 border-white/50"
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-xl font-bold flex items-center gap-2 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
          <svg className={`w-6 h-6 ${darkMode ? "text-emerald-400" : "text-emerald-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Filter
        </h3>
        {(selectedFilters.length > 0) && (
          <button
            onClick={clearFilters}
            className={`text-sm font-semibold ${
              darkMode ? "text-red-400 hover:text-red-300" : "text-red-600 hover:text-red-700"
            }`}
          >
            Reset
          </button>
        )}
      </div>

      {/* Filter Type Buttons */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Filter Berdasarkan:</h4>
        <div className="flex flex-col gap-2">
          {[
            { type: 'all' as FilterType, label: '🌐 Semua', color: 'gray' },
            { type: 'publisher' as FilterType, label: '🏢 Publisher', color: 'blue' },
            { type: 'genre' as FilterType, label: '📚 Genre', color: 'emerald' },
            { type: 'author' as FilterType, label: '✍️ Penulis', color: 'amber' },
          ].map((filter) => (
            <button
              key={filter.type}
              onClick={() => {
                setActiveFilter(filter.type);
                if (filter.type === 'all') setSelectedFilters([]);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition-all ${
                activeFilter === filter.type
                  ? `bg-gradient-to-r from-${filter.color}-600 to-${filter.color}-700 text-white shadow-lg`
                  : `bg-${filter.color}-50 text-${filter.color}-700 hover:bg-${filter.color}-100`
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Options */}
      {activeFilter !== 'all' && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">
            Pilih {activeFilter === 'publisher' ? 'Publisher' : activeFilter === 'genre' ? 'Genre' : 'Penulis'}:
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
            {getFilterOptions().map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50 cursor-pointer transition-all group"
              >
                <input
                  type="checkbox"
                  checked={selectedFilters.includes(option)}
                  onChange={() => toggleFilter(option)}
                  className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2 cursor-pointer"
                />
                <span className="text-sm text-gray-700 group-hover:text-emerald-700 font-medium">
                  {option}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Rentang Harga:</h4>
        <div className="space-y-4">
          <input
            type="range"
            min="0"
            max="500000"
            step="10000"
            value={priceRange[1]}
            onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
            className="w-full h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Rp 0</span>
            <span className="font-bold text-emerald-600">
              Rp {priceRange[1].toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* Active Filters */}
      {selectedFilters.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Filter Aktif:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedFilters.map((filter) => (
              <span
                key={filter}
                className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full text-sm font-medium"
              >
                {filter}
                <button
                  onClick={() => toggleFilter(filter)}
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
