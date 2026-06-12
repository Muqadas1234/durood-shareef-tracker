'use client';

import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  // Hide footer on authentication and profile screens to fit within a single view without scrolling
  const isAuthPage = ['/login', '/signup', '/verify', '/forgot-password', '/reset-password', '/profile'].includes(pathname);
  if (isAuthPage) return null;

  return (
    <footer className="w-full py-6 mt-12 border-t border-emerald-600/10 bg-white/40 backdrop-blur-md text-slate-500 select-none">
      <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
        <p className="text-center sm:text-left text-slate-500/80">
          © {new Date().getFullYear()} {t('footer_copyright')}
        </p>
        <div className="flex items-center gap-1.5 text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-650" />
          <span>{t('footer_presented_by')}</span>
        </div>
      </div>
    </footer>
  );
}
