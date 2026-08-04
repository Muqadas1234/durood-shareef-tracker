'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Users, CheckCircle, XCircle, Trash2, Ban } from 'lucide-react';

interface UserData {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  is_approved: boolean;
}

export default function UsersManagementPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved'>('pending');

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      
      if (data.success) {
        setUsers(data.users);
      } else {
        setError(data.error || 'Failed to retrieve users');
      }
    } catch (err) {
      setError('Connection error. Failed to reach server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !user.isAdmin) {
        router.push('/dashboard');
      } else {
        fetchUsers();
      }
    }
  }, [user, authLoading]);

  const handleApprove = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to approve ${name}?`)) return;
    
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${id}/approve`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`${name} has been approved successfully.`);
        // Optimistic UI update
        setUsers(users.map(u => u.id === id ? { ...u, is_approved: true } : u));
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to approve user.');
    }
  };

  const handleRevoke = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to revoke access for ${name}?`)) return;
    
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${id}/revoke`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`${name}'s access has been revoked.`);
        // Optimistic UI update
        setUsers(users.map(u => u.id === id ? { ...u, is_approved: false } : u));
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to revoke access.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`WARNING: Are you absolutely sure you want to permanently delete ${name}? This action cannot be undone.`)) return;
    
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`${name} has been permanently deleted.`);
        // Optimistic UI update
        setUsers(users.filter(u => u.id !== id));
      } else {
        setError(data.error);
      }
    } catch {
      setError('Failed to delete user.');
    }
  };

  if (authLoading || !user || !user.isAdmin) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-[#fdfaf4]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
          <p className="text-emerald-800/80 text-sm font-semibold tracking-wide">Verifying administrative access...</p>
        </div>
      </div>
    );
  }

  const pendingUsers = users.filter(u => !u.is_approved);
  const approvedUsers = users.filter(u => u.is_approved);

  const displayedUsers = activeTab === 'pending' ? pendingUsers : approvedUsers;

  return (
    <div className="min-h-[85vh] py-8 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0a3a2f] flex items-center gap-2">
              <Users className="w-6 h-6 text-emerald-600" />
              User Management
            </h1>
            <p className="text-sm text-slate-500 font-semibold mt-1">Approve, revoke, or delete user accounts.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/admin" className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded-xl shadow-sm transition-all border border-emerald-200">
              ← Back to Admin Panel
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-emerald-600/10 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
            activeTab === 'pending'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
          }`}
        >
          Pending Approvals ({pendingUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
            activeTab === 'approved'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
          }`}
        >
          Approved Users ({approvedUsers.length})
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-3.5 mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          <XCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2.5 p-3.5 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      <div className="w-full overflow-hidden rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur shadow-lg mb-6">
        <div className="w-full overflow-x-auto">
          {loading && users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
            </div>
          ) : displayedUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Users className="w-12 h-12 text-slate-300 mb-2" />
              <h3 className="text-sm font-bold text-slate-700">No {activeTab} users</h3>
              <p className="text-xs text-slate-500 mt-1">There are no users to display in this list.</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-emerald-600/10 bg-emerald-50/50">
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Name</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Email</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Registered Date</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {displayedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-emerald-50/10 transition-colors">
                    <td className="p-4 font-bold text-[#0a3a2f]">{u.full_name}</td>
                    <td className="p-4 font-semibold text-slate-600">{u.email}</td>
                    <td className="p-4 text-slate-500 font-medium">
                      {new Date(u.created_at).toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      {activeTab === 'pending' ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(u.id, u.full_name)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-[11px] transition-colors shadow-sm"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.full_name)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 font-bold text-[11px] transition-colors shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleRevoke(u.id, u.full_name)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 font-bold text-[11px] transition-colors shadow-sm"
                          >
                            <Ban className="w-3.5 h-3.5" /> Revoke
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.full_name)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 font-bold text-[11px] transition-colors shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
