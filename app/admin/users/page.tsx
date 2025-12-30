"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  role: "user" | "admin";
  status: "active" | "inactive" | "suspended";
  subscription_status: "none" | "active" | "expired" | "cancelled";
  subscription_plan?: string;
  subscription_end_date?: string;
  total_orders: number;
  total_spent: number;
  joined_date: string;
  last_active: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Mock data
  const mockUsers: User[] = [
    {
      id: "USR-001",
      name: "Budi Santoso",
      email: "budi@example.com",
      phone: "0812-3456-7890",
      avatar: "bg-gradient-to-br from-blue-400 to-blue-600",
      role: "user",
      status: "active",
      subscription_status: "active",
      subscription_plan: "Premium",
      subscription_end_date: "2024-12-31",
      total_orders: 15,
      total_spent: 1250000,
      joined_date: "2023-06-15",
      last_active: "2024-01-17T14:30:00Z"
    },
    {
      id: "USR-002",
      name: "Siti Nurhaliza",
      email: "siti@example.com",
      phone: "0813-9876-5432",
      avatar: "bg-gradient-to-br from-pink-400 to-purple-600",
      role: "user",
      status: "active",
      subscription_status: "none",
      total_orders: 8,
      total_spent: 680000,
      joined_date: "2023-08-20",
      last_active: "2024-01-16T10:15:00Z"
    },
    {
      id: "USR-003",
      name: "Ahmad Fauzi",
      email: "ahmad@example.com",
      phone: "0821-2345-6789",
      avatar: "bg-gradient-to-br from-green-400 to-teal-600",
      role: "user",
      status: "inactive",
      subscription_status: "expired",
      subscription_plan: "Basic",
      subscription_end_date: "2023-12-31",
      total_orders: 3,
      total_spent: 245000,
      joined_date: "2023-11-10",
      last_active: "2024-01-10T09:45:00Z"
    },
    {
      id: "USR-004",
      name: "Admin Reado",
      email: "admin@reado.com",
      phone: "0811-1111-2222",
      avatar: "bg-gradient-to-br from-emerald-400 to-teal-600",
      role: "admin",
      status: "active",
      subscription_status: "none",
      total_orders: 0,
      total_spent: 0,
      joined_date: "2023-01-01",
      last_active: "2024-01-17T16:00:00Z"
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setUsers(mockUsers);
      setFilteredUsers(mockUsers);
      setLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    let result = [...users];

    if (searchQuery) {
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.phone.includes(searchQuery)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((user) => user.status === statusFilter);
    }

    if (roleFilter !== "all") {
      result = result.filter((user) => user.role === roleFilter);
    }

    setFilteredUsers(result);
  }, [searchQuery, statusFilter, roleFilter, users]);

  const updateUserStatus = (userId: string, newStatus: User['status']) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, status: newStatus }
        : user
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "inactive":
        return "bg-gray-100 text-gray-700";
      case "suspended":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getSubscriptionColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "expired":
        return "bg-red-100 text-red-700";
      case "cancelled":
        return "bg-amber-100 text-amber-700";
      case "none":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-700";
      case "user":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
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
                  href="/admin"
                  className="text-gray-300 hover:text-white font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/inventory"
                  className="text-gray-300 hover:text-white font-medium transition-colors"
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
                  className="text-white font-semibold border-b-2 border-emerald-400"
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
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            Manajemen Pengguna
          </h1>
          <p className="text-gray-600">Kelola semua pengguna platform Reado</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total Pengguna",
              value: users.length,
              icon: "👥",
              color: "emerald",
              change: "+15%"
            },
            {
              label: "Aktif",
              value: users.filter(u => u.status === "active").length,
              icon: "✅",
              color: "green",
              change: "+8%"
            },
            {
              label: "Berlangganan",
              value: users.filter(u => u.subscription_status === "active").length,
              icon: "💎",
              color: "purple",
              change: "+12%"
            },
            {
              label: "Admin",
              value: users.filter(u => u.role === "admin").length,
              icon: "👑",
              color: "amber",
              change: "0"
            }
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
                      : "bg-gray-100 text-gray-700"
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
                  placeholder="Cari nama, email, atau telepon..."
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
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
              >
                <option value="all">Semua Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
              >
                <option value="all">Semua Role</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">User</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Kontak</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Langganan</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Pesanan</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Total Belanja</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-emerald-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${user.avatar} rounded-full flex items-center justify-center text-white font-bold`}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-gray-900">{user.email}</p>
                        <p className="text-sm text-gray-600">{user.phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getRoleColor(user.role)}`}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(user.status)}`}>
                        {user.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getSubscriptionColor(user.subscription_status)}`}>
                          {user.subscription_status.toUpperCase()}
                        </span>
                        {user.subscription_plan && (
                          <p className="text-xs text-gray-500 mt-1">{user.subscription_plan}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900">{user.total_orders}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-emerald-600">
                        Rp {user.total_spent.toLocaleString("id-ID")}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDetailModal(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Detail"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {user.status === "active" && user.role !== "admin" && (
                          <button
                            onClick={() => updateUserStatus(user.id, "suspended")}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                            title="Suspend"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                          </button>
                        )}
                        {(user.status === "suspended" || user.status === "inactive") && (
                          <button
                            onClick={() => updateUserStatus(user.id, "active")}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Aktifkan"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 && !loading && (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 p-16 text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="text-6xl">👥</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Tidak Ada Pengguna</h3>
            <p className="text-gray-600">Belum ada pengguna yang sesuai dengan filter</p>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {showDetailModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b-2 border-gray-200 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-2xl font-bold text-gray-900">Detail Pengguna</h2>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedUser(null);
                }}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* User Info */}
              <div className="flex items-center gap-6 p-6 bg-gray-50 rounded-xl">
                <div className={`w-20 h-20 ${selectedUser.avatar} rounded-full flex items-center justify-center text-white text-2xl font-bold`}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900">{selectedUser.name}</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getRoleColor(selectedUser.role)}`}>
                      {selectedUser.role.toUpperCase()}
                    </span>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedUser.status)}`}>
                      {selectedUser.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Informasi Kontak</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{selectedUser.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Telepon:</span>
                      <span className="font-medium">{selectedUser.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">User ID:</span>
                      <span className="font-mono">{selectedUser.id}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Informasi Akun</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tanggal Bergabung:</span>
                      <span>{new Date(selectedUser.joined_date).toLocaleDateString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Terakhir Aktif:</span>
                      <span>{new Date(selectedUser.last_active).toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status Akun:</span>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedUser.status)}`}>
                        {selectedUser.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subscription Info */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3">Informasi Langganan</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status Langganan:</span>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getSubscriptionColor(selectedUser.subscription_status)}`}>
                      {selectedUser.subscription_status.toUpperCase()}
                    </span>
                  </div>
                  {selectedUser.subscription_plan && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Paket:</span>
                        <span className="font-medium">{selectedUser.subscription_plan}</span>
                      </div>
                      {selectedUser.subscription_end_date && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Berakhir:</span>
                          <span>{new Date(selectedUser.subscription_end_date).toLocaleDateString("id-ID")}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Order Statistics */}
              <div>
                <h3 className="text-sm font-bold text-gray-700 mb-3">Statistik Pesanan</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-4 rounded-xl">
                    <p className="text-2xl font-bold text-emerald-600">{selectedUser.total_orders}</p>
                    <p className="text-sm text-gray-600">Total Pesanan</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <p className="text-2xl font-bold text-blue-600">Rp {selectedUser.total_spent.toLocaleString("id-ID")}</p>
                    <p className="text-sm text-gray-600">Total Belanja</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
