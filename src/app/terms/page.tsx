'use client';

import Link from 'next/link';
import { ChevronLeft, BookOpen, Scale, FileText, ShieldAlert, Award, Eye } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function TermsPage() {
  const { language, t } = useLanguage();

  const content = {
    en: {
      title: 'Terms of Service',
      lastUpdated: 'Last updated: June 15, 2026',
      intro: 'By accessing or using the Durood Tracker website or mobile app, you agree to comply with and be bound by these Terms of Service. Please read them carefully.',
      
      s1_title: '1. Acceptable and Spiritual Use Policy',
      s1_items: [
        'Purpose: Platform must only be used for spiritual tracking of Durood recitations.',
        'Spam Protection: Any automated macros, loops, or scripts to submit fake counts are forbidden.',
        'Inappropriate Content: Uploading offensive text or images for events is strictly banned.',
        'Sanction: Violators will face permanent IP and account suspension without prior warning.'
      ],
      
      s2_title: '2. User Registration & Profile Security',
      s2_items: [
        'Account Creation: Users must provide true, accurate, and valid login credentials.',
        'Confidentiality: You are fully responsible for keeping your account password secure.',
        'Identity Theft: Impersonating other regional administrators or users is prohibited.',
        'Notification: Report any unauthorized breaches of your profile immediately.'
      ],
      
      s3_title: '3. Intellectual Property Ownership',
      s3_items: [
        'Proprietary Rights: All code structures, visual designs, assets, and brands are owned by Anjuman.',
        'Scraping & Copying: Extracting analytics or copying UI layouts is legally prohibited.',
        'Open-Source Code: Parts of codebase declared open source are subject to their own licenses.',
        'Commercial Exploitation: Commercial re-distribution of this app is strictly forbidden.'
      ],
      
      s4_title: '4. Disclaimer of Warranties & System Availability',
      s4_items: [
        'As-Is Provision: The application is provided "as-is" and "as-available" without warranties.',
        'Zero Connection Latency: We do not guarantee zero network latency or uninterrupted counters.',
        'Log Recovery: Local offline count data loss is not restorable if app storage is cleared.',
        'Updates & Downtime: Periodic maintenance may result in short service suspensions.'
      ],
      
      s5_title: '5. Limitation of Liability Clauses',
      s5_items: [
        'Damages Excluded: Anjuman and its team are not liable for direct or indirect digital losses.',
        'Data Discrepancy: We are not responsible for database errors causing count resets.',
        'Community Disputes: Disputes arising between community event hosts are outside our jurisdiction.'
      ],
      
      s6_title: '6. Policy Revisions & Legal Jurisdiction',
      s6_items: [
        'Right to Amend: We reserve the complete authority to update these terms at any moment.',
        'Notification: Changes will be shown on this page with updated revision timestamps.',
        'Acceptance: Continuous usage of the platform after updates indicates absolute consent.'
      ]
    },
    ur: {
      title: 'شرائطِ خدمت (Terms of Service)',
      lastUpdated: 'آخری اپ ڈیٹ: ۱۵ جون، ۲۰۲۶',
      intro: 'درود ٹریکر ویب سائٹ یا موبائل ایپ استعمال کر کے آپ ان شرائطِ خدمت پر عمل کرنے اور ان کے پابند رہنے پر رضامندی ظاہر کرتے ہیں۔ براہ کرم انہیں غور سے پڑھیں۔',
      
      s1_title: '۱. روحانی اور جائز استعمال کی پالیسی',
      s1_items: [
        'بنیادی مقصد: پلیٹ فارم کا استعمال صرف درود شریف کی تلاوت ریکارڈ کرنے کے لیے ہو۔',
        'جعلی گنتی کی ممانعت: جعلی کاؤنٹ لاگ کرنے کے لیے خودکار اسکرپٹس کا استعمال ممنوع ہے۔',
        'غیر مناسب مواد: ایونٹس کے لیے غلط الفاظ یا نامناسب تصاویر اپ لوڈ کرنا ممنوع ہے۔',
        'سخت کارروائی: خلاف ورزی کرنے والوں کے اکاؤنٹس اور آئی پی ایڈریس معطل کر دیے جائیں گے۔'
      ],
      
      s2_title: '۲. صارف رجسٹریشن اور اکاؤنٹ کی سیکیورٹی',
      s2_items: [
        'درست معلومات: اکاؤنٹ بناتے وقت ہمیشہ درست اور فعال معلومات فراہم کریں۔',
        'پاس ورڈ کی حفاظت: اپنے پاس ورڈ اور لاگ ان کی تفصیلات کو ہمیشہ خفیہ رکھیں۔',
        'شناخت کی چوری: کسی دوسرے شخص، منتظم، یا تنظیم کا روپ دھارنا سخت منع ہے۔',
        'اطلاع: اکاؤنٹ میں کسی مشکوک سرگرمی کی صورت میں فوراً مطلع کریں۔'
      ],
      
      s3_title: '۳. ملکیت اور جملہ حقوق (Intellectual Property)',
      s3_items: [
        'ملکیتی حقوق: ایپ کا ڈیزائن، لوگو، گرافکس اور کوڈ انجمن غلامانِ قلندر کی ملکیت ہیں۔',
        'نقل کی ممانعت: انتظامیہ کی اجازت کے بغیر مواد کو کاپی یا اسکریپ کرنا ممنوع ہے۔',
        'اوپن سورس شرائط: اوپن سورس لائسنس کے تحت فراہم کردہ کوڈ اپنے قوانین کا پابند ہے۔',
        'تجارتی استعمال: اس پلیٹ فارم کا کوئی بھی حصہ تجارتی فائدے کے لیے استعمال نہیں کیا جا سکتا۔'
      ],
      
      s4_title: '۴. وارنٹی اور دستیابی سے دستبرداری',
      s4_items: [
        'جیسی ہے کی بنیاد پر: سروس بغیر کسی پیشگی وارنٹی کے فراہم کی جا رہی ہے۔',
        'عارضی معطلی: سسٹم کی دیکھ بھال کے دوران سروس کچھ وقت کے لیے بند ہو سکتی ہے۔',
        'ڈیٹا ضائع ہونا: موبائل تبدیل کرنے یا لوکل ڈیٹا مٹنے پر پرانے ریکارڈز کی کوئی ذمہ داری نہیں۔'
      ],
      
      s5_title: '۵. ذمہ داری کی حد (Limitation of Liability)',
      s5_items: [
        'نقصان سے استثنیٰ: انجمن اور اس کی ٹیم کسی بھی قسم کے ڈیجیٹل نقصان کی ذمہ دار نہیں ہے۔',
        'اعداد و شمار کی درستی: عارضی تکنیکی خرابی کی وجہ سے گنتی تبدیل ہونے پر کوئی تلافی نہیں ہوگی۔',
        'کمیونٹی تنازعات: صارفین یا ایونٹ ہوسٹس کے باہمی مسائل میں انتظامیہ کا دخل نہیں ہوگا۔'
      ],
      
      s6_title: '۶. شرائط میں ترامیم اور قوانین',
      s6_items: [
        'تبدیلی کا حق: انتظامیہ کو کسی بھی وقت ان شرائط کو بدلنے کا پورا حق حاصل ہے۔',
        'اطلاع کا طریقہ: تبدیلی کے بعد اس صفحے پر تاریخ اپ ڈیٹ کر دی جائے گی۔',
        'منظوری: تبدیلیوں کے بعد ایپ کا استعمال جاری رکھنا نئی شرائط کی منظوری سمجھا جائے گا۔'
      ]
    },
    sd: {
      title: 'شرطون ۽ خدمتون (Terms of Service)',
      lastUpdated: 'آخري اپڊيٽ: ۱۵ جون، ۲۰۲۶',
      intro: 'درود ٽريڪر ويب سائيٽ يا موبائل ايپ استعمال ڪندي توهان انهن شرطن تي عمل ڪرڻ جا پابند بڻجو ٿا. مهرباني ڪري غور سان پڙهو.',
      
      s1_title: '۱. جائز استعمال جي پاليسي',
      s1_items: [
        'بنيادي مقصد: پليٽ فارم صرف درود شريف پڙهڻ جي ڳڻپ لاگ ڪرڻ لاءِ استعمال ڪيو وڃي.',
        'اسپيم جي ممانعت: ڪوڙي ڳڻپ شامل ڪرڻ لاءِ بوٽس يا اسڪرپٽس جو استعمال ممنوع آهي.',
        'نامناسب مواد: پروگرامن جي تفصيلن ۾ نامناسب ٻولي يا تصويرن جو استعمال بند آهي.',
        'معطلي: خلاف ورزي ڪندڙن جو اڪائونٽ ۽ آئي پي بند ڪيو ويندو.'
      ],
      
      s2_title: '۲. صارف اڪائونٽس',
      s2_items: [
        'صحيح معلومات: اڪائونٽ ٺاهڻ وقت هميشه صحيح معلومات داخل ڪريو.',
        'پاسورڊ جي حفاظت: پنهنجي پاسورڊ کي هميشه محفوظ ۽ راز ۾ رکو.',
        'غلط سڃاڻپ: ڪنهن ٻئي منتظم يا ماڻهوءَ جي نالي سان اڪائونٽ هلائڻ منع آهي.'
      ],
      
      s3_title: '۳. ملڪيت ۽ حق',
      s3_items: [
        'ملڪيتي حق: سڀئي ڊيزائن، لوگو ۽ ڪوڊ انجمن غلامانِ قلندر جي ملڪيت آهن.',
        'ڪاپي ڪرڻ جي ممانعت: اسان جي ڊيٽا يا يو آءِ کي نقل ڪرڻ قانوني ڏوهه آهي.'
      ],
      
      s4_title: '۴. ذميواري جي حد',
      s4_items: [
        'بغير ضمانت جي: درود ٽريڪر سروس بغير ڪنهن وارنٽي جي مهيا ڪيل آهي.',
        'سرور بندش: عارضي سرور جي بندش يا معطليءَ جو ذميوار اسان نه هونداسين.'
      ],
      
      s5_title: '۵. ذميواري جي حد',
      s5_items: [
        'ڊيٽا جو نقصان: موبائل بدلاءِ يا ايپ ڊليٽ ڪرڻ جي صورت ۾ لوڪل ڊيٽا واپس نه ٿيندي.'
      ],
      
      s6_title: '۶. تبديليءَ جو حق',
      s6_items: [
        'تبديلي جو حق: اسان ڪنهن به وقت انهن شرطن ۾ ترميم ڪرڻ جو حق محفوظ رکون ٿا.',
        'منظوري: ايپ جو وڌيڪ استعمال ظاهر ڪري ٿو ته توهان تبديلين سان متفق آهيو.'
      ]
    }
  };

  const currentContent = content[language] || content.en;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-2 pb-12 animate-fade-in-up">
      <div className="w-full">
        
        {/* Back Link */}
        <div className="mb-4 flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-xs transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> {t('nav_home')}
          </Link>
        </div>

        <div className="w-full max-w-3xl mx-auto p-6 md:p-8 rounded-3xl border border-emerald-600/10 bg-white shadow-xl">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#0a3a2f] flex items-center gap-2">
                {currentContent.title}
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-bold tracking-wider uppercase mt-1">{currentContent.lastUpdated}</p>
            </div>
          </div>

          <div className="text-sm md:text-base text-slate-700 space-y-6 leading-relaxed font-medium">
            <p className="font-bold text-slate-800 bg-emerald-50/50 p-4 rounded-xl border border-emerald-600/5">
              {currentContent.intro}
            </p>

            <div className="grid grid-cols-1 gap-6">
              
              {/* Section 1 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Scale className="w-4.5 h-4.5 text-emerald-600" />
                  {currentContent.s1_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s1_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 2 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <FileText className="w-4.5 h-4.5 text-emerald-600" />
                  {currentContent.s2_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s2_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 3 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Award className="w-4.5 h-4.5 text-emerald-600" />
                  {currentContent.s3_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s3_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 4 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-emerald-650" />
                  {currentContent.s4_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s4_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 5 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-emerald-650" />
                  {currentContent.s5_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s5_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 6 */}
              <div className="p-4 bg-[#fdfaf4]/40 border border-slate-150 rounded-2xl flex flex-col gap-2 hover:border-emerald-600/25 transition-all duration-300">
                <h3 className="font-extrabold text-[#0a3a2f] text-base md:text-lg flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Eye className="w-4.5 h-4.5 text-emerald-600" />
                  {currentContent.s6_title}
                </h3>
                <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 list-none pl-0">
                  {currentContent.s6_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
