import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'ur' | 'sd';

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation & Tabs
    nav_home: 'Home',
    nav_log: 'Log Durood',
    nav_dashboard: 'Dashboard',

    // Home Screen
    org_name: 'Anjuman Ghulaman-e-Qalandar',
    home_hero_title: 'Global Durood Sharif Recitations',
    home_hero_subtitle: 'A collaborative platform to log, track, and celebrate the recitation of Durood Sharif worldwide. Join the live spiritual connection.',
    home_btn_log: 'Log Recitations',
    home_btn_dash: 'View Dashboard',
    home_counter_title: 'Total Recitations Recited Worldwide',
    home_live_sub: 'Live submissions logged globally:',
    
    // Virtues & Sayings
    home_virtues_section_title: 'Rewards of Sending Blessings',
    home_virtue_1: 'Reciting Durood once rewards 10 virtues',
    home_virtue_2: '10 spiritual ranks are elevated',
    home_virtue_3: '10 sins are forgiven and wiped clean',
    home_hadith_text: '"Whoever sends blessings upon me once, Allah will send blessings upon him tenfold." — Sahih Muslim',
    home_quote: 'Recite Durood Sharif as much as possible, life will be freed from worries, calamities, and difficulties.',

    // Log Screen
    log_title: 'Log Recitations',
    log_field_name: 'Name / Handle',
    log_placeholder_name: 'e.g. Fatima or Anonymous',
    log_field_count: 'Durood Count',
    log_placeholder_count: 'e.g. 500',
    log_field_country: 'Country',
    log_placeholder_country: 'Select Country',
    log_field_city: 'City',
    log_placeholder_city: 'e.g. Medina, Lahore or Mecca',
    log_presets: 'Quick Presets:',
    log_success: 'Durood count logged successfully! May Allah accept it.',
    log_btn_submit: 'Submit Recitations',
    log_niyyah_title: 'Niyyah & Devotion',
    log_niyyah_desc: 'Before logging your count, take a moment to purify your intention for the sake of Allah and His Messenger ﷺ.',

    // Dashboard Screen
    dash_global_counter: 'Global Counter',
    dash_counter_sub: 'Submissions:',
    dash_tab_countries: 'Countries',
    dash_tab_cities: 'Top Cities',
    dash_tab_reciters: 'Reciters',
    dash_breakdown_title: 'Location Breakdown',
    dash_breakdown_desc: 'Durood submissions grouped by period and location.',
    dash_breakdown_daily: 'Daily',
    dash_breakdown_weekly: 'Weekly',
    dash_breakdown_monthly: 'Monthly',
    dash_filter_date: 'Filter by Date',
    dash_clear_filter: 'Clear',
    lead_loading: 'Loading statistics...',
    lead_no_records: 'No records logged yet.',
  },
  ur: {
    // Navigation & Tabs
    nav_home: 'ہوم',
    nav_log: 'درود لاگ کریں',
    nav_dashboard: 'ڈیش بورڈ',

    // Home Screen
    org_name: 'انجمن غلامانِ قلندر',
    home_hero_title: 'درود شریف کی عالمی تلاوت',
    home_hero_subtitle: 'دنیا بھر میں درود شریف کی تلاوت کو لاگ، ٹریک اور دیکھنے کے لیے ایک مشترکہ پلیٹ فارم۔ لائیو روحانی رابطہ میں شامل ہوں۔',
    home_btn_log: 'درود لاگ کریں',
    home_btn_dash: 'ڈیش بورڈ دیکھیں',
    home_counter_title: 'دنیا بھر میں پڑھی جانے والی کل تعداد',
    home_live_sub: 'عالمی سطح پر لاگ ان ہونے والی براہ راست پیشکشیں:',
    
    // Virtues & Sayings
    home_virtues_section_title: 'درود پاک کے عظیم فضائل',
    home_virtue_1: 'ایک درود پڑھنے سے 10 نیکیاں ملتی ہیں',
    home_virtue_2: '10 درجات بلند ہوتے ہیں',
    home_virtue_3: '10 گناہ معاف ہوتے ہیں',
    home_hadith_text: '”جو مجھ پر ایک مرتبہ درود بھیجے گا، اللہ اس پر دس رحمتیں نازل فرمائے گا۔“ — صحیح مسلم',
    home_hadith_2_text: '”قیامت کے دن لوگوں میں سے میرے سب سے زیادہ قریب وہ شخص ہوگا جس نے مجھ پر سب سے زیادہ درود بھیجا ہوگا۔“ — سنن ترمذی',
    home_quote: 'جتنا ہو سکے دُرود پاک پڑھا کرو، زندگی پریشانیوں، مصیبتوں اور مشکلات سے پاک ہو جائے گی۔',

    // Log Screen
    log_title: 'درود لاگ کریں',
    log_field_name: 'نام / ہینڈل',
    log_placeholder_name: 'مثال کے طور پر فاطمہ یا گمنام',
    log_field_count: 'درود کی تعداد',
    log_placeholder_count: 'مثال کے طور پر 500',
    log_field_country: 'ملک',
    log_placeholder_country: 'ملک منتخب کریں',
    log_field_city: 'شہر',
    log_placeholder_city: 'مثال کے طور پر مدینہ، لاہور یا مکہ',
    log_presets: 'فوری بٹن:',
    log_success: 'درود کی تعداد کامیابی سے لاگ ہو گئی! اللہ تعالی قبول فرمائے۔',
    log_btn_submit: 'درود لاگ کریں',
    log_niyyah_title: 'نیت اور عقیدت',
    log_niyyah_desc: 'درود لاگ کرنے سے پہلے، اپنی نیت کو اللہ اور اس کے رسول ﷺ کی رضا کے لیے خالص کریں۔',

    // Dashboard Screen
    dash_global_counter: 'عالمی کاؤنٹر',
    dash_counter_sub: 'کل پیشکشیں:',
    dash_tab_countries: 'ممالک',
    dash_tab_cities: 'سرکردہ شہر',
    dash_tab_reciters: 'تلاوت کنندگان',
    dash_breakdown_title: 'تاریخ اور مقام وار تفصیل',
    dash_breakdown_desc: 'مختلف اوقات اور مقامات کے لحاظ سے لاگ کیے گئے درود شریف کی تفصیل۔',
    dash_breakdown_daily: 'روزانہ',
    dash_breakdown_weekly: 'ہفتہ وار',
    dash_breakdown_monthly: 'ماہانہ',
    dash_filter_date: 'تاریخ سے فلٹر',
    dash_clear_filter: 'صاف کریں',
    lead_loading: 'لوڈ ہو رہا ہے...',
    lead_no_records: 'ابھی تک کوئی ریکارڈ لاگ نہیں ہوا ہے۔',
  },
  sd: {
    // Navigation & Tabs
    nav_home: 'هوم',
    nav_log: 'درود لاگ ڪريو',
    nav_dashboard: 'ڊيش بورڊ',

    // Home Screen
    org_name: 'انجمن غلامانِ قلندر',
    home_hero_title: 'درود شريف جي عالمي تلاوت',
    home_hero_subtitle: 'سڄي دنيا ۾ درود شريف جي پڙهڻ کي لاگ، ٽريڪ ۽ ڏسڻ لاءِ هڪ گڏيل پليٽ فارم. سڌي روحاني رابطي ۾ شامل ٿيو.',
    home_btn_log: 'درود لاگ ڪريو',
    home_btn_dash: 'ڊيش بورڊ ڏسو',
    home_counter_title: 'سڄي دنيا ۾ پڙهيل ڪل تعداد',
    home_live_sub: 'عالمي سطح تي لاگ ٿيندڙ سڌو سنئون پيشڪشون:',
    
    // Virtues & Sayings
    home_virtues_section_title: 'درود پاڪ جون عظيم فضيلتون',
    home_virtue_1: 'هڪ دفعو درود پڙهڻ سان 10 نیکیون ملنديون آهن',
    home_virtue_2: '10 روحاني درجا بلند ٿيندا آهن',
    home_virtue_3: '10 گناهه معاف ڪيا ويندا آهن',
    home_hadith_text: '”جيڪو مون تي هڪ ڀيرو درود موڪليندو، الله ان تي ڏهه رحمتون نازل فرمائيندو.“ — صحيح مسلم',
    home_quote: 'جيترو ٿي سگهي درود پاڪ پڙهو، زندگي پريشانين، مصيبتن ۽ مشڪلاتن کان پاڪ ٿي ويندي.',

    // Log Screen
    log_title: 'درود لاگ ڪريو',
    log_field_name: 'نالو / هينڊل',
    log_placeholder_name: 'مثال طور فاطمه يا گمنام',
    log_field_count: 'درود جو تعداد',
    log_placeholder_count: 'مثال طور 500',
    log_field_country: 'ملڪ',
    log_placeholder_country: 'ملڪ چونڊيو',
    log_field_city: 'شهر',
    log_placeholder_city: 'مثال طور مدينو، لاهور يا مڪو',
    log_presets: 'فوري بٽڻ:',
    log_success: 'درود جو تعداد ڪاميابيءَ سان لاگ ٿي ويو! الله قبول فرمائي.',
    log_btn_submit: 'درود لاگ ڪريو',
    log_niyyah_title: 'نيت ۽ عقيدت',
    log_niyyah_desc: 'درود لاگ ڪرڻ کان اڳ، پنهنجي نيت کي الله ۽ ان جي رسول ﷺ جي رضا لاءِ خالص ڪريو.',

    // Dashboard Screen
    dash_global_counter: 'عالمي ڪائونٽر',
    dash_counter_sub: 'ڪل پيشڪشون:',
    dash_tab_countries: 'ملڪ',
    dash_tab_cities: 'سرگرم شهر',
    dash_tab_reciters: 'پڙهندڙ',
    dash_breakdown_title: 'تاريخ ۽ مقام وار تفصيل',
    dash_breakdown_desc: 'مختلف وقتن ۽ جڳهن جي لحاظ کان لاگ ڪيل درود شريف جو تفصيل.',
    dash_breakdown_daily: 'روزاني',
    dash_breakdown_weekly: 'هفتيوار',
    dash_breakdown_monthly: 'مهيني وار',
    dash_filter_date: 'تاريخ سان فلٽر',
    dash_clear_filter: 'صاف ڪريو',
    lead_loading: 'لوڊ ٿي رهيو آهي...',
    lead_no_records: 'اڃا تائين ڪو به رڪارڊ لاگ نه ٿيو آهي.',
  }
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  const isRtl = language === 'ur' || language === 'sd';

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useMobileLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useMobileLanguage must be used within a LanguageProvider');
  }
  return context;
}
