"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface User {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  role: 'buyer' | 'seller' | 'admin';
  created_at: string;
  last_sign_in: string | null;
  total_purchases: number;
  total_spent: number;
  status: 'active' | 'suspended' | 'banned';
}

type FilterRole = 'all' | 'buyer' | 'seller' | 'admin';
type FilterStatus = 'all' | 'active' | 'suspended' | 'banned';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<FilterRole>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const mockUsers: User[] = [
    { id: "1", email: "budi.santoso@email.com", name: "Budi Santoso", avatar_url: "bg-gradient-to-br from-blue-400 to-blue-600", role: 'buyer', created_at: "2024-01-15T10:30:00", last_sign_in: "2024-12-30T08:00:00", total_purchases: 15, total_spent: 1250000, status: 'active' },
    { id: "2", email: "siti.aminah@email.com", name: "Siti Aminah", avatar_url: "bg-gradient-to-br from-pink-400 to-rose-600", role: 'buyer', created_at: "2024-02-20T14:20:00", last_sign_in: "2024-12-29T15:30:00", total_purchases: 8, total_spent: 680000, status: 'active' },
    { id: "3", email: "ahmad.seller@email.com", name: "Ahmad Publisher", avatar_url: "bg-gradient-to-br from-emerald-400 to-teal-600", role: 'seller', created_at: "2024-03-10T09:15:00", last_sign_in: "2024-12-30T12:00:00", total_purchases: 0, total_spent: 0, status: 'active' },
    { id: "4", email: "admin@reado.com", name: "Admin Reado", avatar_url: "bg-gradient-to-br from-purple-400 to-indigo-600", role: 'admin', created_at: "2023-12-01T00:00:00", last_sign_in: "2024-12-30T13:45:00", total_purchases: 0, total_spent: 0, status: 'active' },
    { id: "5", email: "spam.user@email.com", name: "Suspicious User", avatar_url: "bg-gradient-to-br from-gray-400 to-gray-600", role: 'buyer', created_at: "2024-12-28T20:00:00", last_sign_in: "2024-12-28T20:05:00", total_purchases: 0, total_spent: 0, status: 'suspended' },
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => { setUsers(mockUsers); setFilteredUsers(mockUsers); setLoading(false); }, 500);
  }, []);

  useEffect(() => {
    let result = [...users];
    if (searchQuery) {
      result = result.filter(user => user.email.toLowerCase().includes(searchQuery.toLowerCase()) || user.name?.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (filterRole !== 'all') result = result.filter(user => user.role === filterRole);
    if (filterStatus !== 'all') result = result.filter(user => user.status === filterStatus);
    setFilteredUsers(result);
  }, [searchQuery, filterRole, filterStatus, users]);

  const updateUserRole = (userId: string, newRole: User['role']) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
  };

  const updateUserStatus = (userId: string, newStatus: User['status']) => {
    setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
  };

  const getRoleColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700';
      case 'seller': return 'bg-emerald-100 text-emerald-700';
      case 'buyer': return 'bg-blue-100 text-blue-700';
    }
  };

  const getRoleIcon = (role: User['role']) => {
    switch (role) {
      case 'admin': return '👑';
      case 'seller': return '🏪';
      case 'buyer': return '👤';
    }
  };

  const getStatusColor = (status: User['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'suspended': return 'bg-yellow-100 text-yellow-700';
      case 'banned': return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-amber-50 to-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Users Management
          </h1>
          <p className="text-gray-600">Kelola semua pengguna platform</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Users", value: users.length, icon: "👥", color: "blue" },
            { label: "Buyers", value: users.filter(u => u.role === 'buyer').length, icon: "🛒", color: "emerald" },
            { label: "Sellers", value: users.filter(u => u.role === 'seller').length, icon: "🏪", color: "purple" },
            { label: "Active", value: users.filter(u => u.status === 'active').length, icon: "✅", color: "green" },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6">
              <span className="text-3xl block mb-3">{stat.icon}</span>
              <div className={`text-3xl font-bold text-${stat.color}-600 mb-1`}>{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value as FilterRole)} className="px-4 py-3 border-2 border-gray-300 rounded-xl">
              <option value="all">Semua Role</option>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as FilterStatus)} className="px-4 py-3 border-2 border-gray-300 rounded-xl">
              <option value="all">Semua Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="banned">Banned</option>
            </select>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b-2">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold">User</th>
                <th className="px-6 py-4 text-left text-sm font-bold">Role</th>
                <th className="px-6 py-4 text-left text-sm font-bold">Status</th>
                <th className="px-6 py-4 text-left text-sm font-bold">Purchases</th>
                <th className="px-6 py-4 text-left text-sm font-bold">Total Spent</th>
                <th className="px-6 py-4 text-left text-sm font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-emerald-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 ${user.avatar_url || 'bg-gray-300'} rounded-full flex items-center justify-center text-white font-bold`}>
                        {!user.avatar_url && (user.name?.charAt(0) || user.email.charAt(0)).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold">{user.name || 'No Name'}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select value={user.role} onChange={(e) => updateUserRole(user.id, e.target.value as User['role'])} className={`px-3 py-1 rounded-full text-sm font-bold ${getRoleColor(user.role)}`}>
                      <option value="buyer">👤 Buyer</option>
                      <option value="seller">🏪 Seller</option>
                      <option value="admin">👑 Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <select value={user.status} onChange={(e) => updateUserStatus(user.id, e.target.value as User['status'])} className={`px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(user.status)}`}>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="banned">Banned</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 font-semibold">{user.total_purchases}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">Rp {user.total_spent.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => { setSelectedUser(user); setShowDetailModal(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-16">
            <span className="text-6xl block mb-4">👥</span>
            <h3 className="text-2xl font-bold mb-2">Tidak Ada User</h3>
            <p className="text-gray-600">Coba ubah filter pencarian</p>
          </div>
        )}
      </div>

      {showDetailModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b-2 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-2xl font-bold">User Details</h2>
              <button onClick={() => setShowDetailModal(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex items-center gap-6 bg-emerald-50 rounded-2xl p-6">
                <div className={`w-24 h-24 ${selectedUser.avatar_url || 'bg-gray-300'} rounded-full flex items-center justify-center text-white font-bold text-4xl`}>
                  {!selectedUser.avatar_url && (selectedUser.name?.charAt(0) || selectedUser.email.charAt(0)).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-2">{selectedUser.name || 'No Name'}</h3>
                  <p className="text-gray-600 mb-3">{selectedUser.email}</p>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getRoleColor(selectedUser.role)}`}>
                      {getRoleIcon(selectedUser.role)} {selectedUser.role.toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(selectedUser.status)}`}>
                      {selectedUser.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 rounded-2xl p-6">
                  <h4 className="font-bold text-lg mb-4">📊 Activity</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Purchases</p>
                      <p className="text-3xl font-bold text-blue-600">{selectedUser.total_purchases}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Spent</p>
                      <p className="text-2xl font-bold text-blue-600">Rp {selectedUser.total_spent.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-2xl p-6">
                  <h4 className="font-bold text-lg mb-4">📅 Account</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Joined</p>
                      <p className="font-bold">{new Date(selectedUser.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Last Sign In</p>
                      <p className="font-bold">{selectedUser.last_sign_in ? new Date(selectedUser.last_sign_in).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Never'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-6">
                <h4 className="font-bold text-lg mb-4">⚙️ Quick Actions</h4>
                <div className="grid grid-cols-2 gap-3">
                  <button className="bg-white border-2 border-amber-300 text-amber-700 font-bold py-3 rounded-xl hover:bg-amber-100">Edit Role</button>
                  <button onClick={() => updateUserStatus(selectedUser.id, selectedUser.status === 'active' ? 'suspended' : 'active')} className="bg-white border-2 border-amber-300 text-amber-700 font-bold py-3 rounded-xl hover:bg-amber-100">
                    {selectedUser.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                  <button className="bg-white border-2 border-amber-300 text-amber-700 font-bold py-3 rounded-xl hover:bg-amber-100">View Purchases</button>
                  <button className="bg-white border-2 border-red-300 text-red-700 font-bold py-3 rounded-xl hover:bg-red-50">Delete User</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}