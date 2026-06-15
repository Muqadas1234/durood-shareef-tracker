'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, HelpCircle, ChevronDown, MessageCircle, Info, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function FaqsPage() {
  const { language, t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = {
    en: [
      {
        q: 'What is the purpose and origin of Durood Tracker?',
        a: 'The Durood Tracker is designed to track, celebrate, and motivate community-wide recitations of Durood Sharif globally. Created under Anjuman Ghulaman-e-Qalandar, it provides a centralized platform to encourage collective blessings. Logged counts update our interactive stats, charts, and leaderboards in real-time, helping regional clusters motivate each other.'
      },
      {
        q: 'How do I log a recitation correctly?',
        a: 'Navigate to the "Log Recitation" form on the home dashboard. Fill in your name (or choose "Anonymous" to hide your identity), input the count of Durood recitations you completed, select your city and country, then tap "Log". Alternatively, you can use our interactive Digital Tasbih to count in real-time and submit your count with a single click.'
      },
      {
        q: 'What are regional leaderboards and analytics charts?',
        a: 'Regional leaderboards compile count submissions based on city and country, showcasing active regions. The analytics section includes daily and weekly charts displaying aggregate counters. This promotes healthy spiritual inspiration across different locations worldwide.'
      },
      {
        q: 'How are religious events announced and managed?',
        a: 'Our administrators post weekly and annual gatherings (such as Mehfil-e-Milad, Halqa-e-Dhikr, and regional gathering updates) via the secure Admin portal. These active events appear on the website and mobile app homepages so users can stay informed about upcoming spiritual programs.'
      },
      {
        q: 'Can I delete my logged recitations or completely close my account?',
        a: 'Yes, you retain full ownership of your data. If you want to permanently erase your profile credentials, display name, and all associated Durood count records from our system, visit our "Delete Account" page and submit your request. All associated records will be fully purged within 24 hours.'
      },
      {
        q: 'Is my email or personal data sold to third parties?',
        a: 'Absolutely not. We maintain a zero-commercial advertising policy. Your email address is strictly used for logging in, password recovery, verification, and critical support updates. We do not use advertising trackers, pixel tags, or behavioral profiling cookies.'
      }
    ],
    ur: [
      {
        q: 'درود ٹریکر کا مقصد اور آغاز کیا ہے؟',
        a: 'درود ٹریکر کا مقصد دنیا بھر میں درود شریف کی تلاوت کو ٹریک کرنا اور مسلمانوں میں اس کی ترغیب پیدا کرنا ہے۔ یہ انجمن غلامانِ قلندر کے زیرِ انتظام ایک منفرد پلیٹ فارم ہے جہاں پڑھے گئے درود کی تعداد لائیو لیڈر بورڈ اور گراف پر ظاہر ہوتی ہے تاکہ دوسرے بھی متاثر ہو کر پڑھیں۔'
      },
      {
        q: 'میں اپنی تلاوت کو کس طرح درست طریقے سے درج کروں؟',
        a: 'ہوم پیج پر موجود "درود لاگ کریں" کے فارم پر جائیں۔ اپنا نام درج کریں (یا گمنام رہنے کا انتخاب کریں)، پڑھے گئے درود کی تعداد لکھیں، اپنے شہر اور ملک کا نام منتخب کریں، اور لاگ بٹن دبائیں۔ اس کے علاوہ، آپ ویب سائٹ پر موجود ڈیجیٹل تسبیح کاؤنٹر کے ذریعے بھی درود پڑھ کر براہِ راست جمع کر سکتے ہیں۔'
      },
      {
        q: 'علاقائی لیڈر بورڈ اور گراف سے کیا مراد ہے؟',
        a: 'علاقائی لیڈر بورڈ آپ کے منتخب کردہ شہر اور ملک کی بنیاد پر درود شریف کی تعداد کو جمع کر کے دکھاتا ہے۔ اس سے مختلف شہروں کے صارفین میں ایک دوسرے سے بڑھ کر درود پاک پڑھنے کا جذبہ پیدا ہوتا ہے۔'
      },
      {
        q: 'مذہبی پروگراموں کا اعلان کیسے اور کہاں کیا جاتا ہے؟',
        a: 'ایپ اور ویب سائٹ کے منتظمین (Admins) ہفتہ وار اور سالانہ محافل (جیسے محفلِ میلاد یا حلقۂ ذکر) کی تفصیلات ایڈمن پورٹل سے پوسٹ کرتے ہیں۔ یہ تمام پروگرامز ہوم پیج پر لائیو نظر آتے ہیں تاکہ آپ وقت پر شریک ہو سکیں۔'
      },
      {
        q: 'کیا میں اپنے لاگز یا اکاؤنٹ کو مستقل حذف کر سکتا ہوں؟',
        a: 'جی ہاں، آپ کو اپنے ڈیٹا پر مکمل کنٹرول حاصل ہے۔ اگر آپ اپنے لاگز اور سائن اپ کی معلومات سرورز سے ہمیشہ کے لیے مٹانا چاہتے ہیں، تو "اکاؤنٹ حذف کریں" والے لنک پر جا کر درخواست بھیجیں۔ آپ کی تفصیلات ۲۴ گھنٹوں میں مستقل طور پر صاف کر دی جائیں گی۔'
      },
      {
        q: 'کیا میرا ڈیٹا یا ای میل اشتہارات کے لیے فروخت کیا جاتا ہے؟',
        a: 'ہرگز نہیں۔ ہم کوئی کمرشل اشتہارات نہیں چلاتے اور نہ ہی آپ کا ڈیٹا کسی اشتہاری کمپنی کو فروخت کرتے ہیں۔ ای میل صرف پاس ورڈ کی تبدیلی اور سیکیورٹی الرٹس کے لیے استعمال ہوتی ہے۔'
      }
    ],
    sd: [
      {
        q: 'درود ٽريڪر جو مقصد ۽ شروعات ڇا آهي؟',
        a: 'درود ٽريڪر جو مقصد سڄي دنيا ۾ درود شريف جي تلاوت کي ٽريڪ ڪرڻ ۽ ترغيب ڏيڻ آهي. هي پليٽ فارم انجمن غلامانِ قلندر جي نگرانيءَ ۾ هلندڙ آهي.'
      },
      {
        q: 'مان تلاوت ڪيئن لاگ ڪيان؟',
        a: '"درود لاگ ڪريو" صفحي تي وڃو، پنهنجو نالو لکو (يا گمنام هجو)، درود جو تعداد ۽ پنهنجو شهر چونڊي لاگ ڪريو. يا لائيڊ تسبیح پڻ استعمال ڪري سگهو ٿا.'
      },
      {
        q: 'ڇا مان پنهنجو اڪائونٽ ختم ڪري سگهان ٿو؟',
        a: 'جي ها، توهان "اڪائونٽ ختم ڪريو" صفحي تان پنهنجو سمورو رڪارڊ هميشه لاءِ ۲۴ ڪلاڪن اندر مٽائي سگهو ٿا.'
      },
      {
        q: 'ڇا منهنجي معلومات ڪنهن کي وڪرو ڪئي ويندي آهي؟',
        a: 'نه، اسان جو پليٽ فارم اشتهارن کان پاڪ آهي. توهان جي اي ميل صرف پاسورڊ ري سيٽ ڪرڻ لاءِ استعمال ٿيندي آهي.'
      }
    ]
  };

  const currentFaqs = faqs[language] || faqs.en;

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-[85vh] pb-12 px-4 md:px-8 max-w-4xl mx-auto flex flex-col pt-8 animate-fade-in-up relative overflow-hidden">
      <div className="w-full relative z-10">
        
        {/* Back Link */}
        <div className="mb-4 flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-xs transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> {t('nav_home')}
          </Link>
        </div>

        <div className="w-full max-w-3xl mx-auto p-6 md:p-8 rounded-3xl border border-emerald-600/10 bg-white shadow-xl animate-fade-in">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-[#0a3a2f]">
                {language === 'en' ? 'Frequently Asked Questions' : language === 'ur' ? 'اکثر پوچھے گئے سوالات' : 'پڇيا ويندڙ سوال'}
              </h1>
              <p className="text-xs text-slate-500 font-bold mt-1">
                {language === 'en' 
                  ? 'Detailed guidelines and support answers about Durood Tracker.' 
                  : 'درود ٹریکر کے متعلق اہم سوالات کے تفصیلی جوابات۔'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {currentFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div 
                  key={index} 
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm hover:border-emerald-600/20"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-4 md:p-5 text-left font-extrabold text-sm md:text-base text-slate-800 hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    <span className="pr-4 flex gap-2 items-center">
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs md:text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-4 animate-fade-in-up font-semibold bg-emerald-50/10">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
