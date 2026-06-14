'use client';

import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Phone } from 'lucide-react';

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  // Hide footer on authentication and profile screens to fit within a single view without scrolling
  const isAuthPage = ['/login', '/signup', '/verify', '/forgot-password', '/reset-password', '/profile'].includes(pathname);
  if (isAuthPage) return null;

  return (
    <footer className="w-full mt-12 bg-emerald-600 text-white select-none">
      <div className="max-w-6xl mx-auto px-4 py-5 md:px-8 flex flex-col items-center justify-center gap-4">
        
        {/* Logo & Presenter */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <h3 className="text-white font-extrabold text-base flex items-center gap-1.5">
            <span>📿</span> Global Durood Tracker
          </h3>
          <div className="flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-800/40 w-fit px-2.5 py-0.5 rounded-full border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-white" />
            <span>{t('footer_presented_by')}</span>
          </div>
        </div>

        {/* Quick Links Row (Centered) */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs font-bold text-white/90">
          <Link href="/" className="hover:text-white hover:underline transition-all">Dashboard</Link>
          <Link href="/events" className="hover:text-white hover:underline transition-all">Events</Link>
          <Link href="/profile" className="hover:text-white hover:underline transition-all">Profile</Link>
        </div>

        {/* Contact Details (Centered) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-1.5 text-xs font-semibold text-white/90">
          <a href="mailto:anjumanghulamaneqalandar@gmail.com" className="flex items-center gap-1.5 hover:text-white hover:underline transition-all">
            <Mail className="w-3.5 h-3.5 text-white" />
            <span>anjumanghulamaneqalandar@gmail.com</span>
          </a>
          <a href="tel:+923001234567" className="flex items-center gap-1.5 hover:text-white hover:underline transition-all">
            <Phone className="w-3.5 h-3.5 text-white" />
            <span>+92 300 1234567</span>
          </a>
        </div>

        {/* Bottom Bar (Centered Copyright) */}
        <div className="w-full pt-3.5 border-t border-white/10 flex items-center justify-center text-[10px] font-bold text-white/70">
          <p className="text-center">
            © {new Date().getFullYear()} {t('footer_copyright')}
          </p>
        </div>

      </div>
    </footer>
  );
}
