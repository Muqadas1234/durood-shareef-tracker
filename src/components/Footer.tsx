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
    <footer className="w-full bg-[#f8f5ee] text-slate-700 border-t border-emerald-600/10 relative select-none">
      {/* Decorative Top Accent Gradient Line */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-600/5 via-amber-500/30 to-emerald-600/5" />

      <div className="max-w-6xl mx-auto px-6 py-6 md:px-8">
        
        {/* Top Info section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-emerald-600/10">
          
          {/* Logo & Description */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 flex items-center justify-center rounded-lg bg-emerald-600/5 border border-emerald-600/10 text-emerald-700 shadow-inner">
                <span className="text-base">📿</span>
              </div>
              <div>
                <h3 className="text-[#0a3a2f] font-extrabold text-xs tracking-tight">
                  Anjuman Ghulaman-e-Qalandar
                </h3>
                <p className="text-[9px] text-emerald-800 font-bold uppercase tracking-wider">
                  Anjuman Ghulaman-e-Qalandar
                </p>
              </div>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
              A collaborative spiritual platform to log, track, and celebrate the recitation of Durood Sharif worldwide. Join the live spiritual connection.
            </p>

            <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-800 bg-emerald-600/5 border border-emerald-600/10 w-fit px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3 text-emerald-700" />
              <span>{t('footer_presented_by')}</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-[11px] font-bold text-[#0a3a2f] uppercase tracking-widest border-b border-emerald-600/10 pb-1 w-fit">
              Navigation
            </h4>
            <div className="flex flex-col space-y-2 text-[11px] font-semibold text-slate-600">
              <Link href="/" className="hover:text-emerald-800 hover:underline transition-all">
                Dashboard
              </Link>
              <Link href="/events" className="hover:text-emerald-800 hover:underline transition-all">
                Religious Events
              </Link>
              <Link href="/about" className="hover:text-emerald-800 hover:underline transition-all">
                About
              </Link>
              <Link href="/features" className="hover:text-emerald-800 hover:underline transition-all">
                Product Features
              </Link>
            </div>
          </div>

          {/* Support & Legals Column */}
          <div className="md:col-span-4 space-y-2">
            <h4 className="text-[11px] font-bold text-[#0a3a2f] uppercase tracking-widest border-b border-emerald-600/10 pb-1 w-fit">
              Support & Help
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600">
              <Link href="/faqs" className="hover:text-emerald-800 hover:underline transition-all">FAQs</Link>
              <Link href="/support" className="hover:text-emerald-800 hover:underline transition-all">Support Help</Link>
              <Link href="/privacy" className="hover:text-emerald-800 hover:underline transition-all">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-emerald-800 hover:underline transition-all">Terms of Service</Link>
              <Link href="/delete-account" className="hover:text-red-700 hover:underline text-red-650 transition-all col-span-2 mt-0.5 flex items-center gap-1 font-bold">
                Delete Account
              </Link>
            </div>
          </div>

        </div>

        {/* Contact info row (Above bottom copyright line) */}
        <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 border-b border-emerald-600/10 text-[11px] font-semibold text-slate-600">
          <a href="mailto:anjumanghulamaneqalandar@gmail.com" className="flex items-center gap-1.5 hover:text-emerald-800 transition-colors">
            <Mail className="w-3.5 h-3.5 text-emerald-600" />
            <span>anjumanghulamaneqalandar@gmail.com</span>
          </a>
          <a href="tel:+923001234567" className="flex items-center gap-1.5 hover:text-emerald-800 transition-colors">
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span>+92 300 1234567</span>
          </a>
        </div>

        {/* Bottom Bar (Centered Copyright) */}
        <div className="pt-4 flex items-center justify-center text-[10px] font-bold text-slate-400">
          <p className="text-center">
            © {new Date().getFullYear()} {t('footer_copyright')}
          </p>
        </div>

      </div>
    </footer>
  );
}
