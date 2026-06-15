'use client';

import Link from 'next/link';
import { ChevronLeft, Sparkles, CheckCircle2, Award, BookOpen, Laptop, Smartphone, Languages, BarChart3, Calendar, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function FeaturesPage() {
  const { language, t } = useLanguage();

  const content = {
    en: {
      title: 'Product Features',
      subtitle: 'Advanced capabilities of the Global Durood Tracker platform',
      product_title: 'Durood Tracker Ecosystem',
      product_desc: 'The Durood Tracker is a modern digital platform designed for both web and mobile devices. It serves as a unified ledger for individuals and communities to record, visualize, and synchronize their daily recitations of Durood Sharif in real-time.',
      features_title: 'Key Application Features',
      
      feat1_title: 'Real-time Synchronization',
      feat1_items: [
        'Instant Updates: Counts increment global statistics in real-time.',
        'No reload required: Web sockets and live polling keep counters sync-fresh.',
        'Regional breakdown: View numbers segmented by province, country, and timezone.'
      ],
      
      feat2_title: 'Interactive Digital Tasbih',
      feat2_items: [
        'Haptic Feedback: Subtle vibrations on count clicks (supported on mobile devices).',
        'Custom target limits: Set daily count goals and receive notifications on completion.',
        'Single-tap log submission: Instantly submit your offline counting history to the cloud.'
      ],
      
      feat3_title: 'Multilingual Experience',
      feat3_items: [
        'Local Languages: Supports full translation across English, Urdu, and Sindhi.',
        'Direction handling: Automatically switches layout formatting from LTR to RTL.',
        'Easy transition: Toggle languages dynamically from the main header menu.'
      ],
      
      feat4_title: 'Analytics & Leaderboards',
      feat4_items: [
        'Interactive Charts: Weekly and monthly recitation statistics charts.',
        'Regional Standings: Compare active contributions from different cities.',
        'Top Reciters List: Weekly top reciter highlights to inspire competitive spirit.'
      ],
      
      feat5_title: 'Community Events',
      feat5_items: [
        'Event Schedules: Stay updated with upcoming spiritual gathering announcements.',
        'Mehfil gatherings: Virtual and physical location maps for collective recitations.',
        'Custom admin posts: Verified community events listed instantly by authorized desks.'
      ]
    },
    ur: {
      title: 'پروڈکٹ کی خصوصیات (Product Features)',
      subtitle: 'درود ٹریکر پلیٹ فارم کی اہم اور جدید خصوصیات',
      product_title: 'درود ٹریکر ایکو سسٹم',
      product_desc: 'درود ٹریکر ویب سائٹ اور موبائل ڈیوائسز کے لیے تیار کردہ ایک جدید ڈیجیٹل پلیٹ فارم ہے۔ یہ افراد اور کمیونٹیز کے لیے درود شریف کی روزمرہ کی تلاوتوں کو حقیقی وقت (Real-time) میں لاگ کرنے، دیکھنے اور یکجا کرنے کا ایک آسان ذریعہ فراہم کرتا ہے۔',
      features_title: 'ایپلی کیشن کی بنیادی خصوصیات',
      
      feat1_title: 'فوری اور لائیو ملاپ',
      feat1_items: [
        'فوری اپ ڈیٹس: ہر شمارہ لائیو گلوبل کاؤنٹر میں اسی سیکنڈ شامل ہوتا ہے۔',
        'بغیر ری لوڈ پیج: پولنگ سسٹم کے ذریعے اسکرین ہر وقت لائیو اپ ڈیٹ رہتی ہے۔',
        'علاقائی تقسیم: صوبوں، شہروں اور ممالک کی بنیاد پر درست گنتی کی تفریق۔'
      ],
      
      feat2_title: 'ڈیجیٹل تسبیح کاؤنٹر',
      feat2_items: [
        'ہپٹک فیڈ بیک: موبائل اسکرین پر کاؤنٹ کرنے پر وائبریشن کا احساس۔',
        'ذاتی ہدف کی ترتیب: روزانہ کا ہدف مقرر کریں اور پورا ہونے پر الرٹ حاصل کریں۔',
        'ایک کلک پر لاگ: اپنے پڑھے ہوئے کاؤنٹس کو فوراً سرورز پر ریکارڈ کرائیں۔'
      ],
      
      feat3_title: 'مختلف زبانوں کی سپورٹ',
      feat3_items: [
        'مادری زبانیں: انگریزی، اردو اور سندھی زبانوں کے لیے مکمل سپورٹ۔',
        'ڈائریکشن ہینڈلنگ: دائیں سے بائیں (RTL) لکھنے کے اصولوں کے مطابق خوبصورت لے آؤٹ۔',
        'آسان تبدیلی: ہیڈر بار سے کسی بھی وقت آسانی سے زبان تبدیل کریں۔'
      ],
      
      feat4_title: 'تجزیات اور لیڈر بورڈ',
      feat4_items: [
        'انٹرایکٹو گرافکس: ہفتہ وار اور ماہانہ بنیاد پر تلاوت کے تفصیلی چارٹس۔',
        'شہروں کا مقابلہ: مختلف شہروں سے ہونے والے کُل درود شریف کا موازنہ۔',
        'نمایاں نام: سب سے زیادہ پڑھنے والوں کے نام لیڈر بورڈ پر ظاہر ہونا۔'
      ],
      
      feat5_title: 'مذہبی و روحانی پروگرام',
      feat5_items: [
        'پروگراموں کے شیڈول: آنے والے پروگراموں اور محافل کے اعلانات۔',
        'محفلِ میلاد و حلقہ ذکر: اجتماعات کی لوکیشن اور آن لائن شرکت کی تفصیلات۔',
        'ایڈمن پوسٹس: تصدیق شدہ محافل کی معلومات فوری طور پر ہوم پیج پر آنا۔'
      ]
    },
    sd: {
      title: 'پراڊڪٽ جون خصوصيتون (Product Features)',
      subtitle: 'درود ٽريڪر پليٽ فارم جون اهم ۽ جديد خصوصيتون',
      product_title: 'درود ٽريڪر ايڪو سسٽم',
      product_desc: 'درود ٽريڪر ويب سائٽ ۽ موبائل ڊوائيسز لاءِ تيار ڪيل هڪ جديد ڊيجيٽل پليٽ فارم آهي. هي ماڻهن ۽ برادرين لاءِ درود شريف جي روزاني تلاوت کي ريئل ٽائيم ۾ لاگ ڪرڻ ۽ ڏسڻ جو گڏيل ذريعو آهي.',
      features_title: 'ايپليڪيشن جون بنيادي خصوصيتون',
      
      feat1_title: 'ريئل ٽائيم هم آهنگي',
      feat1_items: [
        'لائيواپڊيٽس: هر شمارو سڌو سنئون عالمي ڳڻپ ۾ شامل ٿئي ٿو.',
        'ريلوڊ کان پاڪ: ويب پيج تي معلومات خودڪار طريقي سان اپڊيٽ ٿئي ٿي.'
      ],
      
      feat2_title: 'ڊيجيٽل تسبیح ڪائونٽر',
      feat2_items: [
        'موبائل وائبریشن: ڳڻپ وقت هلڪي وائبريشن جي سهولت.',
        'شمار لاگ ڪرڻ: پڙهيل درود جو تعداد ويب سائيٽ تي داخل ڪرڻ.'
      ],
      
      feat3_title: 'گهڻ-زباني تجربو',
      feat3_items: [
        'ٽي ٻوليون: سنڌي، اردو ۽ انگريزيءَ جي مڪمل سهولت.',
        'RTL سپورٽ: سنڌي ۽ اردوءَ لاءِ سڄي کان کٻي يو آءِ ترتيب.'
      ],
      
      feat4_title: 'تجزيا ۽ ليڊربورڊ',
      feat4_items: [
        'ليڊربورڊ: سڀ کان وڌيڪ پڙهندڙن ۽ سرگرم شهرن جي لسٽ.'
      ],
      
      feat5_title: 'روحاني پروگرام ۽ محفلون',
      feat5_items: [
        'محفلن جا تفصيل: ميلاد شريف ۽ روحاني اجتماعات جا اعلانات.'
      ]
    }
  };

  const current = content[language] || content.en;

  return (
    <div className="min-h-[85vh] pb-16 px-4 md:px-8 max-w-6xl mx-auto flex flex-col justify-between pt-2 animate-fade-in-up relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-600/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-700/5 blur-3xl pointer-events-none" />

      <div className="w-full relative z-10">
        
        {/* Back Link */}
        <div className="mb-4 flex pt-2">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-xs transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> {t('nav_home')}
          </Link>
        </div>

        {/* Hero Header with Reduced Gaps */}
        <section className="text-center max-w-3xl mx-auto mb-6">
          <p className="font-arabic text-base md:text-lg text-emerald-700/80 mb-2 select-none leading-none animate-pulse">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <h1 className="text-2xl md:text-4.5xl font-extrabold text-[#0a3a2f] tracking-tight leading-none mb-2 select-none uppercase">
            {current.title}
          </h1>
          <p className="text-sm md:text-base text-emerald-850/80 leading-relaxed max-w-xl mx-auto mt-2 font-semibold">
            {current.subtitle}
          </p>
        </section>

        {/* Product Card with Reduced Gap */}
        <section className="max-w-4xl mx-auto mb-8">
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 md:p-8 hover:scale-[1.01] hover:border-emerald-600/20 transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 text-emerald-800 flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-emerald-700" />
            </div>
            <h3 className="text-lg md:text-xl font-extrabold text-[#0a3a2f] mb-3">
              {current.product_title}
            </h3>
            <p className="text-sm md:text-base text-slate-600 font-semibold leading-relaxed">
              {current.product_desc}
            </p>
          </div>
        </section>

        {/* Features Columns */}
        <section className="w-full">
          <div className="text-center mb-6">
            <span className="text-emerald-750 text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 border-b border-emerald-600/10 pb-2 max-w-xs mx-auto">
              <Sparkles className="w-4.5 h-4.5 text-emerald-650" /> {current.features_title}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3 hover:scale-[1.02] hover:border-emerald-600/30 transition-all duration-300 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-emerald-750" />
              </div>
              <h4 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{current.feat1_title}</h4>
              <ul className="text-xs md:text-sm text-slate-600 font-medium space-y-1 list-none pl-0 text-left w-full mt-1 border-t border-slate-100 pt-2">
                {current.feat1_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-650 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3 hover:scale-[1.02] hover:border-emerald-600/30 transition-all duration-300 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-emerald-750" />
              </div>
              <h4 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{current.feat2_title}</h4>
              <ul className="text-xs md:text-sm text-slate-600 font-medium space-y-1 list-none pl-0 text-left w-full mt-1 border-t border-slate-100 pt-2">
                {current.feat2_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-650 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3 hover:scale-[1.02] hover:border-emerald-600/30 transition-all duration-300 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
                <Languages className="w-5 h-5 text-emerald-750" />
              </div>
              <h4 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{current.feat3_title}</h4>
              <ul className="text-xs md:text-sm text-slate-600 font-medium space-y-1 list-none pl-0 text-left w-full mt-1 border-t border-slate-100 pt-2">
                {current.feat3_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-650 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 4 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3 hover:scale-[1.02] hover:border-emerald-600/30 transition-all duration-300 shadow-sm md:col-span-1">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-emerald-750" />
              </div>
              <h4 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{current.feat4_title}</h4>
              <ul className="text-xs md:text-sm text-slate-600 font-medium space-y-1 list-none pl-0 text-left w-full mt-1 border-t border-slate-100 pt-2">
                {current.feat4_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-650 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 5 */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center flex flex-col items-center gap-3 hover:scale-[1.02] hover:border-emerald-600/30 transition-all duration-300 shadow-sm md:col-span-2">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-emerald-750" />
              </div>
              <h4 className="text-sm md:text-base font-extrabold text-[#0a3a2f]">{current.feat5_title}</h4>
              <ul className="text-xs md:text-sm text-slate-600 font-medium space-y-1 list-none pl-0 text-left w-full mt-1 border-t border-slate-100 pt-2">
                {current.feat5_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="text-emerald-650 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
