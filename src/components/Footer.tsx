'use client';

import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Mail, Phone, MapPin, Heart, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  // Hide footer on authentication and profile screens to fit within a single view without scrolling
  const isAuthPage = ['/login', '/signup', '/verify', '/forgot-password', '/reset-password', '/profile'].includes(pathname);
  if (isAuthPage) return null;

  return (
    <footer className="w-full mt-20 border-t border-emerald-600/10 bg-white/70 backdrop-blur-md text-slate-600 select-none">
      <div className="max-w-6xl mx-auto px-4 py-12 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-emerald-600/5">
          {/* About Column */}
          <div className="space-y-4">
            <h3 className="text-[#0a3a2f] font-extrabold text-lg flex items-center gap-2">
              <span className="text-xl">📿</span> Global Durood Tracker
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed font-medium">
              Join millions worldwide in logging and visualising Durood Sharif recitations. Every salawat contributes to a global spiritual stream.
            </p>
            <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold bg-emerald-50 w-fit px-3 py-1.5 rounded-full border border-emerald-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{t('footer_presented_by')}</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-4 md:pl-12">
            <h4 className="text-[#0a3a2f] font-bold text-sm uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link href="/" className="hover:text-emerald-700 transition-colors flex items-center gap-1 group">
                  Dashboard
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-emerald-700 transition-colors flex items-center gap-1 group">
                  Religious Events
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-emerald-700 transition-colors flex items-center gap-1 group">
                  My Profile
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="space-y-4">
            <h4 className="text-[#0a3a2f] font-bold text-sm uppercase tracking-wider">Contact & Support</h4>
            <ul className="space-y-3.5 text-sm font-medium">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400 font-bold">Email Address</p>
                  <a href="mailto:anjumanghulamaneqalandar@gmail.com" className="hover:text-emerald-700 transition-colors font-semibold">
                    anjumanghulamaneqalandar@gmail.com
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400 font-bold">Phone Support</p>
                  <a href="tel:+923001234567" className="hover:text-emerald-700 transition-colors font-semibold">
                    +92 300 1234567
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-400 font-bold">Location</p>
                  <span className="font-semibold text-slate-755">Karachi, Pakistan</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500/80">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {t('footer_copyright')}
          </p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for the Ummah
          </p>
        </div>
      </div>
    </footer>
  );
}
