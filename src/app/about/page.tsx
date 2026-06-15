'use client';

import Link from 'next/link';
import { ChevronLeft, Compass, Users } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function AboutPage() {
  const { language, t } = useLanguage();

  const content = {
    en: {
      title: 'About Us',
      subtitle: 'Connecting hearts through the remembrance of the Holy Prophet ﷺ',
      org_title: 'Anjuman Ghulaman-e-Qalandar',
      org_desc: 'Anjuman Ghulaman-e-Qalandar is a spiritual organization dedicated to spreading peace, love, and devotion. Our goal is to cultivate a deep attachment to the Prophet Muhammad ﷺ by promoting the abundant recitation of Durood Sharif (Salawat) across the globe.',
      mission_title: 'Our Spiritual Mission',
      mission_desc: 'Through collective remembrance, we aim to build a cohesive spiritual atmosphere. By showing live participation, we hope to motivate the entire Ummah to send blessings and prayers upon the Holy Prophet ﷺ continuously.',
    },
    ur: {
      title: 'تعارف (About Us)',
      subtitle: 'حضورِ اکرم ﷺ کی یاد کے ذریعے دلوں کو جوڑنا',
      org_title: 'انجمن غلامانِ قلندر',
      org_desc: 'انجمن غلامانِ قلندر ایک روحانی تنظیم ہے جو امن، محبت اور عقیدت کے فروغ کے لیے کوشاں ہے۔ ہمارا مقصد دنیا بھر میں درود شریف (صلوات) کی کثرتِ تلاوت کو فروغ دے کر حضور اکرم ﷺ کے ساتھ گہرا قلبی و روحانی تعلق قائم کرنا ہے۔',
      mission_title: 'ہمارا روحانی مقصد',
      mission_desc: 'اجتماعی ذکر کے ذریعے ہمارا مقصد ایک پرسکون روحانی ماحول پیدا کرنا ہے۔ براہ راست عالمی شرکت کو دکھا کر، ہم پوری امت کی حوصلہ افزائی کرنا چاہتے ہیں تاکہ وہ سرورِ کائنات ﷺ پر مستقل درود و سلام بھیجیں۔',
    },
    sd: {
      title: 'تعارف (About Us)',
      subtitle: 'حضورِ اڪرم ﷺ جي ياد ذريعي دلين کي جوڙڻ',
      org_title: 'انجمن غلامانِ قلندر',
      org_desc: 'انجمن غلامانِ قلندر هڪ روحاني تنظيم آهي جيڪا امن، محبت ۽ عقيدت پکيڙڻ لاءِ ڪوشان آهي. اسان جو مقصد سڄي دنيا ۾ درود شريف جي ڪثرت سان تلاوت کي هٿي وٺرائي حضور اڪرم ﷺ سان گهرو تعلق قائم ڪرڻ آهي.',
      mission_title: 'اسان جو روحاني مقصد',
      mission_desc: 'اجتماعي ذڪر ذريعي اسان جو مقصد هڪ روحاني ماحول پيدا ڪرڻ آهي. سڌي سنئون عالمي شرڪت کي ڏيکاري، اسان سڄي امت کي حضورِ اڪرم ﷺ تي مسلسل درود ۽ سلام موڪلڻ لاءِ همٿائڻ چاهيون ٿا.',
    }
  };

  const current = content[language] || content.en;

  return (
    <div className="min-h-[85vh] pb-12 px-4 md:px-8 max-w-4xl mx-auto flex flex-col pt-6 animate-fade-in-up relative overflow-hidden">
      
      {/* Main Container */}
      <div className="w-full relative z-10">
        
        {/* Back navigation button - tighter margin */}
        <div className="mb-4 flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-[10px] transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> {t('nav_home')}
          </Link>
        </div>

        {/* Hero Section - compact height & margins */}
        <section className="text-center max-w-2xl mx-auto mb-6">
          <p className="font-arabic text-base text-emerald-700/80 mb-1 select-none leading-none animate-pulse">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0a3a2f] tracking-tight leading-none mb-1 select-none uppercase">
            {current.title}
          </h1>
          <p className="text-xs text-slate-500 font-bold max-w-xl mx-auto mt-2 leading-relaxed">
            {current.subtitle}
          </p>
        </section>

        {/* Info Card blocks wrapper */}
        <div className="space-y-4 max-w-2xl mx-auto">
          {/* Presentation Card */}
          <section className="bg-white border border-slate-200 shadow-3xs rounded-3xl p-5 hover:scale-[1.01] transition-all duration-300">
            <div className="w-9 h-9 rounded-xl bg-emerald-655/5 text-emerald-850 flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-emerald-700" />
            </div>
            <h3 className="text-sm md:text-base font-extrabold text-[#0a3a2f] mb-2">
              {current.org_title}
            </h3>
            <p className="text-xs text-slate-600 font-semibold leading-relaxed">
              {current.org_desc}
            </p>
          </section>

          {/* Mission Section */}
          <section className="w-full bg-white rounded-3xl p-5 text-center relative overflow-hidden border border-slate-200 shadow-3xs">
            <div className="w-9 h-9 rounded-xl bg-[#0a3a2f]/5 text-[#0a3a2f] flex items-center justify-center mb-3 mx-auto">
              <Compass className="w-5 h-5 text-emerald-750" />
            </div>
            <h3 className="text-sm font-extrabold text-[#0a3a2f] mb-2">
              {current.mission_title}
            </h3>
            <p className="text-xs text-slate-600 font-semibold leading-relaxed max-w-xl mx-auto">
              {current.mission_desc}
            </p>
          </section>
        </div>

      </div>
    </div>
  );
}
