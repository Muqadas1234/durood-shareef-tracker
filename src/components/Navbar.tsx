'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Menu, X, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLanguage, Language } from '@/context/LanguageContext';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const links = [
    { name: t('nav_home'), href: '/' },
    { name: t('nav_dashboard'), href: '/dashboard' },
    { name: t('nav_leaderboard'), href: '/leaderboard' },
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
                Durood <span className="text-emerald-700 font-normal">Tracker</span>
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

            {/* Language Selector */}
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
          </div>
        </div>
      )}
    </nav>
  );
}
