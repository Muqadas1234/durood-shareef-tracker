'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, Language } from '@/context/LanguageContext';
import { User, Mail, Globe, MapPin, LogOut, Shield, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logout, loading } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();

  // If auth is loading, show loading spinner
  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#fdfaf4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!user) {
    if (typeof window !== 'undefined') {
      router.replace('/login');
    }
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      {/* Card container */}
      <div className="w-full max-w-sm p-5 sm:p-6 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
        
        {/* Back navigation */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-900 mb-4 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        {/* Header Section */}
        <div className="text-center mb-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 mb-2 border border-emerald-600/20">
            <User className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-[#0a3a2f]">{user.fullName}</h2>
          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Durood Tracker Profile</p>
        </div>

        {/* User details list */}
        <div className="space-y-2.5 mb-4">
          
          {/* Email */}
          <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 bg-white/40">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Email Address</p>
              <p className="text-xs font-semibold text-slate-700 truncate max-w-[200px]">{user.email}</p>
            </div>
          </div>

          {/* Account Type */}
          {user.isAdmin && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl border border-emerald-100 bg-emerald-50/25">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase text-emerald-600 tracking-wider">Privilege</p>
                <p className="text-xs font-bold text-emerald-800">Administrator</p>
              </div>
            </div>
          )}

          {/* Settings / Language Picker */}
          <div className="p-3 rounded-xl border border-slate-100 bg-white/40 space-y-2.5">
            <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider">Language / زبان منتخب کریں</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Globe className="h-4 w-4" />
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full pl-9 pr-4 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all cursor-pointer"
              >
                <option value="en">English</option>
                <option value="ur">اردو (Urdu)</option>
                <option value="sd">سنڌي (Sindhi)</option>
              </select>
            </div>
          </div>

        </div>

        {/* Action button */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </button>

      </div>
    </div>
  );
}
