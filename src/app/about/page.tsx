'use client';

import Link from 'next/link';
import { 
  ChevronLeft, Star, User, GraduationCap, Heart, Briefcase, 
  BookOpen, Sparkles, HandHeart, Award, CloudMoon, Flower2, 
  MapPin, Crown 
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#fdfaf4] pb-16 px-4 md:px-8 pt-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
        
        {/* Back navigation button */}
        <div className="flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-sm transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> {t('nav_home')}
          </Link>
        </div>

        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto">
          <p className="font-arabic text-xl md:text-2xl text-emerald-700/80 mb-4 select-none leading-none animate-pulse">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0a3a2f] tracking-tight mb-2 uppercase">
            About Us
          </h1>
          <h2 className="text-lg md:text-xl font-bold text-emerald-700 mb-6">
            Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA)
          </h2>
        </section>

        <div className="space-y-6 max-w-4xl mx-auto">
          
          {/* Section 1: Introduction */}
          <SectionCard icon={<Star />} title="Introduction">
            <p className="text-slate-700 leading-relaxed font-medium">
              Hazrat Qazi Mir Muhammad, popularly known as Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (Rahmatullah Alaih), was a distinguished Sufi saint, spiritual guide, scholar, educator, and preacher who dedicated his life to the service of Islam, the promotion of Durood-o-Salam, and the spiritual development of humanity. Affectionately known as "Mubarak Miral Sain" among his followers, devotees, and admirers, he inspired countless individuals through his wisdom, humility, and devotion to the teachings of Islam. His lifelong commitment to spreading the love of Allah and His Beloved Prophet Muhammad ﷺ earned him immense respect and admiration throughout Pakistan and beyond.
            </p>
          </SectionCard>

          {/* Section 2: Personal Information */}
          <SectionCard icon={<User />} title="Personal Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-medium">
              <InfoRow label="Full Name" value="Hazrat Qazi Mir Muhammad Ahmed Ali Qureshi Qalandar (RA)" />
              <InfoRow label="Father" value="Hazrat Qazi Mian Jan Muhammad Qureshi (RA)" />
              <InfoRow label="Mother" value="Bibi Maryam (RA)" />
              <InfoRow label="Date of Birth" value="11 Jamadi-ul-Sani 1351 AH (Corresponding to 1 October 1933)" />
              <InfoRow label="Place of Birth" value="Goth Taga Sharif, Sindh, Pakistan" />
            </div>
          </SectionCard>

          {/* Section 3: Education */}
          <SectionCard icon={<GraduationCap />} title="Education">
            <p className="text-slate-700 leading-relaxed font-medium">
              Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) received his primary education in Taga Sharif, where he developed a strong foundation in both religious and academic learning. His passion for knowledge led him to pursue higher education, earning a Double Master's Degree (M.A.). He further enhanced his academic qualifications by completing Postgraduate Studies in Advanced Educational Studies from the University of Reading, United Kingdom. His unique combination of spiritual wisdom and modern education enabled him to serve society effectively as a scholar, educator, and spiritual mentor.
            </p>
          </SectionCard>

          {/* Section 4: Marriage and Family */}
          <SectionCard icon={<Heart />} title="Marriage and Family">
            <p className="text-slate-700 leading-relaxed font-medium mb-4">
              In 1962, Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) married the daughter of Faqeer Syed Bilawal Khan. Alongside his spiritual and social responsibilities, he maintained a devoted family life rooted in Islamic values and service to humanity.
            </p>
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
              <p className="font-bold text-emerald-800 mb-2">Allah blessed him with three sons and two daughters:</p>
              <ul className="list-disc list-inside text-emerald-700 font-medium space-y-1 ml-2">
                <li>Baba Sain Major Asghar Ali Qureshi</li>
                <li>Baba Sain Safdar Ali Qureshi</li>
                <li>Baba Sain Akbar Ali Qureshi</li>
              </ul>
            </div>
            <p className="text-slate-700 leading-relaxed font-medium mt-4">
              His family continued to uphold the values of faith, devotion, service, and spirituality that he exemplified throughout his life.
            </p>
          </SectionCard>

          {/* Section 5: Academic, Professional and Administrative Services */}
          <SectionCard icon={<Briefcase />} title="Academic, Professional and Administrative Services">
            <p className="text-slate-700 leading-relaxed font-medium mb-4">
              Throughout his distinguished career, he served in various educational and administrative positions:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              <ServiceItem text="Primary Teacher" />
              <ServiceItem text="Head Master" />
              <ServiceItem text="College Professor" />
              <ServiceItem text="National Book Foundation" />
              <ServiceItem text="Secretary, UGC" />
              <ServiceItem text="Chairman, Inspection Commission" />
              <ServiceItem text="Member, Permanent Inspection Commission" />
            </div>
            <p className="text-slate-700 leading-relaxed font-medium">
              In addition, he served in the Sharia Department, where he devoted himself to explaining and interpreting the teachings of the Holy Quran.
            </p>
          </SectionCard>

          {/* Section 6: Literary and Scholarly Contributions */}
          <SectionCard icon={<BookOpen />} title="Literary and Scholarly Contributions">
            <p className="text-slate-700 leading-relaxed font-medium mb-4">
              His notable works include:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-emerald-800 font-bold bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
              <li>Shah Abdul Latif – A Great Sufi Saint</li>
              <li>Maulana Jalaluddin Rumi</li>
              <li>Arabic Contribution Towards Civilization of Sindh</li>
              <li>Shahadat Qalandar</li>
              <li>Hazrat Qalandar Lal Shahbaz Marwandi</li>
            </ol>
            <p className="text-slate-700 leading-relaxed font-medium mt-4">
              These works continue to serve as valuable resources for students, researchers, and seekers of spiritual knowledge.
            </p>
          </SectionCard>

          {/* Section 7: Spiritual Journey and Khilafat */}
          <SectionCard icon={<Sparkles />} title="Spiritual Journey and Khilafat">
            <p className="text-slate-700 leading-relaxed font-medium mb-4">
              He belonged to the Owaisi Qalandari Silsila, a respected spiritual order connected through Hazrat Ghaus Baha-ul-Haq Multani (RA), whose lineage traces back to the descendants of Hazrat Imam Ali (RA).
            </p>
            <p className="text-slate-700 leading-relaxed font-medium bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
              In 1952, he was granted Spiritual Succession (Khilafat) and formally embarked upon his mission of spiritual guidance and service.
            </p>
          </SectionCard>

          {/* Section 8: Promotion of Durood-o-Salam */}
          <SectionCard icon={<HandHeart />} title="Promotion of Durood-o-Salam">
            <p className="text-slate-700 leading-relaxed font-medium mb-4">
              Beginning around 1952, he actively encouraged Muslims to recite Durood Sharif regularly and organized gatherings dedicated to Salat and Salam upon the Holy Prophet Muhammad ﷺ.
            </p>
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-xl">
              <p className="text-emerald-800 font-medium">
                The Youth Association of Ghulaman-e-Qalandar (RA) was established on 12 March 1988 to unite those attending gatherings of Salat and Salam.
              </p>
            </div>
          </SectionCard>

          {/* Grid for shorter sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 9: Retirement */}
            <SectionCard icon={<Award />} title="Retirement" className="h-full">
              <p className="text-slate-700 leading-relaxed font-medium">
                In 1993, he retired from formal professional responsibilities. He continued serving in the Sharia Department and remained engaged in explaining and interpreting the Holy Quran.
              </p>
            </SectionCard>

            {/* Section 10: Illness and Final Days */}
            <SectionCard icon={<CloudMoon />} title="Illness and Final Days" className="h-full">
              <p className="text-slate-700 leading-relaxed font-medium">
                During later years, he experienced serious health challenges and was admitted to NMI Hospital (Spinal ICU). Despite physical difficulties, he remained spiritually steadfast.
              </p>
            </SectionCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 11: Wisal Mubarak */}
            <SectionCard icon={<Flower2 />} title="Wisal Mubarak (Passing Away)" className="h-full">
              <p className="text-slate-700 leading-relaxed font-medium">
                He departed from this world on 6 July 2001, corresponding to 14 Rabi-us-Sani 1422 AH, at approximately 1:30 AM.
              </p>
            </SectionCard>

            {/* Section 12: Shrine and Resting Place */}
            <SectionCard icon={<MapPin />} title="Shrine and Resting Place" className="h-full">
              <p className="text-slate-700 leading-relaxed font-medium">
                The blessed shrine is located at the Shrine of Qalandar in the old city of Lal Bagh, Sehwan Sharif.
              </p>
            </SectionCard>
          </div>

          {/* Section 13: Specially Selected Durood */}
          <section className="bg-gradient-to-br from-[#0a3a2f] to-emerald-900 rounded-3xl p-8 text-center shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Star className="w-32 h-32 text-white" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-emerald-100 mb-6 uppercase tracking-widest">Specially Selected Durood</h3>
              <p className="font-arabic text-3xl md:text-4xl text-white leading-[2.5] mb-6">
                اللهم صل على سيدنا محمد النبي الأمي وعلى آله وأصحابه وبارك وسلم
              </p>
              <div className="w-16 h-1 bg-emerald-500/50 mx-auto rounded-full mb-6"></div>
              <p className="text-emerald-50/90 font-medium leading-relaxed italic max-w-2xl mx-auto">
                "O Allah, send blessings upon our master Muhammad, the unlettered Prophet, and upon his family and companions, and grant them Your blessings and peace."
              </p>
            </div>
          </section>

          {/* Section 14: Legacy */}
          <SectionCard icon={<Crown />} title="Legacy">
            <p className="text-slate-700 leading-relaxed font-medium">
              Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) left behind a lasting legacy of faith, knowledge, spirituality, and service. Through his teachings, writings, educational contributions, promotion of Durood-o-Salam, and spiritual guidance, he touched the lives of countless individuals. His mission continues through his family, followers, and organizations dedicated to preserving and spreading his message of love, peace, devotion, and remembrance of Allah and His Beloved Prophet Muhammad ﷺ.
            </p>
          </SectionCard>

        </div>
      </div>
    </div>
  );
}

// Helper Components
function SectionCard({ icon, title, children, className = "" }: { icon: React.ReactNode; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-white border border-slate-200 shadow-sm rounded-3xl p-6 md:p-8 hover:shadow-md transition-shadow duration-300 ${className}`}>
      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-slate-100">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <h3 className="text-xl font-extrabold text-[#0a3a2f]">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
      <span className="block text-emerald-700 font-bold text-xs uppercase tracking-wider mb-1">{label}</span>
      <span className="block text-slate-800 font-semibold">{value}</span>
    </div>
  );
}

function ServiceItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></div>
      <span className="text-emerald-800 font-semibold text-sm">{text}</span>
    </div>
  );
}
