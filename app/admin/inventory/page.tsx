"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useScaleFix } from "@/app/hooks/useScaleFix";

interface Ebook {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  price: number;
  subscription_price: number;
  cover_url?: string;
  cover_image?: string;
  stock?: number;
  genre?: string[];
  tags?: string[];
  pages?: number;
  language?: string;
  isbn?: string;
  published_date?: string;
  description?: string;
  file_url?: string;
  category?: string;
  published?: boolean;
  status?: "active" | "draft" | "archived";
  created_at: string;
  updated_at?: string;
}

type ViewMode = "table" | "grid";
type FilterStatus = "all" | "active" | "draft" | "archived";

export default function AdminInventoryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { darkMode } = useTheme();
  const router = useRouter();
  
  // Fix untuk icon scaling issue
  useScaleFix();
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Check if user is logged in (no admin role check needed)
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login?redirect=/admin/inventory');
      return;
    }
  }, [user, authLoading, router]);
  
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
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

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
    category: "",
    published: false,
    status: "draft",
  });

  // Load ebooks from database
  useEffect(() => {
    if (user) {
      loadEbooks();
    }
  }, [user]);

  const loadEbooks = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: fetchError } = await supabase
        .from("ebooks")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) {
        console.error("Error loading ebooks:", fetchError);
        setError("Gagal memuat data ebooks");
      } else {
        // Map database structure to our interface
        const mappedEbooks: Ebook[] = (data || []).map((ebook: any) => ({
          id: ebook.id,
          title: ebook.title,
          author: ebook.author,
          publisher: ebook.publisher || "",
          price: ebook.price || 0,
          subscription_price: ebook.subscription_price || 0,
          cover_url: ebook.cover_url || "",
          cover_image: ebook.cover_image || "",
          stock: ebook.stock || 0,
          genre: ebook.genre || [],
          tags: ebook.tags || [],
          pages: ebook.pages || 0,
          language: ebook.language || "Bahasa Indonesia",
          isbn: ebook.isbn || "",
          published_date: ebook.published_date || "",
          description: ebook.description || "",
          file_url: ebook.file_url || "",
          category: ebook.category || "",
          published: ebook.published || false,
          status: ebook.published ? "active" : "draft",
          created_at: ebook.created_at,
          updated_at: ebook.updated_at,
        }));
        setEbooks(mappedEbooks);
        setFilteredEbooks(mappedEbooks);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  // Filter logic
  useEffect(() => {
    let result = [...ebooks];

    // Search filter
    if (searchQuery) {
      result = result.filter(
        (ebook) =>
          ebook.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ebook.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (ebook.isbn || "").toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== "all") {
      result = result.filter((ebook) => (ebook.status || "draft") === filterStatus);
    }

    setFilteredEbooks(result);
  }, [searchQuery, filterStatus, ebooks]);

  // CRUD Operations
  const handleAdd = async () => {
    setError("");
    setSuccess("");
    try {
      const { data, error: insertError } = await supabase
        .from("ebooks")
        .insert({
          title: formData.title,
          author: formData.author,
          publisher: formData.publisher || "",
          price: formData.price || 0,
          subscription_price: formData.subscription_price || 0,
          cover_url: formData.cover_url || "bg-gradient-to-br from-gray-400 to-gray-600",
          description: formData.description || "",
          category: formData.category || "",
          tags: formData.tags || [],
          published: formData.published || false,
          author_id: user?.id || "",
        })
        .select()
        .single();

      if (insertError) {
        console.error("Error adding ebook:", insertError);
        setError("Gagal menambahkan ebook: " + insertError.message);
      } else {
        setSuccess("Ebook berhasil ditambahkan!");
        setShowAddModal(false);
        resetForm();
        loadEbooks(); // Reload list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat menambahkan ebook");
    }
  };

  const handleEdit = async () => {
    if (!selectedEbook) return;
    
    setError("");
    setSuccess("");
    try {
      const { error: updateError } = await supabase
        .from("ebooks")
        .update({
          title: formData.title,
          author: formData.author,
          publisher: formData.publisher || "",
          price: formData.price || 0,
          subscription_price: formData.subscription_price || 0,
          cover_url: formData.cover_url || "",
          description: formData.description || "",
          category: formData.category || "",
          tags: formData.tags || [],
          published: formData.published || false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedEbook.id);

      if (updateError) {
        console.error("Error updating ebook:", updateError);
        setError("Gagal mengupdate ebook: " + updateError.message);
      } else {
        setSuccess("Ebook berhasil diupdate!");
        setShowEditModal(false);
        setSelectedEbook(null);
        resetForm();
        loadEbooks(); // Reload list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat mengupdate ebook");
    }
  };

  const handleDelete = async (id: string) => {
    setError("");
    setSuccess("");
    try {
      const { error: deleteError } = await supabase
        .from("ebooks")
        .delete()
        .eq("id", id);

      if (deleteError) {
        console.error("Error deleting ebook:", deleteError);
        setError("Gagal menghapus ebook: " + deleteError.message);
      } else {
        setSuccess("Ebook berhasil dihapus!");
        setShowDeleteModal(false);
        setSelectedEbook(null);
        loadEbooks(); // Reload list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat menghapus ebook");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) return;
    
    setError("");
    setSuccess("");
    try {
      const { error: deleteError } = await supabase
        .from("ebooks")
        .delete()
        .in("id", selectedItems);

      if (deleteError) {
        console.error("Error bulk deleting ebooks:", deleteError);
        setError("Gagal menghapus ebooks: " + deleteError.message);
      } else {
        setSuccess(`${selectedItems.length} ebook berhasil dihapus!`);
        setSelectedItems([]);
        loadEbooks(); // Reload list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat menghapus ebooks");
    }
  };

  const handleTogglePublish = async (ebook: Ebook) => {
    setError("");
    setSuccess("");
    try {
      const newPublishedStatus = !ebook.published;
      const { error: updateError } = await supabase
        .from("ebooks")
        .update({
          published: newPublishedStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ebook.id);

      if (updateError) {
        console.error("Error toggling publish:", updateError);
        setError("Gagal mengubah status publish: " + updateError.message);
      } else {
        setSuccess(`Ebook berhasil ${newPublishedStatus ? 'dipublish' : 'diunpublish'}!`);
        loadEbooks(); // Reload list
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Terjadi kesalahan saat mengubah status publish");
    }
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
      category: "",
      published: false,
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

  if (authLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        darkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
      }`}>
        <div className="w-20 h-20 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      darkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100'
    }`}>
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-4xl font-bold mb-2 flex items-center gap-3 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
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
          <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Kelola semua e-book di toko Anda</p>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => setError("")} className="text-red-700 hover:text-red-900">
                ✕
              </button>
            </div>
          </div>
        )}
        {success && (
          <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl">
            <div className="flex items-center justify-between">
              <span>{success}</span>
              <button onClick={() => setSuccess("")} className="text-green-700 hover:text-green-900">
                ✕
              </button>
            </div>
          </div>
        )}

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
                          {(ebook.genre || []).slice(0, 2).map((g) => (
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
                            (ebook.stock || 0) > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {(ebook.stock || 0) > 0 ? "✓" : "✗"} {ebook.stock || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            (ebook.status || "draft") === "active"
                              ? "bg-green-100 text-green-700"
                              : (ebook.status || "draft") === "draft"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {(ebook.status || "draft").toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTogglePublish(ebook)}
                            className={`p-2 rounded-lg transition-all ${
                              ebook.published
                                ? "text-amber-600 hover:bg-amber-50"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                            title={ebook.published ? "Unpublish (Sembunyikan dari books)" : "Publish (Tampilkan di books)"}
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              {ebook.published ? (
                                <>
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                  />
                                </>
                              ) : (
                                <>
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                  />
                                </>
                              )}
                            </svg>
                          </button>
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
                        (ebook.status || "draft") === "active"
                          ? "bg-green-500 text-white"
                          : (ebook.status || "draft") === "draft"
                          ? "bg-amber-500 text-white"
                          : "bg-gray-500 text-white"
                      }`}
                    >
                      {(ebook.status || "draft").toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6 gap-2">
                    <button
                      onClick={() => handleTogglePublish(ebook)}
                      className={`font-bold px-4 py-2 rounded-lg transition-all shadow-xl ${
                        ebook.published
                          ? "bg-amber-500 text-white hover:bg-amber-600"
                          : "bg-green-500 text-white hover:bg-green-600"
                      }`}
                      title={ebook.published ? "Unpublish" : "Publish"}
                    >
                      {ebook.published ? "Unpublish" : "Publish"}
                    </button>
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
                    {(ebook.genre || []).slice(0, 2).map((g) => (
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
                        (ebook.stock || 0) > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      Stock: {ebook.stock || 0}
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
