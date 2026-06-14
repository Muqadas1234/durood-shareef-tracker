'use client';

import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Phone, Heart } from 'lucide-react';

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  // Hide footer on authentication and profile screens to fit within a single view without scrolling
  const isAuthPage = ['/login', '/signup', '/verify', '/forgot-password', '/reset-password', '/profile'].includes(pathname);
  if (isAuthPage) return null;

  return (
    <footer className="w-full mt-12 border-t border-emerald-600/10 bg-white/70 backdrop-blur-md text-slate-500 select-none">
      <div className="max-w-6xl mx-auto px-4 py-8 md:px-8">
        {/* Compact Main Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-emerald-600/5">
          
          {/* Logo & Presenter */}
          <div className="space-y-1.5">
            <h3 className="text-[#0a3a2f] font-extrabold text-base flex items-center gap-1.5">
              <span>📿</span> Global Durood Tracker
            </h3>
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-800/80 bg-emerald-50/50 w-fit px-2.5 py-1 rounded-full border border-emerald-100/50">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('footer_presented_by')}</span>
            </div>
          </div>

          {/* Quick Links Row */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-slate-600">
            <Link href="/" className="hover:text-emerald-700 transition-colors">Dashboard</Link>
            <Link href="/events" className="hover:text-emerald-700 transition-colors">Events</Link>
            <Link href="/profile" className="hover:text-emerald-700 transition-colors">Profile</Link>
          </div>

          {/* Contact Details */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-650">
            <a href="mailto:anjumanghulamaneqalandar@gmail.com" className="flex items-center gap-1.5 hover:text-emerald-700 transition-colors">
              <Mail className="w-3.5 h-3.5 text-emerald-650" />
              <span>anjumanghulamaneqalandar@gmail.com</span>
            </a>
            <a href="tel:+923001234567" className="flex items-center gap-1.5 hover:text-emerald-700 transition-colors">
              <Phone className="w-3.5 h-3.5 text-emerald-650" />
              <span>+92 300 1234567</span>
            </a>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-[10px] font-bold text-slate-400">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {t('footer_copyright')}
          </p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> for the Ummah
          </p>
        </div>
      </div>
    </footer>
  );
}
