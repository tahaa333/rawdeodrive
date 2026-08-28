'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Smartphone,
  Mail,
  RefreshCw,
  X,
  Save,
  AlertTriangle,
  Loader2,
  Calendar,
  ShoppingBag,
  DollarSign,
  UserX,
  Lock,
  FileSpreadsheet,
  Download,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  emailVerifiedAt?: string | null;
  phoneVerifiedAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  ordersCount: number;
  addressesCount: number;
  couponUsagesCount: number;
  totalSpent: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'unverified' | 'active' | 'inactive'>('all');
  
  // Edit modal state
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    emailVerified: false,
    phoneVerified: false,
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  // Delete modal state
  const [deletingUser, setDeletingUser] = useState<UserAccount | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Status feedback toast
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        throw new Error(data.error || 'Failed to fetch user accounts.');
      }
    } catch (err: any) {
      console.error('Failed to load users:', err);
      setStatusMsg({ type: 'error', text: err.message || 'Could not connect to database.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        u.id.toLowerCase().includes(q);

      let matchesFilter = true;
      if (statusFilter === 'verified') {
        matchesFilter = u.emailVerified || u.phoneVerified;
      } else if (statusFilter === 'unverified') {
        matchesFilter = !u.emailVerified && !u.phoneVerified;
      } else if (statusFilter === 'active') {
        matchesFilter = u.isActive;
      } else if (statusFilter === 'inactive') {
        matchesFilter = !u.isActive;
      }

      return matchesSearch && matchesFilter;
    });
  }, [users, searchQuery, statusFilter]);

  const handleEditClick = (user: UserAccount) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      isActive: user.isActive,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    if (!editForm.name.trim() || !editForm.email.trim()) {
      alert('Name and Email are required.');
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingUser.id,
          name: editForm.name,
          email: editForm.email,
          phone: editForm.phone,
          emailVerified: editForm.emailVerified,
          phoneVerified: editForm.phoneVerified,
          isActive: editForm.isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update account.');
      }

      setStatusMsg({ type: 'success', text: `Client account "${editForm.name}" updated successfully.` });
      setEditingUser(null);
      await fetchUsers();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error updating client account.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;

    setDeleting(true);
    setStatusMsg(null);

    try {
      const res = await fetch(`/api/admin/users?id=${deletingUser.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete client account.');
      }

      setStatusMsg({ type: 'success', text: `Client account "${deletingUser.name}" permanently deleted.` });
      setDeletingUser(null);
      await fetchUsers();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error deleting client account.');
    } finally {
      setDeleting(false);
    }
  };

  // Metrics summary
  const totalVerifiedCount = users.filter((u) => u.emailVerified || u.phoneVerified).length;
  const totalOrdersCount = users.reduce((sum, u) => sum + u.ordersCount, 0);
  const totalRevenueFromUsers = users.reduce((sum, u) => sum + u.totalSpent, 0);

  // Export client accounts data as Excel-compatible CSV file
  const handleExportExcel = () => {
    if (users.length === 0) {
      alert('No client accounts available to export.');
      return;
    }

    const headers = [
      'Client ID',
      'Client Name',
      'Email Address',
      'Email Verified',
      'Phone Number',
      'Phone Verified',
      'Account Status',
      'Total Orders Placed',
      'Total Spent (USD)',
      'Registration Date',
    ];

    const rows = users.map((u) => [
      `"${u.id}"`,
      `"${(u.name || '').replace(/"/g, '""')}"`,
      `"${(u.email || '').replace(/"/g, '""')}"`,
      u.emailVerified ? 'Verified' : 'Unverified',
      `"${(u.phone || '').replace(/"/g, '""')}"`,
      u.phoneVerified ? 'Verified' : 'Unverified',
      u.isActive !== false ? 'Active' : 'Disabled',
      u.ordersCount || 0,
      `$${(u.totalSpent || 0).toFixed(2)}`,
      `"${new Date(u.createdAt).toLocaleString('en-US')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RAWdeoDRIVE_Client_Accounts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Client Identity & Accounts Directory</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Client Account Management
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Direct MySQL database synchronization. Manage client profiles, verify contact channels, update credentials (name, email, phone), or permanently revoke accounts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-950/40 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 hover:text-emerald-200 text-xs font-semibold rounded transition-all flex items-center space-x-2 shadow-sm"
            title="Export all client accounts to Excel sheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export to Excel</span>
          </button>

          <button
            onClick={fetchUsers}
            disabled={loading}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2"
            title="Sync with database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>{loading ? 'Syncing...' : 'Sync Accounts'}</span>
          </button>
        </div>
      </div>

      {/* Security & Restriction Notice */}
      <div className="p-4 bg-zinc-950 border border-amber-500/30 rounded-lg flex items-start space-x-3 text-xs text-zinc-300">
        <Lock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-amber-300 uppercase tracking-wider block text-[11px]">
            Security Governance & Creation Policy
          </span>
          <p className="text-zinc-400 leading-relaxed font-light">
            Client passwords are cryptographically salted and hashed using bcrypt and cannot be viewed or edited by administrators. In accordance with platform security rules, client accounts cannot be explicitly created by administrators; clients must self-register through the public authentication gateway.
          </p>
        </div>
      </div>

      {/* Feedback Toast */}
      {statusMsg && (
        <div
          className={`p-4 rounded border flex items-center space-x-3 text-xs animate-in fade-in duration-200 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-red-950/70 border-red-500/50 text-red-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{statusMsg.text}</span>
          <button onClick={() => setStatusMsg(null)} className="ml-auto text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Total Clients</span>
          <div className="text-2xl font-serif-luxury font-bold text-white">{users.length}</div>
        </div>
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-amber-400 font-mono">Verified Clients</span>
          <div className="text-2xl font-serif-luxury font-bold text-amber-400">{totalVerifiedCount}</div>
        </div>
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Total Orders Placed</span>
          <div className="text-2xl font-serif-luxury font-bold text-white">{totalOrdersCount}</div>
        </div>
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
          <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-mono">Customer Revenue</span>
          <div className="text-2xl font-serif-luxury font-bold text-emerald-400">{formatPrice(totalRevenueFromUsers)}</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, ID..."
            className="w-full bg-zinc-950 border border-zinc-700 rounded pl-10 pr-4 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: `All (${users.length})` },
            { id: 'verified', label: `Verified (${totalVerifiedCount})` },
            { id: 'unverified', label: 'Unverified' },
            { id: 'active', label: 'Active' },
            { id: 'inactive', label: 'Inactive' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as any)}
              className={`px-3 py-1.5 rounded text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap transition-all ${
                statusFilter === f.id
                  ? 'bg-amber-400 text-black font-bold'
                  : 'bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Client Accounts Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Client Identity</th>
                <th className="p-4">Contact & Verification</th>
                <th className="p-4">Commercial Activity</th>
                <th className="p-4">Registered</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Loading client accounts from MySQL database...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-zinc-500">
                    <UserX className="w-8 h-8 mx-auto text-zinc-600 mb-2" />
                    No client accounts match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const initials = u.name
                    ? u.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : 'CL';

                  return (
                    <tr key={u.id} className="hover:bg-zinc-900/50 transition-colors">
                      {/* Identity */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-zinc-900 border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold text-xs font-mono flex-shrink-0">
                            {initials}
                          </div>
                          <div>
                            <span className="font-bold text-white block text-sm font-serif-luxury">{u.name}</span>
                            <span className="text-[10px] text-zinc-500 font-mono block">ID: {u.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="p-4 space-y-1 font-mono">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                          <span className="text-[11px] text-zinc-200">{u.email}</span>
                          {u.emailVerified ? (
                            <span className="px-1.5 py-0.2 bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-[9px] rounded font-bold">
                              ✓ Verified
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 bg-zinc-900 border border-zinc-700 text-zinc-500 text-[9px] rounded">
                              Unverified
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <Smartphone className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                          <span className="text-[11px] text-zinc-300">{u.phone || 'No phone set'}</span>
                          {u.phone && (
                            u.phoneVerified ? (
                              <span className="px-1.5 py-0.2 bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-[9px] rounded font-bold">
                                ✓ SMS Verified
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.2 bg-zinc-900 border border-zinc-700 text-zinc-500 text-[9px] rounded">
                                Unverified
                              </span>
                            )
                          )}
                        </div>
                      </td>

                      {/* Orders / Spend */}
                      <td className="p-4">
                        <div className="font-bold text-white text-xs">{u.ordersCount} Orders</div>
                        <div className="text-[11px] text-amber-400 font-mono">{formatPrice(u.totalSpent)} spent</div>
                      </td>

                      {/* Registered Date */}
                      <td className="p-4 font-mono text-zinc-400 text-[11px]">
                        {new Date(u.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            u.isActive
                              ? 'bg-emerald-950/70 border border-emerald-500/50 text-emerald-400'
                              : 'bg-red-950/70 border border-red-500/50 text-red-400'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEditClick(u)}
                            className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-200 hover:text-white rounded text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                            title="Edit client profile"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => setDeletingUser(u)}
                            className="p-1.5 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded transition-colors"
                            title="Delete client account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= EDIT USER MODAL ================= */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0D] border-2 border-amber-500/50 rounded-lg p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block font-mono">
                  Client Record ID: {editingUser.id}
                </span>
                <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                  Edit Client Profile
                </h2>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="e.g. Victoria Sterling"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-serif-luxury font-bold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  placeholder="client@luxurymail.com"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Mobile Phone Number (US +1)
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="+1 (555) 019-2834"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Status & Verification Checkboxes */}
              <div className="p-4 bg-zinc-950 rounded border border-zinc-800 space-y-3 pt-3">
                <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold block">
                  Identity Verification & Account State
                </span>

                <div className="space-y-2.5 text-xs text-zinc-300">
                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.emailVerified}
                      onChange={(e) => setEditForm({ ...editForm, emailVerified: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                    />
                    <span>Email Address Verified</span>
                  </label>

                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.phoneVerified}
                      onChange={(e) => setEditForm({ ...editForm, phoneVerified: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                    />
                    <span>Phone Number SMS Verified</span>
                  </label>

                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.isActive}
                      onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                    />
                    <span className="font-semibold text-white">Account Active (Permitted to log in)</span>
                  </label>
                </div>
              </div>

              <div className="p-3 bg-zinc-900/50 rounded border border-zinc-800 text-[11px] text-zinc-500 font-light flex items-center space-x-2">
                <Lock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>Password cannot be edited directly by administrators.</span>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-700 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 flex items-center space-x-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Update Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deletingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0D] border-2 border-red-500/50 rounded-lg p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center space-x-3 text-red-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                Permanent Account Revocation
              </h3>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-light">
              Are you sure you want to permanently delete the client account for{' '}
              <strong className="text-white font-bold">{deletingUser.name}</strong> ({deletingUser.email})?
            </p>

            <div className="p-3 bg-red-950/40 border border-red-500/30 rounded text-[11px] text-red-300">
              ⚠️ This will permanently remove the user&apos;s credentials, profile data, and saved addresses from the MySQL database. Historical orders will be unlinked for accounting safety.
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-700 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs tracking-wider uppercase rounded shadow flex items-center space-x-2 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
