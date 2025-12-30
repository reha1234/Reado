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
  stock: number;
  genre: string[];
  tags: string[];
  pages: number;
  language: string;
  isbn: string;
  published_date: string;
  description: string;
  file_url: string;
  status: "active" | "draft" | "archived";
  created_at: string;
}

type ViewMode = "table" | "grid";
type FilterStatus = "all" | "active" | "draft" | "archived";

export default function AdminInventoryPage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [filteredEbooks, setFilteredEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEbook, setSelectedEbook] = useState<Ebook | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Form state
  const [formData, setFormData] = useState<Partial<Ebook>>({
    title: "",
    author: "",
    publisher: "",
    price: 0,
    subscription_price: 0,
    genre: [],
    tags: [],
    pages: 0,
    language: "Bahasa Indonesia",
    isbn: "",
    published_date: "",
    description: "",
    status: "draft",
  });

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
      stock: 150,
      genre: ["Self-Improvement", "Psychology"],
      tags: ["Habits", "Productivity"],
      pages: 320,
      language: "Bahasa Indonesia",
      isbn: "978-602-06-3394-0",
      published_date: "2019-08-15",
      description: "Buku tentang membangun kebiasaan baik...",
      file_url: "/files/atomic-habits.pdf",
      status: "active",
      created_at: "2024-01-15",
    },
    {
      id: "2",
      title: "Filosofi Teras",
      author: "Henry Manampiring",
      publisher: "Penerbit Buku Kompas",
      price: 79000,
      subscription_price: 7900,
      cover_url: "bg-gradient-to-br from-emerald-400 to-teal-600",
      stock: 200,
      genre: ["Philosophy", "Self-Help"],
      tags: ["Stoicism", "Mental Health"],
      pages: 296,
      language: "Bahasa Indonesia",
      isbn: "978-979-709-880-0",
      published_date: "2018-11-20",
      description: "Filosofi Yunani kuno untuk kehidupan modern...",
      file_url: "/files/filosofi-teras.pdf",
      status: "active",
      created_at: "2024-01-10",
    },
    {
      id: "3",
      title: "Deep Work",
      author: "Cal Newport",
      publisher: "Grand Central Publishing",
      price: 92000,
      subscription_price: 9200,
      cover_url: "bg-gradient-to-br from-indigo-400 to-blue-600",
      stock: 0,
      genre: ["Productivity", "Business"],
      tags: ["Focus", "Work"],
      pages: 304,
      language: "Bahasa Indonesia",
      isbn: "978-602-06-1234-5",
      published_date: "2020-03-10",
      description: "Cara bekerja dengan fokus tinggi...",
      file_url: "/files/deep-work.pdf",
      status: "draft",
      created_at: "2024-02-01",
    },
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setEbooks(mockEbooks);
      setFilteredEbooks(mockEbooks);
      setLoading(false);
    }, 500);
  }, []);

  // Filter logic
  useEffect(() => {
    let result = [...ebooks];

    // Search filter
    if (searchQuery) {
      result = result.filter(
        (ebook) =>
          ebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.isbn.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== "all") {
      result = result.filter((ebook) => ebook.status === filterStatus);
    }

    setFilteredEbooks(result);
  }, [searchQuery, filterStatus, ebooks]);

  // CRUD Operations
  const handleAdd = () => {
    const newEbook: Ebook = {
      ...(formData as Ebook),
      id: Date.now().toString(),
      cover_url: "bg-gradient-to-br from-gray-400 to-gray-600",
      stock: 100,
      file_url: "",
      created_at: new Date().toISOString(),
    };
    setEbooks([...ebooks, newEbook]);
    setShowAddModal(false);
    resetForm();
  };

  const handleEdit = () => {
    if (selectedEbook) {
      setEbooks(
        ebooks.map((e) =>
          e.id === selectedEbook.id ? { ...selectedEbook, ...formData } : e
        )
      );
      setShowEditModal(false);
      setSelectedEbook(null);
      resetForm();
    }
  };

  const handleDelete = (id: string) => {
    setEbooks(ebooks.filter((e) => e.id !== id));
    setShowDeleteModal(false);
    setSelectedEbook(null);
  };

  const handleBulkDelete = () => {
    setEbooks(ebooks.filter((e) => !selectedItems.includes(e.id)));
    setSelectedItems([]);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      publisher: "",
      price: 0,
      subscription_price: 0,
      genre: [],
      tags: [],
      pages: 0,
      language: "Bahasa Indonesia",
      isbn: "",
      published_date: "",
      description: "",
      status: "draft",
    });
  };

  const toggleSelectItem = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === filteredEbooks.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredEbooks.map((e) => e.id));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100">
      {/* Admin Navbar */}
      <nav className="sticky top-0 z-50 bg-gray-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <Link href="/admin" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                    />
                  </svg>
                </div>
                <span className="text-xl font-bold">Admin Panel</span>
              </Link>
              <div className="hidden md:flex items-center gap-6">
                <Link
                  href="/admin/dashboard"
                  className="text-gray-300 hover:text-white font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/inventory"
                  className="text-white font-semibold border-b-2 border-emerald-400"
                >
                  Inventory
                </Link>
                <Link
                  href="/admin/orders"
                  className="text-gray-300 hover:text-white font-medium transition-colors"
                >
                  Orders
                </Link>
                <Link
                  href="/admin/users"
                  className="text-gray-300 hover:text-white font-medium transition-colors"
                >
                  Users
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-300 hover:text-white transition-colors">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center font-bold">
                A
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <svg
              className="w-10 h-10 text-emerald-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            Inventory Management
          </h1>
          <p className="text-gray-600">Kelola semua e-book di toko Anda</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total E-Books",
              value: ebooks.length,
              icon: "📚",
              color: "emerald",
              change: "+12%",
            },
            {
              label: "Active",
              value: ebooks.filter((e) => e.status === "active").length,
              icon: "✅",
              color: "green",
              change: "+8%",
            },
            {
              label: "Draft",
              value: ebooks.filter((e) => e.status === "draft").length,
              icon: "📝",
              color: "amber",
              change: "+3",
            },
            {
              label: "Out of Stock",
              value: ebooks.filter((e) => e.stock === 0).length,
              icon: "⚠️",
              color: "red",
              change: "-2",
            },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-6 hover:shadow-xl transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl">{stat.icon}</span>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    stat.change.startsWith("+")
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
              <div className={`text-3xl font-bold text-${stat.color}-600 mb-1`}>
                {stat.value}
              </div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-80">
                <input
                  type="text"
                  placeholder="Cari judul, penulis, atau ISBN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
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

              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as FilterStatus)
                }
                className="px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
              >
                <option value="all">Semua Status</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 w-full lg:w-auto">
              {selectedItems.length > 0 && (
                <button
                  onClick={handleBulkDelete}
                  className="flex items-center gap-2 px-4 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-all"
                >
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
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  <span>Hapus ({selectedItems.length})</span>
                </button>
              )}

              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode("table")}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === "table"
                      ? "bg-white shadow-md text-emerald-600"
                      : "text-gray-500"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === "grid"
                      ? "bg-white shadow-md text-emerald-600"
                      : "text-gray-500"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-6 py-3 rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>Tambah E-Book</span>
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        {viewMode === "table" && (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedItems.length === filteredEbooks.length &&
                          filteredEbooks.length > 0
                        }
                        onChange={toggleSelectAll}
                        className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Cover
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Judul & Penulis
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Genre
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Harga
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredEbooks.map((ebook) => (
                    <tr
                      key={ebook.id}
                      className="hover:bg-emerald-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(ebook.id)}
                          onChange={() => toggleSelectItem(ebook.id)}
                          className="w-5 h-5 text-emerald-600 border-2 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`w-12 h-16 ${ebook.cover_url} rounded-lg shadow-md`}
                        ></div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-gray-900">
                            {ebook.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {ebook.author}
                          </p>
                          <p className="text-xs text-gray-500">{ebook.isbn}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {ebook.genre.slice(0, 2).map((g) => (
                            <span
                              key={g}
                              className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-emerald-600">
                            Rp {ebook.price.toLocaleString("id-ID")}
                          </p>
                          <p className="text-xs text-amber-600">
                            Rp{" "}
                            {ebook.subscription_price.toLocaleString("id-ID")}
                            /bln
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                            ebook.stock > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {ebook.stock > 0 ? "✓" : "✗"} {ebook.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            ebook.status === "active"
                              ? "bg-green-100 text-green-700"
                              : ebook.status === "draft"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {ebook.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedEbook(ebook);
                              setFormData(ebook);
                              setShowEditModal(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Edit"
                          >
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
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEbook(ebook);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Hapus"
                          >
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
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Grid View */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEbooks.map((ebook) => (
              <div
                key={ebook.id}
                className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden hover:shadow-xl transition-all group"
              >
                <div className="relative">
                  <div className={`aspect-[2/3] ${ebook.cover_url}`}></div>
                  <div className="absolute top-3 left-3">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(ebook.id)}
                      onChange={() => toggleSelectItem(ebook.id)}
                      className="w-5 h-5 text-emerald-600 border-2 border-white rounded focus:ring-emerald-500 cursor-pointer shadow-lg"
                    />
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                        ebook.status === "active"
                          ? "bg-green-500 text-white"
                          : ebook.status === "draft"
                          ? "bg-amber-500 text-white"
                          : "bg-gray-500 text-white"
                      }`}
                    >
                      {ebook.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6 gap-2">
                    <button
                      onClick={() => {
                        setSelectedEbook(ebook);
                        setFormData(ebook);
                        setShowEditModal(true);
                      }}
                      className="bg-white text-gray-900 font-bold px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all shadow-xl"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setSelectedEbook(ebook);
                        setShowDeleteModal(true);
                      }}
                      className="bg-red-500 text-white font-bold px-4 py-2 rounded-lg hover:bg-red-600 transition-all shadow-xl"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex flex-wrap gap-1 mb-2">
                    {ebook.genre.slice(0, 2).map((g) => (
                      <span
                        key={g}
                        className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">
                    {ebook.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">{ebook.author}</p>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-lg font-bold text-emerald-600">
                        Rp {ebook.price.toLocaleString("id-ID")}
                      </p>
                      <p className="text-xs text-amber-600">
                        Rp {ebook.subscription_price.toLocaleString("id-ID")}
                        /bln
                      </p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        ebook.stock > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      Stock: {ebook.stock}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredEbooks.length === 0 && !loading && (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-16 text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="text-6xl">📦</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Tidak Ada E-Book
            </h3>
            <p className="text-gray-600 mb-6">
              Mulai tambahkan e-book ke inventory Anda
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold px-8 py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-xl"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span>Tambah E-Book Pertama</span>
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <svg
                  className="w-8 h-8 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                {showAddModal ? "Tambah E-Book Baru" : "Edit E-Book"}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
              >
                <svg
                  className="w-6 h-6"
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

            <div className="p-8 space-y-6">
              {/* Basic Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Judul E-Book <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Masukkan judul e-book"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Penulis <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) =>
                      setFormData({ ...formData, author: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Nama penulis"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Publisher
                  </label>
                  <input
                    type="text"
                    value={formData.publisher}
                    onChange={(e) =>
                      setFormData({ ...formData, publisher: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Nama penerbit"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={formData.isbn}
                    onChange={(e) =>
                      setFormData({ ...formData, isbn: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="978-xxx-xxx-xxx-x"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Harga Beli (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="89000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Harga Langganan/Bulan (Rp){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.subscription_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subscription_price: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="8900"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Jumlah Halaman
                  </label>
                  <input
                    type="number"
                    value={formData.pages}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        pages: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="320"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Bahasa
                  </label>
                  <select
                    value={formData.language}
                    onChange={(e) =>
                      setFormData({ ...formData, language: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                    <option value="English">English</option>
                    <option value="Bilingual">Bilingual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as any,
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Genre & Tags */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Genre (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={formData.genre?.join(", ")}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        genre: e.target.value.split(",").map((g) => g.trim()),
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Self-Improvement, Psychology"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Tags (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={formData.tags?.join(", ")}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        tags: e.target.value.split(",").map((t) => t.trim()),
                      })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Habits, Productivity"
                  />
                </div>
              </div>

              {/* Published Date */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Tanggal Terbit
                </label>
                <input
                  type="date"
                  value={formData.published_date}
                  onChange={(e) =>
                    setFormData({ ...formData, published_date: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Deskripsi
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={6}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  placeholder="Deskripsi lengkap tentang e-book..."
                ></textarea>
              </div>

              {/* File Upload */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Cover Image
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-emerald-400 transition-all cursor-pointer">
                    <svg
                      className="w-12 h-12 text-gray-400 mx-auto mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-sm text-gray-600">
                      Klik untuk upload cover
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PNG, JPG (max 2MB)
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    File E-Book (PDF/EPUB)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-emerald-400 transition-all cursor-pointer">
                    <svg
                      className="w-12 h-12 text-gray-400 mx-auto mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="text-sm text-gray-600">
                      Klik untuk upload file
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, EPUB (max 50MB)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-0 bg-gray-50 border-t-2 border-gray-200 px-8 py-6 flex items-center justify-end gap-4 rounded-b-3xl">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-all"
              >
                Batal
              </button>
              <button
                onClick={showAddModal ? handleAdd : handleEdit}
                className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
              >
                {showAddModal ? "Tambah E-Book" : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedEbook && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-10 h-10 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Hapus E-Book?
              </h3>
              <p className="text-gray-600 mb-1">Anda yakin ingin menghapus:</p>
              <p className="font-bold text-gray-900">{selectedEbook.title}</p>
              <p className="text-sm text-red-600 mt-3">
                Tindakan ini tidak dapat dibatalkan!
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedEbook(null);
                }}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-all"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(selectedEbook.id)}
                className="flex-1 px-6 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-lg"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
