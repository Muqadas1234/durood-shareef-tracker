'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Menu, X, Plus, LogOut, User, Mail, Shield, Globe, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useLanguage, Language } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { language, setLanguage, t, isRtl } = useLanguage();
  const { user, logout } = useAuth();

  // Close profile dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const links = [
    { name: t('nav_home') || 'Home', href: '/' },
    { name: t('nav_dashboard') || 'Dashboard', href: '/dashboard' },
    { name: t('nav_events') || 'Events', href: '/events' },
    ...(user ? [{ name: 'Gallery', href: '/gallery' }] : []),
    { name: t('nav_about') || 'About Us', href: '/about' },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-emerald-600/10 bg-[#fdfaf4]/90 backdrop-blur-md transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
                <Sparkles className="h-5 w-5 dot-pulse" />
              </div>
              <span className="text-base font-bold tracking-tight text-[#0a3a2f]">
                Anjuman Ghulaman-e-<span className="text-emerald-700 font-normal">Qalandar</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-xs font-bold transition-all duration-200 border-b-2 pb-1 ${
                  isActive(link.href)
                    ? 'text-emerald-700 border-emerald-600'
                    : 'text-slate-600 border-transparent hover:text-[#0a3a2f]'
                }`}
              >
                {link.name}
              </Link>
            ))}

            <Link
              href="/log"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> {t('nav_button')}
            </Link>

            {/* Language Selector (only when logged out) */}
            {!user && (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-600/20 text-emerald-800 text-[11px] font-bold py-1 px-2.5 rounded-lg outline-none cursor-pointer transition-all duration-200"
              >
                <option value="en">English</option>
                <option value="ur">اردو</option>
                <option value="sd">سنڌي</option>
              </select>
            )}

            {/* User Profile Dropdown (replaces separate /profile page) */}
            {user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <div className="relative border-l border-emerald-600/15 pl-4" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-800 transition-colors cursor-pointer"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span>{user.fullName.split(' ')[0]}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Panel */}
                {profileOpen && (
                  <div className={`absolute ${isRtl ? 'left-0' : 'right-0'} top-full mt-2 w-72 rounded-2xl border border-emerald-600/10 bg-white shadow-xl shadow-black/8 animate-fade-in-up z-50 overflow-hidden`}>
                    
                    {/* User Header */}
                    <div className="px-4 pt-4 pb-3 border-b border-slate-100 bg-gradient-to-b from-emerald-50/60 to-transparent">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 border border-emerald-600/20 shrink-0">
                          <User className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0a3a2f] truncate">{user.fullName}</p>
                          <p className="text-[10px] text-slate-500 font-semibold">Anjuman Ghulaman-e-Qalandar</p>
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="px-3 py-3 space-y-1.5">
                      {/* Edit Profile Link */}
                      <Link href="/profile" onClick={() => setProfileOpen(false)} className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50/80 border border-slate-100 hover:bg-slate-100/80 transition-colors group cursor-pointer">
                        <div className="flex items-center gap-2.5">
                          <User className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <div>
                            <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Account Settings</p>
                            <p className="text-[11px] font-bold text-slate-700 group-hover:text-emerald-800 transition-colors">Edit Profile & Password</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-600 font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-100">Edit</span>
                      </Link>

                      {/* Email */}
                      <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-slate-50/80">
                        <Mail className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Email</p>
                          <p className="text-[11px] font-semibold text-slate-700 truncate">{user.email}</p>
                        </div>
                      </div>

                      {/* Admin Link */}
                      {user.isAdmin && (
                        <Link href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/50 hover:bg-emerald-100/80 transition-colors group cursor-pointer">
                          <div className="flex items-center gap-2.5">
                            <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <div>
                              <p className="text-[9px] font-bold uppercase text-emerald-600 tracking-wider">Admin Area</p>
                              <p className="text-[11px] font-bold text-emerald-900 group-hover:text-emerald-700 transition-colors">Go to Admin Panel</p>
                            </div>
                          </div>
                          <span className="text-[10px] text-emerald-600 font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-100">Open</span>
                        </Link>
                      )}

                      {/* Language Picker */}
                      <div className="px-2.5 py-2 rounded-xl bg-slate-50/80">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider">Language / زبان</p>
                        </div>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value as Language)}
                          className="w-full py-1.5 px-2.5 text-[11px] font-bold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                        >
                          <option value="en">English</option>
                          <option value="ur">اردو (Urdu)</option>
                          <option value="sd">سنڌي (Sindhi)</option>
                        </select>
                      </div>
                    </div>

                    {/* Logout Button */}
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => { setProfileOpen(false); logout(); }}
                        className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
              </div>
            ) : (
              <div className="flex items-center border-l border-emerald-600/15 pl-4">
                <Link
                  href="/login"
                  className="px-3.5 py-1.5 rounded-lg border border-emerald-600/30 hover:border-emerald-600/60 hover:bg-emerald-50/20 text-emerald-800 font-bold text-xs transition-all"
                >
                  Log In
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-emerald-800 hover:bg-emerald-600/5 focus:outline-none cursor-pointer"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden border-t border-emerald-600/5 bg-[#fdfaf4] px-2 py-4 space-y-1 animate-fade-in-up">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive(link.href)
                  ? 'bg-emerald-600/10 text-emerald-800'
                  : 'text-slate-600 hover:bg-emerald-600/5 hover:text-[#0a3a2f]'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-emerald-600/5 mt-2 px-4 flex flex-col gap-3">
            <Link
              href="/log"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> {t('nav_button')}
            </Link>

            {/* Mobile: User Profile Info Inline (replaces separate /profile) */}
            {user ? (
              <div className="rounded-2xl border border-emerald-600/10 bg-white/80 overflow-hidden">
                {/* User Header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50/60 to-transparent">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0a3a2f] truncate">{user.fullName}</p>
                    <p className="text-[10px] text-slate-500 font-semibold truncate">{user.email}</p>
                  </div>
                </div>

                {/* Edit Profile Link */}
                <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center justify-between px-4 py-3 border-b border-slate-100 hover:bg-emerald-50/50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <p className="text-[11px] font-bold text-slate-700">Account Settings</p>
                  </div>
                  <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 uppercase tracking-wider">Edit</span>
                </Link>
                
                {/* Admin Link */}
                {user.isAdmin && (
                  <Link href="/admin" onClick={() => setIsOpen(false)} className="flex items-center justify-between px-4 py-3 border-b border-slate-100 hover:bg-emerald-50/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <p className="text-[11px] font-bold text-emerald-800">Go to Admin Panel</p>
                    </div>
                    <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 uppercase tracking-wider">Open</span>
                  </Link>
                )}

                {/* Language Picker */}
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Language / زبان</p>
                    </div>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as Language)}
                      className="bg-emerald-50 border border-emerald-600/20 text-emerald-800 text-[11px] font-bold py-1 px-2 rounded-lg outline-none cursor-pointer"
                    >
                      <option value="en">English</option>
                      <option value="ur">اردو</option>
                      <option value="sd">سنڌي</option>
                    </select>
                  </div>
                </div>

                {/* Logout */}
                <button
                  onClick={() => { setIsOpen(false); logout(); }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-red-600 font-bold text-[11px] hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Log Out
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Language Selector */}
                <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1 mt-1">
                  <span>Language / زبان:</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-600/20 text-emerald-800 text-[11px] font-bold py-1 px-2.5 rounded-lg outline-none cursor-pointer transition-all duration-200"
                  >
                    <option value="en">English</option>
                    <option value="ur">اردو</option>
                    <option value="sd">سنڌي</option>
                  </select>
                </div>

                {/* Login */}
                <div className="border-t border-emerald-600/5 pt-2 mt-2">
                  <div className="pt-1">
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="flex w-full items-center justify-center py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-md shadow-emerald-600/10 cursor-pointer"
                    >
                      Log In
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
