'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  ShieldAlert, Users, Database, Search, RefreshCw, 
  Trash2, Download, AlertTriangle, ChevronLeft, ChevronRight, CheckCircle, XCircle
} from 'lucide-react';

interface DataEntry {
  id: number;
  name: string;
  count: number;
  country: string;
  city: string;
  created_at: string;
}

export default function AdminDataPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [entries, setEntries] = useState<DataEntry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Filters and Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchName, setSearchName] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterCity, setFilterCity] = useState('');

  const fetchEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '50'
      });
      if (searchName) queryParams.append('name', searchName);
      if (filterCountry) queryParams.append('country', filterCountry);
      if (filterCity) queryParams.append('city', filterCity);

      const res = await fetch(`/api/admin/data?${queryParams.toString()}`);
      const data = await res.json();
      
      if (data.success) {
        setEntries(data.data);
        setTotalCount(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      } else {
        setError(data.error || 'Failed to retrieve data entries');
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
        fetchEntries();
      }
    }
  }, [user, authLoading, page, searchName, filterCountry, filterCity]);

  const handleDeleteSingle = async (id: number) => {
    if (!confirm('Are you sure you want to permanently delete this entry?')) return;
    
    setError(null);
    try {
      const res = await fetch('/api/admin/data', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-single', entryId: id })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        fetchEntries();
      } else setError(data.error);
    } catch {
      setError('Failed to delete entry.');
    }
  };

  const handleBulkDelete = async () => {
    if (!filterCountry) {
      alert('Please enter at least a Country to perform a bulk delete.');
      return;
    }
    
    const msg = filterCity 
      ? `Are you sure you want to delete ALL entries from ${filterCity}, ${filterCountry}?`
      : `Are you sure you want to delete ALL entries from ${filterCountry}?`;
      
    if (!confirm(msg)) return;

    setError(null);
    try {
      const res = await fetch('/api/admin/data', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-filtered', country: filterCountry, city: filterCity })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        fetchEntries();
      } else setError(data.error);
    } catch {
      setError('Failed to bulk delete.');
    }
  };

  const handlePurgeAll = async () => {
    const confirmation = prompt('WARNING: This will permanently delete ALL recitation data from the database. Type "DELETE ALL" to confirm:');
    if (confirmation !== 'DELETE ALL') {
      if (confirmation !== null) alert('Confirmation text did not match. Action cancelled.');
      return;
    }

    setError(null);
    try {
      const res = await fetch('/api/admin/data', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-all', confirmText: 'DELETE ALL' })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        setPage(1);
        fetchEntries();
      } else setError(data.error);
    } catch {
      setError('Failed to purge data.');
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

  return (
    <div className="min-h-[85vh] py-8 px-4 md:px-8 max-w-7xl mx-auto">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0a3a2f] flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-emerald-600" />
              Admin Data Panel
            </h1>
            <p className="text-sm text-slate-500 font-semibold mt-1">Manage global recitation entries and track system health.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/admin/pending" className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold rounded-xl shadow-sm transition-all border border-amber-200">
              Pending Approvals →
            </Link>
            <Link href="/admin/gallery" className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded-xl shadow-sm transition-all border border-emerald-200">
              Gallery Management →
            </Link>
            <Link href="/admin/events" className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all">
              Event Management →
            </Link>
          </div>
        </div>
      </div>



      {/* Notifications */}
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

      {/* Control Bar */}
      <div className="bg-white/80 border border-emerald-600/10 p-4 rounded-2xl shadow-sm mb-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Search Name</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchName}
                onChange={(e) => { setSearchName(e.target.value); setPage(1); }}
                placeholder="Filter by reciter name..."
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Country</label>
            <input
              type="text"
              value={filterCountry}
              onChange={(e) => { setFilterCountry(e.target.value); setPage(1); }}
              placeholder="e.g. Pakistan"
              className="w-full sm:w-40 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="w-full sm:w-auto">
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">City</label>
            <input
              type="text"
              value={filterCity}
              onChange={(e) => { setFilterCity(e.target.value); setPage(1); }}
              placeholder="e.g. Karachi"
              className="w-full sm:w-40 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            onClick={fetchEntries}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-600 mr-auto">
            Total Results: <span className="text-emerald-700">{totalCount}</span> entries
          </p>
          
          <a
            href={`/api/admin/export-pdf?${filterCountry ? `&country=${filterCountry}` : ''}${filterCity ? `&city=${filterCity}` : ''}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[11px] border border-blue-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF Report
          </a>

          {(filterCountry || filterCity) && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-bold text-[11px] border border-red-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Filtered Results
            </button>
          )}

          <button
            onClick={handlePurgeAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-bold text-[11px] transition-colors ml-4 shadow-sm"
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Purge ALL Data
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="w-full overflow-hidden rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur shadow-lg mb-6">
        <div className="w-full overflow-x-auto">
          {loading && entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Database className="w-12 h-12 text-slate-300 mb-2" />
              <h3 className="text-sm font-bold text-slate-700">No data found</h3>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-emerald-600/10 bg-emerald-50/50">
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Name</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Count</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Location</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900">Date</th>
                  <th className="p-4 text-[10px] font-bold uppercase text-emerald-900 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-emerald-50/10 transition-colors">
                    <td className="p-4 font-bold text-[#0a3a2f]">{entry.name}</td>
                    <td className="p-4 font-black text-emerald-700">{entry.count.toLocaleString()}</td>
                    <td className="p-4 font-semibold text-slate-600">{entry.city}, {entry.country}</td>
                    <td className="p-4 text-slate-500 font-medium">
                      {new Date(entry.created_at).toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteSingle(entry.id)}
                        className="inline-flex items-center gap-1 p-1.5 rounded-md text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

    </div>
  );
}
