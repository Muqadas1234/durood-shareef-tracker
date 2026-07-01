'use client';

import Link from 'next/link';
import { ChevronLeft, Shield, User, Info, Lock, Trash2, Eye, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function PrivacyPage() {
  const { language, t } = useLanguage();

  const content = {
    en: {
      title: 'Privacy Policy',
      subtitle: 'Transparent policies on how your data is collected, stored, and protected',
      lastUpdated: 'Last updated: June 15, 2026',
      intro: 'Anjuman Ghulaman-e-Qalandar ("we", "our", "us") operates the Durood Tracker application. This page informs you of our policies regarding the collection, use, and disclosure of personal data when you use our Service and the choices you have associated with that data.',
      
      s1_title: '1. Information Collection & Consent',
      s1_items: [
        'Display Name: You can use your real name or remain completely anonymous.',
        'Email Address: Used for secure logins, password resets, and verification.',
        'Location Details: Optional submission of your city, country, and timezone to localize stats.',
        'Recitation Submissions: Count logs entered via the Form or Digital Tasbih.',
        'Consent: By logging count totals, you agree to show public regional statistics.'
      ],
      
      s2_title: '2. Use & Public Display of Information',
      s2_items: [
        'Anjuman Ghulaman-e-Qalandar Counter Integrity: Summing total global Durood Sharif recitations dynamically.',
        'Public Leaderboard: Showing top display names, cities, and countries to inspire others.',
        'Zero Commercial Sharing: We never sell or lease user emails/data to advertisers.',
        'Service Messages: Sending password recovery links and critical updates.'
      ],
      
      s3_title: '3. Data Security & Storage Protocol',
      s3_items: [
        'Advanced Encryption: Multi-layered database encryption guarding credentials.',
        'Secure Connections: Full SSL/TLS encryption for all api requests.',
        'Cloud Server Infrastructure: Secure firewalls and automated threat detection.',
        'No telemetry/trackers: Zero integration of third-party advertising scripts.'
      ],
      
      s4_title: '4. Account Deletion & Erasure Rights',
      s4_items: [
        'Right to be Forgotten: Permanent deletion of accounts and recitations.',
        'Instant Request Process: Request deletion on the dedicated Delete Account page.',
        'Automatic Clean-up: Total removal of email, stats, and logs within 24 hours.',
        'Irrevocable Action: Deleted profiles cannot be restored.'
      ],
      
      s5_title: '5. Cookies & Local Storage Usage',
      s5_items: [
        'Session Token: Secure local storage tokens keeping you logged in.',
        'Language Preference: Storing selected interface language (EN, UR, SD).',
        'Diagnostics Logs: Server errors debug logs stored briefly without IPs.'
      ],
      
      s6_title: '6. Data Protection Officer (DPO)',
      s6_text: 'For questions regarding this policy or data management, contact the DPO at anjumanghulamaneqalandar@gmail.com.'
    },
    ur: {
      title: 'رازداری کی پالیسی (Privacy Policy)',
      subtitle: 'آپ کے ڈیٹا کے تحفظ، جمع کاری اور استعمال کے بارے میں تفصیلی پالیسیاں',
      lastUpdated: 'آخری اپ ڈیٹ: ۱۵ جون، ۲۰۲۶',
      intro: 'انجمن غلامانِ قلندر ("ہم"، "ہمارا") درود ٹریکر ایپلی کیشن کو چلاتی ہے۔ یہ صفحہ آپ کو ہماری پالیسیوں سے آگاہ کرتا ہے کہ جب آپ ہماری سروس استعمال کرتے ہیں تو ہم آپ کے ذاتی ڈیٹا کو کس طرح جمع اور استعمال کرتے ہیں۔',
      
      s1_title: '۱. معلومات کی جمع کاری اور رضامندی',
      s1_items: [
        'نمائشی نام: آپ اپنا اصل نام استعمال کر سکتے ہیں یا مکمل طور پر گمنام رہ سکتے ہیں۔',
        'ای میل ایڈریس: محفوظ لاگ ان، پاس ورڈ کی تبدیلی اور تصدیق کے لیے استعمال ہوتا ہے۔',
        'مقام کی تفصیلات: مقامی اعداد و شمار کے لیے شہر، ملک اور ٹائم زون کا اندراج۔',
        'درود شریف کی تعداد: ڈیجیٹل تسبیح یا فارم کے ذریعے بھیجے گئے کاؤنٹس۔',
        'رضامندی: کاؤنٹ جمع کرنے کا مطلب ہے کہ آپ علاقائی اعداد و شمار ظاہر کرنے پر متفق ہیں۔'
      ],
      
      s2_title: '۲. معلومات کا استعمال اور عوامی نمائش',
      s2_items: [
        'عالمی کاؤنٹر کی درستی: درود شریف کی مجموعی تعداد کو لائیو اپ ڈیٹ کرنا۔',
        'لیڈر بورڈ کی نمائش: سرفہرست ناموں، شہروں اور ممالک کو ظاہر کر کے حوصلہ افزائی کرنا۔',
        'اشتہارات سے پاک: ہم کبھی بھی آپ کا ڈیٹا کسی بھی کمپنی کو فروخت نہیں کرتے۔',
        'سروس پیغامات: پاس ورڈ کی تبدیلی اور اہم سیکیورٹی الرٹس بھیجنا۔'
      ],
      
      s3_title: '۳. ڈیٹا کی حفاظت اور اسٹوریج',
      s3_items: [
        'اعلیٰ انکرپشن: ڈیٹا بیس میں محفوظ کردہ معلومات کی مکمل انکرپشن۔',
        'محفوظ مواصلت: تمام اے پی آئی (API) درخواستوں کے لیے ایس ایس ایل (SSL/TLS) کا استعمال۔',
        'کلاؤڈ سرور تحفظ: فائر والز اور خطرات سے بچاؤ کے خودکار نظام۔',
        'کوئی بیرونی ٹریکر نہیں: ویب سائٹ پر کوئی فیس بک پکسل یا گوگل ایڈز ٹریکر موجود نہیں ہے۔'
      ],
      
      s4_title: '۴. اکاؤنٹ اور ڈیٹا کی حذف کاری',
      s4_items: [
        'ڈیٹا مٹانے کا حق: اکاؤنٹ اور درود لاگز کو ہمیشہ کے لیے ختم کرنے کا حق۔',
        'آسان طریقہ کار: "اکاؤنٹ حذف کریں" والے صفحے پر جا کر درخواست جمع کریں۔',
        'خودکار صفائی: ۲۴ گھنٹے کے اندر اندر سرورز سے تمام ڈیٹا مستقل مٹا دیا جائے گا۔',
        'ناقابلِ واپسی عمل: ایک بار حذف ہونے کے بعد ڈیٹا دوبارہ بحال نہیں ہو سکتا۔'
      ],
      
      s5_title: '۵. کوکیز اور لوکل اسٹوریج',
      s5_items: [
        'سیشن ٹوکن: آپ کو لاگ ان رکھنے کے لیے عارضی براؤزر اسٹوریج۔',
        'زبان کا انتخاب: منتخب کردہ زبان (اردو، انگریزی، سندھی) کو یاد رکھنا۔',
        'سسٹم لاگز: سرور کی غلطیوں کی نشاندہی کے لیے عارضی ریکارڈنگ۔'
      ],
      
      s6_title: '۶. ڈیٹا پروٹیکشن آفیسر سے رابطہ',
      s6_text: 'کسی بھی سوال یا ڈیٹا مینجمنٹ کے لیے براہ کرم ہم سے anjumanghulamaneqalandar@gmail.com پر رابطہ کریں۔'
    },
    sd: {
      title: 'رازداري جي پاليسي (Privacy Policy)',
      subtitle: 'توهان جي ڊيٽا جي حفاظت، گڏ ڪرڻ ۽ استعمال بابت تفصيلي پاليسيون',
      lastUpdated: 'آخري اپڊيٽ: ۱۵ جون، ۲۰۲۶',
      intro: 'انجمن غلامانِ قلندر ("اسان"، "اسان جو") درود ٽريڪر ايپليڪيشن هلائي ٿي. هي صفحو رازداري جي پاليسين بابت تفصيلي معلومات فراهم ڪري ٿو.',
      
      s1_title: '۱. معلومات گڏ ڪرڻ ۽ رضامندي',
      s1_items: [
        'ظاهري نالو: توهان پنهنجو اصل نالو يا گمنام نالو استعمال ڪري سگهو ٿا.',
        'اي ميل ايڊريس: لاگ ان ۽ پاسورڊ ري سيٽ ڪرڻ لاءِ استعمال ٿيندو آهي.',
        'مقامي تفصيل: شهر، ملڪ ۽ ٽائم زون جا تفصيل گڏ ڪرڻ.',
        'درود شريف جو تعداد: ڊيجيٽل تسبیح يا فارم ذريعي موڪليل ڳڻپ.',
        'رضامندي: انگ داخل ڪرڻ سان توهان پبلڪ چارٽس تي نالو ڏيکارڻ تي متفق آهيو.'
      ],
      
      s2_title: '۲. معلومات جو استعمال ۽ نمائش',
      s2_items: [
        'ڪائونٽر جي درستی: درود شريف جي عالمي انگ کي لائيواپڊيٽ ڪرڻ.',
        'ليڊربورڊ نمائش: پڙهندڙن جي حوصلا افزائيءَ لاءِ نالا ۽ شهر ڏيکارڻ.',
        'ڊيٽا وڪرو نه ڪرڻ: اسان ڪڏهن به توهان جي معلومات ڪنهن کي ناهيون ڏيندا.',
        'سسٽم پيغام: پاسورڊ ۽ اڪائونٽ بابت ضروري اپڊيٽس موڪلڻ.'
      ],
      
      s3_title: '۳. ڊيٽا جي حفاظت',
      s3_items: [
        'ڊيٽا انڪرپشن: سڀني اڪائونٽس جي معلومات کي محفوظ رکڻ جو انڪرپشن نظام.',
        'ايس ايس ايل (SSL): محفوظ ڪنيڪشن ذريعي اي پي آئي ڊيٽا موڪڻ.',
        'فائر وال تحفظ: سرورز کي غير مجاز رسائي کان بچائڻ.',
        'نو ٽريڪنگ: ڪو به اشتهاري ڪوڊ ايپ ۾ شامل ناهي.'
      ],
      
      s4_title: '۴. اڪائونٽ ختم ڪرڻ',
      s4_items: [
        'رڪارڊ ختم ڪرڻ جو حق: پنهنجو سمورو رڪارڊ هميشه لاءِ مٽائڻ جو حق.',
        'درخواست جو طريقو: "اڪائونٽ ختم ڪريو" صفحي تان درخواست موڪلڻ.',
        'خودڪار خاتمو: ۲۴ ڪلاڪن اندر سمورو ڊيٽا مستقل ختم ڪيو ويندو.',
        'حتمي فيصلو: اڪائونٽ ختم ٿيڻ کانپوءِ واپس بحال نه ٿيندو.'
      ],
      
      s5_title: '۵. ڪوڪيز جو استعمال',
      s5_items: [
        'سيسن ٽوڪنز: توهان کي لاگ ان رکڻ لاءِ براؤزر ميموري جو استعمال.',
        'ٻوليءَ جي چونڊ: سنڌي، اردو يا انگريزي ٻوليءَ جي سيٽنگ ياد رکڻ.',
        'سسٽم لاگز: عارضي سرور لاگز جيڪي غلطين جي اصلاح لاءِ استعمال ٿين ٿا.'
      ],
      
      s6_title: '۶. رابطو ۽ مدد',
      s6_text: 'رازداري جي پاليسيءَ بابت ڪنهن به سوال لاءِ اسان سان anjumanghulamaneqalandar@gmail.com تي رابطو ڪريو.'
    }
  };

  const current = content[language] || content.en;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-2 pb-12 animate-fade-in-up">
      <div className="w-full">
        
        <div className="mb-4 flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-xs transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> {t('nav_home')}
          </Link>
        </div>

        <section className="text-center max-w-xl mx-auto mb-6">
          <h1 className="text-2xl md:text-3.5xl font-extrabold text-[#0a3a2f] tracking-tight mb-2 uppercase flex items-center justify-center gap-2">
            <Shield className="w-6 h-6 md:w-8 md:h-8 text-emerald-700" />
            {current.title}
          </h1>
          <p className="text-[10px] md:text-xs text-slate-400 font-bold tracking-wider uppercase">{current.lastUpdated}</p>
        </section>

        <div className="space-y-4 max-w-3xl mx-auto text-sm md:text-base text-slate-700 leading-relaxed font-medium">
          
          <div className="p-4 md:p-5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-center font-semibold text-xs md:text-sm animate-fade-in">
            {current.intro}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 flex flex-col gap-2 hover:border-emerald-600/30 transition-all duration-300">
              <h3 className="font-extrabold text-[#0a3a2f] text-sm md:text-base flex items-center gap-2 border-b border-slate-100 pb-2">
                <User className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
                {current.s1_title}
              </h3>
              <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 font-medium list-none pl-0">
                {current.s1_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 flex flex-col gap-2 hover:border-emerald-600/30 transition-all duration-300">
              <h3 className="font-extrabold text-[#0a3a2f] text-sm md:text-base flex items-center gap-2 border-b border-slate-100 pb-2">
                <Eye className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
                {current.s2_title}
              </h3>
              <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 font-medium list-none pl-0">
                {current.s2_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 flex flex-col gap-2 hover:border-emerald-600/30 transition-all duration-300">
              <h3 className="font-extrabold text-[#0a3a2f] text-sm md:text-base flex items-center gap-2 border-b border-slate-100 pb-2">
                <Lock className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
                {current.s3_title}
              </h3>
              <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 font-medium list-none pl-0">
                {current.s3_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 flex flex-col gap-2 hover:border-emerald-600/30 transition-all duration-300">
              <h3 className="font-extrabold text-[#0a3a2f] text-sm md:text-base flex items-center gap-2 border-b border-slate-100 pb-2">
                <Info className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
                {current.s5_title}
              </h3>
              <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 font-medium list-none pl-0">
                {current.s5_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 md:col-span-2 flex flex-col gap-2 hover:border-emerald-600/30 transition-all duration-300">
              <h3 className="font-extrabold text-[#0a3a2f] text-sm md:text-base flex items-center gap-2 border-b border-slate-100 pb-2">
                <Trash2 className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
                {current.s4_title}
              </h3>
              <ul className="space-y-1.5 text-xs md:text-sm text-slate-650 font-medium list-none pl-0">
                {current.s4_items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
                <Link href="/delete-account" className="text-emerald-700 font-bold hover:underline text-xs md:text-sm">
                  Go to Delete Account request page &rarr;
                </Link>
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 md:col-span-2 flex items-center gap-3">
              <Mail className="w-5 h-5 text-emerald-700 shrink-0 animate-pulse" />
              <div className="text-xs md:text-sm">
                <h3 className="font-extrabold text-[#0a3a2f] inline mr-1.5">
                  {language === 'en' ? 'Support Desk & Contact' : language === 'ur' ? 'رابطہ اور سپورٹ' : 'رابطو ۽ مدد'}:
                </h3>
                <span className="text-slate-700 font-bold">{current.s6_text}</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
