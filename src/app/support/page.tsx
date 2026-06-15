'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function SupportPage() {
  const { language, t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const content = {
    en: {
      title: 'Contact Support',
      subtitle: 'Send us a message and we will respond shortly.',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      msgLabel: 'Your Message',
      btnSubmit: 'Send Message',
      successMsg: 'Thank you! Your message has been received. Our support team will contact you back via email shortly.',
      infoTitle: 'Support Details',
      infoText: 'Reach out directly through our email or support phone line.',
    },
    ur: {
      title: 'رابطہ اور سپورٹ',
      subtitle: 'ہمیں پیغام بھیجیں، ہم جلد ہی جواب دیں گے۔',
      nameLabel: 'پورا نام',
      emailLabel: 'ای میل ایڈریس',
      msgLabel: 'آپ کا پیغام',
      btnSubmit: 'پیغام بھیجیں',
      successMsg: 'شکریہ! آپ کا پیغام ہمیں مل گیا ہے۔ ہماری سپورٹ ٹیم جلد ہی آپ سے ای میل کے ذریعے رابطہ کرے گی۔',
      infoTitle: 'سپورٹ کی تفصیلات',
      infoText: 'آپ براہ راست ہمارے ای میل یا فون لائن کے ذریعے بھی ہم سے رابطہ کر سکتے ہیں۔',
    },
    sd: {
      title: 'رابطو ۽ سپورٽ',
      subtitle: 'اسان کي پيغام موڪليو، اسان جلد جواب ڏينداسين.',
      nameLabel: 'پورو نالو',
      emailLabel: 'اي ميل ائڊريس',
      msgLabel: 'توهان جو پيغام',
      btnSubmit: 'پيغام موڪليو',
      successMsg: 'مهرباني! توهان جو پيغام ملي ويو آهي. اسان جي سپورٽ ٽيم جلد ئي اي ميل ذريعي رابطو ڪندي.',
      infoTitle: 'سپورٽ تفصيل',
      infoText: 'توهان سڌو سنئون اسان جي اي ميل يا فون نمبر تي به رابطو ڪري سگهو ٿا.',
    }
  };

  const currentContent = content[language] || content.en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setLoading(true);

    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        alert(data.error || 'Failed to send. Please try again.');
      }
    } catch (err) {
      console.error('Support dispatch error:', err);
      alert('Failed to send. Please check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] pb-8 px-4 md:px-8 max-w-4xl mx-auto flex flex-col pt-6 animate-fade-in-up relative overflow-hidden">
      <div className="w-full relative z-10">
        <div className="mb-4 flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-[10px] transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> {t('nav_home')}
          </Link>
        </div>

        <div className="w-full max-w-3xl mx-auto p-5 rounded-3xl border border-emerald-600/10 bg-white/80 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Form */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fdfaf4] text-emerald-750 shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{currentContent.title}</h1>
                  <p className="text-[9px] text-slate-500 font-semibold mt-0.5">{currentContent.subtitle}</p>
                </div>
              </div>

              {submitted ? (
                <div className="text-center py-6 space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0a3a2f]">{language === 'en' ? 'Inquiry Sent!' : 'انکوائری بھیج دی گئی'}</h3>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed">{currentContent.successMsg}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-700 tracking-wider mb-1">{currentContent.nameLabel} *</label>
                    <input 
                      type="text" 
                      required 
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Fatima" 
                      className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-700 tracking-wider mb-1">{currentContent.emailLabel} *</label>
                    <input 
                      type="email" 
                      required 
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="fatima@example.com" 
                      className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-700 tracking-wider mb-1">{currentContent.msgLabel} *</label>
                    <textarea 
                      rows={3} 
                      required
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder={language === 'en' ? 'Write here...' : 'یہاں لکھیں...'}
                      className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all resize-none"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {loading ? 'Sending...' : currentContent.btnSubmit}
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Info details */}
            <div className="bg-[#fdfaf4] rounded-2xl p-5 border border-slate-100 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-extrabold text-[#0a3a2f] mb-1">{currentContent.infoTitle}</h2>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">{currentContent.infoText}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-150 flex items-center justify-center text-emerald-700 shadow-sm shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Email Address</p>
                      <a href="mailto:anjumanghulamaneqalandar@gmail.com" className="text-xs font-bold text-emerald-800 hover:underline">anjumanghulamaneqalandar@gmail.com</a>
                    </div>
                  </div>

                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-150 flex items-center justify-center text-emerald-700 shadow-sm shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Call Desk</p>
                      <a href="tel:+923001234567" className="text-xs font-bold text-emerald-800 hover:underline">+92 300 1234567</a>
                    </div>
                  </div>

                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-150 flex items-center justify-center text-emerald-700 shadow-sm shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Location</p>
                      <p className="text-xs font-bold text-slate-700">Karachi, Pakistan</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 mt-4 text-[9px] text-slate-400 font-bold tracking-wider text-center uppercase">
                Anjuman Ghulaman-e-Qalandar
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
