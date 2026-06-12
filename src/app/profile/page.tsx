'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, Language } from '@/context/LanguageContext';
import { User, Globe, LogOut, ChevronLeft, Save, Lock } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logout, loading, refetchUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();

  // Active Tab state
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'language'>('profile');

  // Profile Edit states
  const [fullName, setFullName] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  // Sync initial full name
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
    }
  }, [user]);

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

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setProfileLoading(true);

    try {
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName }),
      });
      const data = await res.json();

      if (data.success) {
        setProfileSuccess(t('Profile name updated successfully!'));
        await refetchUser();
      } else {
        setProfileError(data.error || t('Failed to update profile name.'));
      }
    } catch {
      setProfileError(t('Connection error. Please try again.'));
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);
    setPassLoading(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (data.success) {
        setPassSuccess(t('Password updated successfully!'));
        setCurrentPassword('');
        setNewPassword('');
      } else {
        setPassError(data.error || t('Failed to update password.'));
      }
    } catch {
      setPassError(t('Connection error. Please try again.'));
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#fdfaf4]">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[350px] h-[350px] rounded-full bg-emerald-700/5 blur-3xl" />

      {/* Card container */}
      <div className="w-full max-w-sm p-5 rounded-2xl border border-emerald-600/10 bg-white/70 backdrop-blur-md shadow-xl z-10 animate-fade-in-up">
        
        {/* Back navigation */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-900 mb-4 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        {/* Header Section */}
        <div className="text-center mb-4">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 mb-1 border border-emerald-600/20">
            <User className="h-4.5 w-4.5" />
          </div>
          <h2 className="text-base font-bold tracking-tight text-[#0a3a2f]">{user.fullName}</h2>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5 truncate">{user.email} • {user.isAdmin ? 'Admin' : 'Reciter'}</p>
        </div>

        {/* Tabs Control */}
        <div className="flex border-b border-slate-100 mb-4 text-xs font-bold gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex-1 pb-2 text-center transition-colors cursor-pointer ${activeTab === 'profile' ? 'text-emerald-700 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Name
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('password')}
            className={`flex-1 pb-2 text-center transition-colors cursor-pointer ${activeTab === 'password' ? 'text-emerald-700 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('language')}
            className={`flex-1 pb-2 text-center transition-colors cursor-pointer ${activeTab === 'language' ? 'text-emerald-700 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Language
          </button>
        </div>

        {/* Tab Contents */}
        <div className="mb-5 min-h-[110px] flex flex-col justify-center">
          
          {/* Tab 1: Profile Name */}
          {activeTab === 'profile' && (
            <form onSubmit={handleUpdateProfile} className="space-y-2 animate-fade-in-up">
              <label className="block text-[9px] font-bold uppercase text-slate-500 tracking-wider">Update Profile Name</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your Full Name"
                  className="flex-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 shrink-0"
                >
                  <Save className="w-3 h-3" /> Save
                </button>
              </div>
              {profileSuccess && <p className="text-[9px] text-emerald-700 font-semibold mt-1">{profileSuccess}</p>}
              {profileError && <p className="text-[9px] text-red-600 font-semibold mt-1">{profileError}</p>}
            </form>
          )}

          {/* Tab 2: Change Password */}
          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="space-y-2 animate-fade-in-up">
              <label className="block text-[9px] font-bold uppercase text-slate-500 tracking-wider">Change Password</label>
              
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <Lock className="h-3 w-3" />
                </span>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current Password"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <Lock className="h-3 w-3" />
                </span>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 chars)"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={passLoading}
                className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
              >
                {passLoading ? 'Updating...' : 'Update Password'}
              </button>
              
              {passSuccess && <p className="text-[9px] text-emerald-700 font-semibold mt-1">{passSuccess}</p>}
              {passError && <p className="text-[9px] text-red-600 font-semibold mt-1">{passError}</p>}
            </form>
          )}

          {/* Tab 3: Language Selector */}
          {activeTab === 'language' && (
            <div className="space-y-2 animate-fade-in-up">
              <label className="block text-[9px] font-bold uppercase text-slate-500 tracking-wider">Language / زبان منتخب کریں</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                  <Globe className="h-3.5 w-3.5" />
                </span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer"
                >
                  <option value="en">English</option>
                  <option value="ur">اردو (Urdu)</option>
                  <option value="sd">سنڌي (Sindhi)</option>
                </select>
              </div>
            </div>
          )}

        </div>

        {/* Action button */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Log Out
        </button>

      </div>
    </div>
  );
}
