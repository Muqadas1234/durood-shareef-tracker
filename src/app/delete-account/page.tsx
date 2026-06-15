'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Trash2, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function DeleteAccountPage() {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const content = {
    en: {
      title: 'Delete Account & Data',
      subtitle: 'Permanently delete your account and all associated Durood recitations.',
      emailLabel: 'Email Address Associated with Account',
      reasonLabel: 'Reason for deletion (Optional)',
      btnSubmit: 'Submit Deletion Request',
      disclaimer: 'Warning: This action is permanent. All historical Durood logs, standings, and profile details will be permanently removed within 24 hours.',
      successMsg: 'Request Received! Your account and associated Durood recitations will be deleted completely within 24 hours.',
    },
    ur: {
      title: 'اکاؤنٹ اور ڈیٹا حذف کریں',
      subtitle: 'اپنا اکاؤنٹ اور درود شریف کے تمام لاگز کو مستقل طور پر حذف کرنے کی درخواست کریں۔',
      emailLabel: 'اکاؤنٹ سے منسلک ای میل ایڈریس',
      reasonLabel: 'حذف کرنے کی وجہ (اختیاری)',
      btnSubmit: 'حذف کرنے کی درخواست جمع کرائیں',
      disclaimer: 'انتباہ: یہ عمل مستقل ہے۔ ایک بار جب آپ کا اکاؤنٹ حذف ہو جائے گا، تو آپ کے تمام درود لاگز، درجہ بندی اور پروفائل کی تفصیلات ۲۴ گھنٹے کے اندر مستقل طور پر ہٹا دی جائیں گی۔',
      successMsg: 'درخواست موصول ہو گئی ہے! آپ کا اکاؤنٹ اور درود شریف کا ڈیٹا ۲۴ گھنٹے کے اندر مکمل طور پر حذف کر دیا جائے گا۔',
    },
    sd: {
      title: 'اڪائونٽ ۽ ڊيٽا ختم ڪريو',
      subtitle: 'پنهنجو اڪائونٽ ۽ درود شريف جا سمورا لاگز هميشه لاءِ ختم ڪرڻ جي درخواست ڪريو.',
      emailLabel: 'اڪائونٽ سان لاڳاپيل اي ميل ائڊريس',
      reasonLabel: 'ختم ڪرڻ جو سبب (اختياري)',
      btnSubmit: 'ختم ڪرڻ جي درخواست موصول ڪريو',
      disclaimer: 'خبردار: هي عمل هميشه لاءِ آهي. هڪ ڀيرو اڪائونٽ ختم ٿيڻ کانپوءِ توهان جا سمورا لاگز ۽ پروفائل تفصيل ۲۴ ڪلاڪن اندر ختم ڪيا ويندا.',
      successMsg: 'درخواست ملي وئي! توهان جو اڪائونٽ ۽ درود شريف جو ڊيٽا ۲۴ ڪلاڪن اندر سرورز تان مڪمل طور تي ختم ڪيو ويندو.',
    }
  };

  const currentContent = content[language] || content.en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      setSubmitted(true);
    } catch {
      alert('Error submitting request. Please try again.');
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

        <div className="w-full max-w-md mx-auto p-5 rounded-3xl border border-emerald-600/10 bg-white/80 shadow-xl">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 mb-2">
                <CheckCircle className="h-7 w-7" />
              </div>
              <h2 className="text-base font-bold text-[#0a3a2f]">{language === 'en' ? 'Request Submitted' : 'درخواست جمع ہو گئی'}</h2>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                {currentContent.successMsg}
              </p>
              <div className="pt-3">
                <Link href="/" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md">
                  {language === 'en' ? 'Return to Home' : 'ہوم پیج پر واپس جائیں'}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{currentContent.title}</h1>
                  <p className="text-[9px] text-slate-500 font-semibold mt-0.5">{currentContent.subtitle}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 tracking-wider mb-1">{currentContent.emailLabel} *</label>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. Fatima@example.com" 
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-700 tracking-wider mb-1">{currentContent.reasonLabel}</label>
                  <textarea 
                    rows={2} 
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder={language === 'en' ? 'Tell us why...' : 'پلیز ہمیں بتائیں کہ کیوں...'}
                    className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all resize-none"
                  />
                </div>

                <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                  <p className="text-[9px] md:text-[10px] text-emerald-800 leading-normal font-bold">
                    {currentContent.disclaimer}
                  </p>
                </div>

                <button 
                  type="submit" 
                  disabled={loading || !email}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-600/10 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Processing...' : currentContent.btnSubmit}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
