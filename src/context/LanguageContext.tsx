'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ur' | 'sd';

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  tDynamic: (text: string | null | undefined) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navbar
    nav_home: 'Home',
    nav_dashboard: 'Dashboard',
    nav_log: 'Log Durood',
    nav_leaderboard: 'Standings',
    nav_profile: 'Profile',
    nav_button: 'Log Durood',
    nav_events: 'Events',
    nav_about: 'About Us',

    // Home Page
    org_name: 'Anjuman Ghulaman-e-Qalandar',
    home_hero_badge: 'Anjuman Ghulaman-e-Qalandar — Global Durood Recitations',
    home_hero_title: 'Global Durood Sharif Recitations',
    home_hero_subtitle: 'A collaborative platform to log, track, and celebrate the recitation of Durood Sharif worldwide. Join the live spiritual connection.',
    audio_player_title: 'Spiritual Audio Recitations',
    audio_player_desc: 'Listen to beautiful, atmospheric recitations of Durood Sharif to elevate your devotion.',
    audio_track_ibrahimi: 'Durood-e-Ibrahimi (Standard)',
    audio_track_taj: 'Durood-e-Taj (Atmospheric)',
    audio_track_tunajjina: 'Durood-e-Tunajjina (Spiritual)',
    audio_reciter_ibrahimi: 'Qari Abdul Basit',
    audio_reciter_taj: 'Spiritual Voice',
    audio_reciter_tunajjina: 'Devotional Reciter',
    home_title: 'Durood Sharif & Meaning',
    home_durood_trans: '“O Allah, send blessings upon our master Muhammad, the Unlettered Prophet, and upon his family and companions, and bless them and grant them peace.”',
    home_virtues_section_title: 'Rewards of Sending Blessings',
    home_virtues_section_subtitle: 'Multiple spiritual blessings promised for every single recitation',
    home_virtue_1: 'Reciting Durood once rewards 10 virtues',
    home_virtue_2: '10 spiritual ranks are elevated',
    home_virtue_3: '10 sins are forgiven and wiped clean',
    home_virtue_1_sub: '10 Virtues Rewarded',
    home_virtue_2_sub: '10 Ranks Elevated',
    home_virtue_3_sub: '10 Sins Forgiven',
    home_quote: 'Recite Durood Sharif as much as possible, life will be freed from worries, calamities, and difficulties.',
    home_btn_log: 'Log Recitation',
    home_btn_dash: 'View Dashboard',
    home_counter_title: 'Total Recitations Recited Worldwide',
    home_live_sub: 'Live submissions logged globally:',
    home_hadith_text: '"Whoever sends blessings upon me once, Allah will send blessings upon him tenfold."',
    home_hadith_source: '— Sahih Muslim',
    home_hadith_2_text: '"The closest of people to me on the Day of Resurrection will be those who send the most blessings upon me."',
    home_hadith_2_source: '— Sunan al-Tirmidhi',
    home_hadith_3_text: '"Send blessings upon me abundantly on Friday, for it is a day witnessed by the angels."',
    home_hadith_3_source: '— Sunan Ibn Majah',
    home_how_title: 'Spiritual Journey in 3 Steps',
    home_how_step_1_title: '1. Recite Salawat',
    home_how_step_1_desc: 'Offer Durood Sharif in your daily routines, anytime and anywhere.',
    home_how_step_2_title: '2. Log Instantly',
    home_how_step_2_desc: 'Enter your recitation count on our secure logging form to update the database.',
    home_how_step_3_title: '3. Inspire the Ummah',
    home_how_step_3_desc: 'Watch the live global counters and rankings grow, motivating others on this path.',
    home_feat_1_title: 'Real-time Global Sync',
    home_feat_1_desc: 'Every log submission is saved instantly to the database. Polling updates keep the stats, maps, and leaderboard current on everyone\'s screen.',
    home_feat_2_title: 'Analytics & Insights',
    home_feat_2_desc: 'Beautiful Country distribution charts, Top active cities ranking, and growth trend timelines provide spiritual visualization.',
    home_feat_3_title: 'Devotional Board',
    home_feat_3_desc: 'Rank medals celebrate the top reciters globally. A scrolling live activity feed shares community submission alerts.',

    // Dashboard Page
    dash_title: 'Statistical Dashboards',
    dash_subtitle: 'Real-time analytical graphs',
    dash_tab_countries: 'Countries',
    dash_tab_cities: 'Top Cities',
    dash_tab_trend: 'Trend',
    dash_live_feed: 'Live Feed',
    dash_waiting: 'Waiting for recitations...',
    dash_feed_recited: 'recited',
    dash_feed_durood: 'Durood',
    dash_feed_from: 'from',
    dash_counter_sub: 'Submissions:',
    dash_counter_polling: 'Live aggregates (5s polling)',
    dash_global_counter: 'Global Counter',
    dash_country_totals: 'Country-wise Summed Totals',
    dash_city_totals: 'City-wise Summed Totals',
    dash_breakdown_title: 'Date-wise Location Breakdown',
    dash_breakdown_desc: 'Detailed view of Durood submissions grouped by period and location.',
    dash_breakdown_daily: 'Daily',
    dash_breakdown_weekly: 'Weekly',
    dash_breakdown_monthly: 'Monthly',
    dash_breakdown_location: 'Location (City, Country)',
    dash_breakdown_total: 'Total Recitations',
    dash_breakdown_submissions: 'Submissions',
    dash_filter_date: 'Filter by Date',
    dash_filter_week: 'Filter by Week',
    dash_filter_month: 'Filter by Month',
    dash_clear_filter: 'Clear',

    // Log Page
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
    log_success: 'Durood count logged successfully! May Allah accept your recitation.',
    log_btn_submit: 'Log Recitations',
    log_niyyah_title: 'Niyyah (Intention) & Devotion',
    log_niyyah_desc: 'Before logging your recitation count, take a moment to purify your intention for the sake of Allah and His Messenger ﷺ. The goal is spiritual consistency, devotion, and community motivation.',
    log_tasbih_title: 'Interactive Digital Tasbih',
    log_tasbih_desc: 'Tap the circle to count your recitations in real-time during dhikr, then add them directly to your submission form.',
    log_tasbih_reset: 'Reset',
    log_tasbih_apply: 'Add to Form',
    log_tasbih_added: 'Added +{amount} to form!',

    // Leaderboard Page
    lead_title: 'Global Leaderboards',
    lead_subtitle: 'Celebrating communities, cities, and individuals active in daily recitations',
    lead_grid_ind: 'Top Individual Reciters',
    lead_grid_country: 'Active Countries',
    lead_grid_city: 'Active Cities',
    lead_logs: 'Logs:',
    lead_recitations: 'recitations',
    lead_loading: 'Loading data...',
    lead_no_records: 'No records logged yet.',
    events_title: 'Religious Events',
    events_subtitle: 'Discover and participate in spiritual gatherings, Mehfil-e-Milad, and Naat programs organized by our community.',
    events_live_now: '🔴 Live Now',
    events_no_found: 'No Events Found',
    events_check_back: 'There are no published events at the moment. Check back later!',
    view_all: 'View All',
    footer_presented_by: 'Presented by Anjuman Ghulaman-e-Qalandar',
    footer_copyright: 'Global Durood Sharif Tracker. All rights reserved.'
  },
  ur: {
    // Navbar
    nav_home: 'ہوم',
    nav_dashboard: 'ڈیش بورڈ',
    nav_log: 'درود لاگ کریں',
    nav_leaderboard: 'درجہ بندی',
    nav_profile: 'پروفائل',
    nav_button: 'درود لاگ کریں',
    nav_events: 'پروگرام',
    nav_about: 'ہمارے بارے میں',

    // Home Page
    org_name: 'انجمن غلامانِ قلندر',
    home_hero_badge: 'انجمن غلامانِ قلندر — عالمی تلاوتِ درود شریف',
    home_hero_title: 'درود شریف کی عالمی تلاوت',
    home_hero_subtitle: 'دنیا بھر میں درود شریف کی تلاوت کو لاگ، ٹریک اور دیکھنے کے لیے ایک مشترکہ پلیٹ فارم۔ لائیو روحانی رابطہ میں شامل ہوں۔',
    audio_player_title: 'روحانی آڈیو تلاوتیں',
    audio_player_desc: 'اپنی عقیدت کو بڑھانے کے لیے درود شریف کی خوبصورت اور روحانی تلاوتیں سنیں۔',
    audio_track_ibrahimi: 'درودِ ابراہیمی (معیاری)',
    audio_track_taj: 'درودِ تاج (روحانی تلاوت)',
    audio_track_tunajjina: 'درودِ تنجینا (عقیدت بھری آواز)',
    audio_reciter_ibrahimi: 'قاری عبدالباسط',
    audio_reciter_taj: 'روحانی پیشکش',
    audio_reciter_tunajjina: 'خوبصورت عقیدت بھری آواز',
    home_title: 'درود شریف اور ترجمہ',
    home_durood_trans: '”اے اللہ! ہمارے سردار حضرت محمدؐ پر رحمت نازل فرما جو امی نبی ہیں، اور ان کی آل اور اصحاب پر، اور برکت نازل فرما اور سلامتی بھیج۔“',
    home_virtues_section_title: 'درود پاک کے عظیم فضائل',
    home_virtues_section_subtitle: 'ایک بار تلاوت کرنے پر حاصل ہونے والے ربانی انعامات',
    home_virtue_1: 'ایک درود پڑھنے سے 10 نیکیاں ملتی ہیں',
    home_virtue_2: '10 درجات بلند ہوتے ہیں',
    home_virtue_3: '10 گناہ معاف ہوتے ہیں',
    home_virtue_1_sub: '10 نیکیاں ملتی ہیں',
    home_virtue_2_sub: '10 درجات بلند',
    home_virtue_3_sub: '10 گناہ معاف',
    home_quote: 'جتنا ہو سکے دُرود پاک پڑھا کرو، زندگی پریشانیوں، مصیبتوں اور مشکلات سے پاک ہو جائے گی۔',
    home_btn_log: 'درود لاگ کریں',
    home_btn_dash: 'ڈیش بورڈ دیکھیں',
    home_counter_title: 'دنیا بھر میں پڑھی جانے والی کل تعداد',
    home_live_sub: 'عالمی سطح پر لاگ ان ہونے والی براہ راست پیشکشیں:',
    home_hadith_text: '”جو مجھ پر ایک مرتبہ درود بھیجے گا، اللہ اس پر دس رحمتیں نازل فرمائے گا۔“',
    home_hadith_source: '— صحیح مسلم',
    home_hadith_2_text: '”قیامت کے دن لوگوں میں سے میرے سب سے زیادہ قریب وہ شخص ہوگا جس نے مجھ پر سب سے زیادہ درود بھیجا ہوگا۔“',
    home_hadith_2_source: '— سنن ترمذی',
    home_hadith_3_text: '”جمعہ کے دن مجھ پر کثرت سے درود بھیجا کرو، کیونکہ یہ وہ دن ہے جس میں فرشتے حاضر ہوتے ہیں۔“',
    home_hadith_3_source: '— سنن ابن ماجہ',
    home_how_title: '3 مراحل میں روحانی سفر',
    home_how_step_1_title: '1. درود شریف پڑھیں',
    home_how_step_1_desc: 'اپنی روزمرہ کی زندگی میں، کسی بھی وقت اور کہیں بھی درود پاک تلاوت کریں۔',
    home_how_step_2_title: '2. فوری لاگ کریں',
    home_how_step_2_desc: 'ڈیٹا بیس کو اپ ڈیٹ کرنے کے لیے فارم پر اپنے پڑھے گئے درود کی تعداد درج کریں۔',
    home_how_step_3_title: '3. امت کی حوصلہ افزائی کریں',
    home_how_step_3_desc: 'عالمی کاؤنٹر اور لائیو فیڈ کو بڑھتے ہوئے دیکھیں اور دوسروں کو راغب کریں۔',
    home_feat_1_title: 'حقیقی وقت کا عالمی ملاپ',
    home_feat_1_desc: 'ہر لاگ ان پٹ فوراً ڈیٹا بیس میں محفوظ ہو جاتا ہے۔ پولنگ اپڈیٹس سے اعداد و شمار اور لیڈر بورڈ ہر ایک کی اسکرین پر تازہ رہتے ہیں۔',
    home_feat_2_title: 'تجزیات اور بصیرت',
    home_feat_2_desc: 'ملک کی تقسیم کے خوبصورت چارٹ، سرفہرست فعال شہروں کی درجہ بندی اور رجحان روحانی تصور فراہم کرتے ہیں۔',
    home_feat_3_title: 'عقیدت کا بورڈ',
    home_feat_3_desc: 'رینک میڈلز دنیا بھر کے سرفہرست تلاوت کنندگان کو سراہتے ہیں۔ ایک لائیو فیڈ کمیونٹی کی سرگرمی شیئر کرتی ہے۔',

    // Dashboard Page
    dash_title: 'اعداد و شمار کے ڈیش بورڈ',
    dash_subtitle: 'حقیقی وقت کے تجزیاتی گراف',
    dash_tab_countries: 'ممالک',
    dash_tab_cities: 'سرکردہ شہر',
    dash_tab_trend: 'رجحان',
    dash_live_feed: 'لائیو فیڈ',
    dash_waiting: 'تلاوت کا انتظار...',
    dash_feed_recited: 'نے پڑھے',
    dash_feed_durood: 'درود',
    dash_feed_from: 'سے',
    dash_counter_sub: 'کل پیشکشیں:',
    dash_counter_polling: 'براہ راست اپڈیٹ (5 سیکنڈ پولنگ)',
    dash_global_counter: 'عالمی کاؤنٹر',
    dash_country_totals: 'ملک وار مجموعی درود',
    dash_city_totals: 'شہر وار مجموعی درود',
    dash_breakdown_title: 'تاریخ اور مقام وار تفصیل',
    dash_breakdown_desc: 'مختلف اوقات اور مقامات کے لحاظ سے لاگ کیے گئے درود شریف کی تفصیل۔',
    dash_breakdown_daily: 'روزانہ',
    dash_breakdown_weekly: 'ہفتہ وار',
    dash_breakdown_monthly: 'ماہانہ',
    dash_breakdown_location: 'مقام (شہر، ملک)',
    dash_breakdown_total: 'کل تلاوتیں',
    dash_breakdown_submissions: 'کل پیشکشیں',
    dash_filter_date: 'تاریخ سے فلٹر',
    dash_filter_week: 'ہفتہ سے فلٹر',
    dash_filter_month: 'مہینہ سے فلٹر',
    dash_clear_filter: 'صاف کریں',

    // Log Page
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
    log_success: 'درود کی تعداد کامیابی سے لاگ ہو گئی! اللہ تعالی آپ کی تلاوت قبول فرمائے۔',
    log_btn_submit: 'درود لاگ کریں',
    log_niyyah_title: 'نیت اور عقیدت',
    log_niyyah_desc: 'درود لاگ کرنے سے پہلے، اپنی نیت کو اللہ اور اس کے رسول ﷺ کی رضا کے لیے خالص کریں۔ مقصد روحانی استقامت اور کمیونٹی کی حوصلہ افزائی ہے۔',
    log_tasbih_title: 'ڈیجیٹل تسبیح کاؤنٹر',
    log_tasbih_desc: 'ذکر کے دوران اپنے پڑھے گئے درود کی تعداد گننے کے لیے دائرے پر کلک کریں، اور پھر اسے فارم میں شامل کریں۔',
    log_tasbih_reset: 'دوبارہ شروع کریں',
    log_tasbih_apply: 'فارم میں شامل کریں',
    log_tasbih_added: '+{amount} فارم میں شامل ہو گیا!',

    // Leaderboard Page
    lead_title: 'عالمی لیڈربورڈ',
    lead_subtitle: 'روزانہ تلاوت میں سرگرم کمیونٹیز، شہروں اور افراد کا اعتراف',
    lead_grid_ind: 'سرفہرست انفرادی تلاوت کنندگان',
    lead_grid_country: 'فعال ممالک',
    lead_grid_city: 'فعال شہر',
    lead_logs: 'لاگز:',
    lead_recitations: 'تلاوتیں',
    lead_loading: 'ڈیٹا لوڈ ہو رہا ہے...',
    lead_no_records: 'ابھی تک کوئی ریکارڈ لاگ نہیں ہوا ہے۔',
    events_title: 'روحانی اور دینی پروگرام',
    events_subtitle: 'ہماری کمیونٹی کے زیر اہمام منعقد ہونے والی محافلِ میلاد، نعت اور دیگر روحانی اجتماعات کی تفصیلات۔',
    events_live_now: '🔴 لائیو جاری',
    events_no_found: 'کوئی پروگرام دستیاب نہیں ہے',
    events_check_back: 'اس وقت کوئی شائع شدہ پروگرام موجود نہیں ہے۔ براہ کرم بعد میں دوبارہ چیک کریں!',
    view_all: 'سب دیکھیں',
    footer_presented_by: 'زیرِ اہتمام: انجمن غلامانِ قلندر',
    footer_copyright: 'عالمی درود شریف ٹریکر۔ جملہ حقوق محفوظ ہیں۔'
  },
  sd: {
    // Navbar
    nav_home: 'هوم',
    nav_dashboard: 'ڊيش بورڊ',
    nav_log: 'درود لاگ ڪريو',
    nav_leaderboard: 'درجه بندي',
    nav_profile: 'پروفائل',
    nav_button: 'درود لاگ ڪريو',
    nav_events: 'پروگرام',
    nav_about: 'اسان باري',

    // Home Page
    org_name: 'انجمن غلامانِ قلندر',
    home_hero_badge: 'انجمن غلامانِ قلندر — عالمي تلاوت درود شريف',
    home_hero_title: 'درود شريف جي عالمي تلاوت',
    home_hero_subtitle: 'سڄي دنيا ۾ درود شريف جي پڙهڻ کي لاگ، ٽريڪ ۽ ڏسڻ لاءِ هڪ گڏيل پليٽ فارم. سڌي روحاني رابطي ۾ شامل ٿيو.',
    audio_player_title: 'روحاني آڊيو تلاوتون',
    audio_player_desc: 'پنهنجي عقيدت کي وڌائڻ لاءِ درود شريف جون خوبصورت ۽ روحاني تلاوتون ٻڌو.',
    audio_track_ibrahimi: 'درودِ ابراهيمي (معياري)',
    audio_track_taj: 'درودِ تاج (روحاني تلاوت)',
    audio_track_tunajjina: 'درودِ تنجينا (عقيدت واري آواز)',
    audio_reciter_ibrahimi: 'قاري عبدالباسط',
    audio_reciter_taj: 'روحاني پيشڪش',
    audio_reciter_tunajjina: 'خوبصورت عقيدت واري آواز',
    home_title: 'درود شريف ۽ ترجمو',
    home_durood_trans: '”اي الله! اسان جي سردار حضرت محمدؐ تي رحمت نازل فرماءِ جيڪو اُمي نبي آهي، ۽ سندس آل ۽ اصحابن تي، ۽ برڪت نازل فرماءِ ۽ سلامتي موڪل.“',
    home_virtues_section_title: 'درود پاڪ جون عظيم فضيلتون',
    home_virtues_section_subtitle: 'هڪ ڀيرو درود پاڪ پڙهڻ تي حاصل ٿيندڙ رباني انعام',
    home_virtue_1: 'هڪ دفعو درود پڙهڻ سان 10 نیکیون ملنديون آهن',
    home_virtue_2: '10 روحاني درجا بلند ٿيندا آهن',
    home_virtue_3: '10 گناهه معاف ڪيا ويندا آهن',
    home_virtue_1_sub: '10 نیکیون ملنديون',
    home_virtue_2_sub: '10 درجا بلند',
    home_virtue_3_sub: '10 گناهه معاف',
    home_quote: 'جيترو ٿي سگهي درود پاڪ پڙهو، زندگي پريشانين، مصيبتن ۽ مشڪلاتن کان پاڪ ٿي ويندي.',
    home_btn_log: 'درود لاگ ڪريو',
    home_btn_dash: 'ڊيش بورڊ ڏسو',
    home_counter_title: 'سڄي دنيا ۾ پڙهيل ڪل تعداد',
    home_live_sub: 'عالمي سطح تي لاگ ٿيندڙ سڌو سنئون پيشڪشون:',
    home_hadith_text: '”جيڪو مون تي هڪ ڀيرو درود موڪليندو، الله ان تي ڏهه رحمتون نازل فرمائيندو.“',
    home_hadith_source: '— صحيح مسلم',
    home_hadith_2_text: '”قيامت جي ڏينهن ماڻهن مان مون کي سڀ کان وڌيڪ ويجهو اهو هوندو جنهن مون تي سڀ کان وڌيڪ درود موڪليو هوندو.“',
    home_hadith_2_source: '— سنن ترمذي',
    home_hadith_3_text: '”جمعي جي ڏينهن مون تي ڪثرت سان درود موڪليو، ڇاڪاڻ ته هي اهو ڏينهن آهي جنهن ۾ ملائڪ حاضر ٿيندا آهن.“',
    home_hadith_3_source: '— سنن ابن ماجه',
    home_how_title: '3 مرحلن ۾ روحاني سفر',
    home_how_step_1_title: '1. درود پاڪ پڙهو',
    home_how_step_1_desc: 'پنهنجي روزاني جي ڪمن ڪارين ۾، ڪنهن به وقت ۽ ڪٿي به درود پاڪ پڙهو.',
    home_how_step_2_title: '2. فوري لاگ ڪريو',
    home_how_step_2_desc: 'ڊيٽابيس کي اپڊيٽ ڪرڻ لاءِ فارم تي درود جو تعداد درج ڪريو.',
    home_how_step_3_title: '3. امت جي حوصلا افزائي ڪريو',
    home_how_step_3_desc: 'عالمي ڪائونٽر ۽ لائيو فيڊ کي وڌندي ڏسو ۽ ٻين کي ترغيب ڏيو.',
    home_feat_1_title: 'ريئل ٽائيم عالمي هم آهنگي',
    home_feat_1_desc: 'هر لاگ ان پٽ فوراً ڊيٽابيس ۾ محفوظ ٿي ويندو آهي. پولنگ اپڊيٽس سان انگ اکر ۽ ليڊربورڊ هر هڪ جي اسڪرين تي تازا رهن ٿا.',
    home_feat_2_title: 'تجزيي ۽ بصيرت',
    home_feat_2_desc: 'ملڪ جي ورهاست جا خوبصورت چارٽ، سرگرم شهرن جي درجه بندي ۽ رجحان روحاني تصور فراهم ڪن ٿا.',
    home_feat_3_title: 'عقيدت جو بورڊ',
    home_feat_3_desc: 'رينڪ ميڊلز سڄي دنيا جي سرگرم پڙهندڙن کي ساراهين ٿا. هڪ لائيو فيڊ ڪميونيٽي جي سرگرمي شيئر ڪري ٿي.',

    // Dashboard Page
    dash_title: 'انگ اکر جو ڊيش بورڊ',
    dash_subtitle: 'ريئل ٽائيم تجزياتي گراف',
    dash_tab_countries: 'ملڪ',
    dash_tab_cities: 'سرگرم شهر',
    dash_tab_trend: 'رجحان',
    dash_live_feed: 'لائيو فيڊ',
    dash_waiting: 'پڙهڻ جو انتظار...',
    dash_feed_recited: 'پڙهيا',
    dash_feed_durood: 'درود',
    dash_feed_from: 'مان',
    dash_counter_sub: 'ڪل پيشڪشون:',
    dash_counter_polling: 'سڌو سنئون اپڊيٽ (5 سيڪنڊ پولنگ)',
    dash_global_counter: 'عالمي ڪائونٽر',
    dash_country_totals: 'ملڪ وار ڪل درود',
    dash_city_totals: 'شھر وار ڪل درود',
    dash_breakdown_title: 'تاريخ ۽ مقام وار تفصيل',
    dash_breakdown_desc: 'مختلف وقتن ۽ جڳهن جي لحاظ کان لاگ ڪيل درود شريف جو تفصيل.',
    dash_breakdown_daily: 'روزاني',
    dash_breakdown_weekly: 'هفتيوار',
    dash_breakdown_monthly: 'مهيني وار',
    dash_breakdown_location: 'مقام (شهر، ملڪ)',
    dash_breakdown_total: 'ڪل تلاوتون',
    dash_breakdown_submissions: 'ڪل پيشڪشون',
    dash_filter_date: 'تاريخ سان فلٽر',
    dash_filter_week: 'هفتي سان فلٽر',
    dash_filter_month: 'مهيني سان فلٽر',
    dash_clear_filter: 'صاف ڪريو',

    // Log Page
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
    log_success: 'درود جو تعداد ڪاميابيءَ سان لاگ ٿي ويو! الله تعاليٰ توهان جو پڙهڻ قبول فرمائي.',
    log_btn_submit: 'درود لاگ ڪريو',
    log_niyyah_title: 'نيت ۽ عقيدت',
    log_niyyah_desc: 'درود لاگ ڪرڻ کان اڳ، پنهنجي نيت کي الله ۽ ان جي رسول ﷺ جي رضا لاءِ خالص ڪريو. مقصد روحاني استقامت ۽ ڪميونيٽي جي حوصلا افزائي آهي.',
    log_tasbih_title: 'ڊيجيٽل تسبیح ڪائونٽر',
    log_tasbih_desc: 'ذڪر دوران پنهنجي پڙهيل درود جو تعداد ڳڻڻ لاءِ دائري تي ڪلڪ ڪريو، ۽ پوءِ ان کي فارم ۾ شامل ڪريو.',
    log_tasbih_reset: 'ريسيٽ ڪريو',
    log_tasbih_apply: 'فارم ۾ شامل ڪريو',
    log_tasbih_added: '+{amount} فارم ۾ شامل ٿي ويو!',

    // Leaderboard Page
    lead_title: 'عالمي ليڊربورڊ',
    lead_subtitle: 'روزاني پڙهڻ ۾ سرگرم ڪميونيٽيز, شهرن ۽ ماڻهن جو اعتراف',
    lead_grid_ind: 'سرفهرست انفرادي پڙهندڙ',
    lead_grid_country: 'سرگرم ملڪ',
    lead_grid_city: 'سرگرم شهر',
    lead_logs: 'لاگز:',
    lead_recitations: 'تلاوتون',
    lead_loading: 'ڊيٽا لوڊ ٿي رهيو آهي...',
    lead_no_records: 'اڃا تائين ڪو به رڪارڊ لاگ نه ٿيو آهي.',
    events_title: 'روحاني ۽ ديني پروگرام',
    events_subtitle: 'اسان جي ڪميونيٽي جي زير اهتمام منعقد ٿيندڙ محفلِ ميلاد، نعت ۽ ٻين روحاني گڏجاڻين جا تفصيل.',
    events_live_now: '🔴 لائيو جاري',
    events_no_found: 'ڪو به پروگرام نه مليو',
    events_check_back: 'هن وقت ڪو به شايع ٿيل پروگرام موجود ناهي. مهرباني ڪري بعد ۾ ٻيهر چيڪ ڪريو!',
    view_all: 'سڀ ڏسو',
    footer_presented_by: 'زيرِ اهتمام: انجمن غلامانِ قلندر',
    footer_copyright: 'عالمي درود شريف ٽريڪر. سڀ حق محفوظ آهن.'
  }
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        const savedLang = localStorage.getItem('durood_tracker_lang') as Language;
        if (savedLang === 'en' || savedLang === 'ur' || savedLang === 'sd') {
          setLanguageState(savedLang);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('durood_tracker_lang', lang);
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  const dynamicTranslations: Record<Language, Record<string, string>> = {
    en: {},
    ur: {
      // Common Country Names
      'pakistan': 'پاکستان',
      'saudi arabia': 'سعودی عرب',
      'united arab emirates': 'متحدہ عرب امارات',
      'united kingdom': 'برطانیہ',
      'united states': 'امریکہ',
      'canada': 'کینیڈا',
      'australia': 'آسٹریلیا',
      'india': 'بھارت',
      
      // Common City Names
      'karachi': 'کراچی',
      'lahore': 'لاہور',
      'islamabad': 'اسلام آباد',
      'rawalpindi': 'راولپنڈی',
      'faisalabad': 'فیصل آباد',
      'multan': 'ملتان',
      'peshawar': 'پشاور',
      'quetta': 'کوئٹہ',
      'hyderabad': 'حیدرآباد',
      'sukkur': 'سکھر',
      'mecca': 'مکہ مکرمہ',
      'medina': 'مدینہ منورہ',
      'jeddah': 'جدہ',
      'riyadh': 'ریاض',
      'london': 'لندن',
      'new york': 'نیویارک',
      'anonymous': 'گمنام',

      // Event titles
      'annually mehfil october 2026': 'سالانہ محفل اکتوبر ۲۰۲۶',
      'mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat': 'محفلِ میلاد النبی ﷺ - نورِ ہدایت',
      'mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat ': 'محفلِ میلاد النبی ﷺ - نورِ ہدایت',
      ' mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat': 'محفلِ میلاد النبی ﷺ - نورِ ہدایت',
      'weekly durood gathering': 'ہفتہ وار درود اجتماع',
      'special durood & dhikr mehfil': 'خصوصی محفلِ درود و ذکر',
      'millad': 'میلاد',
      'upcoming': 'آنے والا',
      'completed': 'مکمل',
      'live': 'لائیو',

      // Event Venues
      'lal bagh sehwan sharif': 'لال باغ سیہون شریف',
      'rehmani nagar': 'رحمانی نگر',
      'markaz anjuman ghulaman-e-qalandar': 'مرکز انجمن غلامانِ قلندر',
      'madinah masjid, karachi': 'مدینہ مسجد، کراچی',
      
      // Event Organizers
      'agq': 'انجمن غلامانِ قلندر',
      'anjuman ghulaman-e-qalandar': 'انجمن غلامانِ قلندر',
      'anjuman durood shareef': 'انجمن درود شریف',

      // Event descriptions
      'an evening of spiritual reflection, collective remembrance (zikr), and recitation of durood sharif. the event features beautiful naat recitations by guest reciters, followed by a special collective dua for peace and prosperity. separate seating is arranged for sisters.':
        'روحانی غور و فکر، اجتماعی ذکر اور درود شریف کی تلاوت کی ایک شام۔ اس پروگرام میں مہمان نعت خوانوں کی طرف سے خوبصورت نعت خوانی پیش کی جائے گی، جس کے بعد امن اور خوشحالی کے لیے خصوصی اجتماعی دعا ہوگی۔ خواتین کے لیے بیٹھنے کا الگ انتظام ہے۔',
      'this is a test event scheduled for tomorrow to verify the \'upcoming\' state works as expected.':
        'یہ ایک آزمائشی پروگرام ہے جو کل کے لیے شیڈول ہے تاکہ تصدیق کی جا سکے کہ \'آنے والا\' اسٹیٹس توقع کے مطابق کام کر رہا ہے۔',
      'a beautiful spiritual gathering for recitation of durood shareef, naat shareef, and collective prayers.':
        'درود شریف، نعت شریف کی تلاوت اور اجتماعی دعاؤں کے لیے ایک خوبصورت روحانی اجتماع۔',
      'we cordially invite all lovers of the prophet (ﷺ) to join us for a blessed and spiritually uplifting mehfil-e-milad. in this sacred gathering, renowned naat reciters will offer their tributes to the holy prophet (ﷺ), and distinguished scholars will shed light on beautiful aspects of seerat-un-nabi (ﷺ) (the prophetic life). \ncommences with the recitation of the holy quran • heart-touching naat recitations by esteemed guests • special lecture on the life and teachings of the prophet (ﷺ) • concluding with heartfelt durood-o-salam and special prayers • niaz / langar (community dinner) will be served at the end\n\nbring your family and friends to participate in this luminous gathering and receive the immense blessings of reciting durood-o-salam together.':
        'ہم دل کی گہرائیوں سے تمام عاشقانِ رسول ﷺ کو ایک بابرکت اور روحانی طور پر بلند کرنے والی محفلِ میلاد میں شرکت کی دعوت دیتے ہیں۔ اس مقدس اجتماع میں نامور نعت خوان حضورِ اکرم ﷺ کی بارگاہ میں عقیدت کے پھول پیش کریں گے، اور ممتاز علماءِ کرام سیرتِ رسول ﷺ کے خوبصورت پہلوؤں پر روشنی ڈالیں گے۔\nقرآن پاک کی تلاوت سے آغاز • معزز مہمانوں کی دل چھو لینے والی نعتیں • رسول اکرم ﷺ کی حیات طیبہ اور تعلیمات پر خصوصی خطاب • درود و سلام اور خصوصی دعاؤں پر اختتام • نیاز / لنگر (اجتماعی کھانا) آخر میں پیش کیا جائے گا\n\nاس نورانی محفل میں شرکت کے لیے اپنے خاندان اور دوستوں کو ساتھ لائیں اور مل کر درود و سلام پڑھنے کی بے پناہ برکات حاصل کریں۔',

      'weekly milad': 'ہفتہ وار محفلِ میلادِ مصطفیٰ ﷺ',
      'weekly gathering': 'ہفتہ وار روحانی اجتماع',
      'mehfil e milad': 'ہفتہ وار محفلِ میلادِ مصطفیٰ ﷺ',
      'monthly program': 'ماہانہ روحانی پروگرام',
      'weekly halqa e dhikr': 'ہفتہ وار حلقۂ ذکر',
      'weekly halqa e zikr': 'ہفتہ وار حلقۂ ذکر',
      'shab e barat': 'شبِ برات اجتماع',
      'ramadan program': 'رمضان المبارک روحانی پروگرام',
      'laylatul qadr': 'لیلۃ القدر روحانی اجتماع',
      'weekly milad program': 'ہفتہ وار محفلِ میلادِ مصطفیٰ ﷺ',
      'no description provided for this event.': 'اس پروگرام کے لیے کوئی تفصیل فراہم نہیں کی گئی ہے۔',
      'no description': 'کوئی تفصیل نہیں'
    },
    sd: {
      // Common Country Names
      'pakistan': 'پاڪستان',
      'saudi arabia': 'سعودي عرب',
      'united arab emirates': 'گڏيل عرب امارات',
      'united kingdom': 'برطانيا',
      'united states': 'آمريڪا',
      'canada': 'ڪينيڊا',
      'australia': 'آسٽريليا',
      'india': 'انڊيا',
      
      // Common City Names
      'karachi': 'ڪراچي',
      'lahore': 'لاهور',
      'islamabad': 'اسلام آباد',
      'rawalpindi': 'راولپنڊي',
      'faisalabad': 'فيصل آباد',
      'multan': 'ملتان',
      'peshawar': 'پشاور',
      'quetta': 'ڪوئيٽا',
      'hyderabad': 'حيدرآباد',
      'sukkur': 'سکر',
      'mecca': 'مڪو پاڪ',
      'medina': 'مدينو پاڪ',
      'jeddah': 'جده',
      'riyadh': 'رياض',
      'london': 'لنڊن',
      'new york': 'نيويارڪ',
      'anonymous': 'گمنام',

      // Event titles
      'annually mehfil october 2026': 'سالياني محفل آڪٽوبر ۲۰۲۶',
      'mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat': 'محفلِ ميلاد النبي ﷺ - نورِ هدايت',
      'mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat ': 'محفلِ ميلاد النبي ﷺ - نورِ هدايت',
      ' mehfil-e-milad-un-nabi (ﷺ) - noor-e-hidayat': 'محفلِ ميلاد النبي ﷺ - نورِ هدايت',
      'weekly durood gathering': 'هفتيوار درود اجتماع',
      'special durood & dhikr mehfil': 'خصوصي محفلِ درود ۽ ذڪر',
      'millad': 'ميلاد',
      'upcoming': 'ايندڙ',
      'completed': 'مکمل',
      'live': 'لائيو',

      // Event Venues
      'lal bagh sehwan sharif': 'لال باغ سهڻو شريف',
      'rehmani nagar': 'رحماني نگر',
      'markaz anjuman ghulaman-e-qalandar': 'مرڪز انجمن غلامانِ قلندر',
      'madinah masjid, karachi': 'مدينو مسجد، ڪراچي',
      
      // Event Organizers
      'agq': 'انجمن غلامانِ قلندر',
      'anjuman ghulaman-e-qalandar': 'انجمن غلامانِ قلندر',
      'anjuman durood shareef': 'انجمن درود شريف',

      // Event descriptions
      'an evening of spiritual reflection, collective remembrance (zikr), and recitation of durood sharif. the event features beautiful naat recitations by guest reciters, followed by a special collective dua for peace and prosperity. separate seating is arranged for sisters.':
        'روحاني غور ۽ فڪر, اجتماعي ذڪر ۽ درود شريف جي تلاوت جي هڪ شام. هن پروگرام ۾ مهمان نعت خوانن پاران خوبصورت نعت خواني پيش ڪئي ويندي، جنهن کان پوءِ امن ۽ خوشحالي لاءِ خاص اجتماعي دعا ٿيندي. عورتن لاءِ ويهڻ جو الڳ بندوبست آهي.',
      'this is a test event scheduled for tomorrow to verify the \'upcoming\' state works as expected.':
        'هي هڪ آزمائشي پروگرام آهي جيڪو سڀاڻي لاءِ شيڊول ڪيو ويو آهي ته جيئن تصديق ڪري سگهجي ته \'ايندڙ\' اسٽيٽس صحيح ڪم ڪري رهيو آهي.',
      'a beautiful spiritual gathering for recitation of durood shareef, naat shareef, and collective prayers.':
        'درود شريف، نعت شريف جي تلاوت ۽ اجتماعي دعائن لاءِ هڪ خوبصورت روحاني گڏجاڻي.',
      'we cordially invite all lovers of the prophet (ﷺ) to join us for a blessed and spiritually uplifting mehfil-e-milad. in this sacred gathering, renowned naat reciters will offer their tributes to the holy prophet (ﷺ), and distinguished scholars will shed light on beautiful aspects of seerat-un-nabi (ﷺ) (the prophetic life). \ncommences with the recitation of the holy quran • heart-touching naat recitations by esteemed guests • special lecture on the life and teachings of the prophet (ﷺ) • concluding with heartfelt durood-o-salam and special prayers • niaz / langar (community dinner) will be served at the end\n\nbring your family and friends to participate in this luminous gathering and receive the immense blessings of reciting durood-o-salam together.':
        'اسان دل جي گهرائين سان سمورن عاشقِ رسول ﷺ کي هڪ بابرڪت ۽ روحاني محفلِ ميلاد ۾ شرڪت جي دعوت ڏيون ٿا. هن مقدس ميڙ ۾ نامور نعت خوان حضورِ اڪرم ﷺ جي بارگاهه ۾ عقيدت جا گل پيش ڪندا، ۽ ناميارا عالم سڳورا سيرتِ رسول ﷺ جي خوبصورت پهلوئن تي روشني وجهندا.\nقرآن پاڪ جي تلاوت سان شروعات • معزز مهمانن پاران دل کي ڇهندڙ نعتون • رسول اڪرم ﷺ جي حيات طيبه ۽ تعليمات تي خاص خطاب • درود ۽ سلام ۽ خاص دعائن تي پڄاڻي • نياز / لنگر (اجتماعي ماني) آخر ۾ پيش ڪئي ويندي\n\nهن نوراني محفل ۾ شرڪت لاءِ پنهنجي خاندان ۽ دوستن کي گڏ آڻيو ۽ گڏجي درود و سلام پڙهڻ جون بي پناهه برڪتون حاصل ڪريو.',

      'weekly milad': 'هفتيوار محفلِ ميلادِ مصطفيٰ ﷺ',
      'weekly gathering': 'هفتيوار روحاني اجتماع',
      'mehfil e milad': 'هفتيوار محفلِ ميلادِ مصطفيٰ ﷺ',
      'monthly program': 'مهينيوار روحاني پروگرام',
      'weekly halqa e dhikr': 'هفتيوار حلقو ذڪر',
      'weekly halqa e zikr': 'هفتيوار حلقو ذڪر',
      'shab e barat': 'شبِ برات اجتماع',
      'ramadan program': 'رمضان المبارڪ روحاني پروگرام',
      'laylatul qadr': 'ليلة قدر روحاني اجتماع',
      'weekly milad program': 'هفتيوار محفلِ ميلادِ مصطفيٰ ﷺ',
      'no description provided for this event.': 'هن پروگرام لاءِ ڪو به تفصيل فراهم نه ڪيو ويو آهي.',
      'no description': 'ڪو به تفصيل ناهي'
    }
  };

  const tDynamic = (text: string | null | undefined): string => {
    if (!text) return '';
    const cleanText = text.trim();
    const lowerText = cleanText.toLowerCase();
    
    // Check direct translations mapping first
    if (dynamicTranslations[language][lowerText]) {
      return dynamicTranslations[language][lowerText];
    }

    let translated = cleanText;

    if (language === 'ur' || language === 'sd') {
      const isUr = language === 'ur';
      
      // Perform weekday translations
      const weekdays = isUr ? {
        'Monday': 'پیر', 'Tuesday': 'منگل', 'Wednesday': 'بدھ', 'Thursday': 'جمعرات',
        'Friday': 'جمعہ', 'Saturday': 'ہفتہ', 'Sunday': 'اتوار'
      } : {
        'Monday': 'سومر', 'Tuesday': 'اڱارو', 'Wednesday': 'اربع', 'Thursday': 'خميس',
        'Friday': 'جمعو', 'Saturday': 'ڇنڇر', 'Sunday': 'آچر'
      };

      // Perform month translations
      const months = isUr ? {
        'January': 'جنوری', 'February': 'فروری', 'March': 'مارچ', 'April': 'اپریل',
        'May': 'مئی', 'June': 'جون', 'July': 'جولائی', 'August': 'اگست',
        'September': 'ستمبر', 'October': 'اکتوبر', 'November': 'نومبر', 'December': 'دسمبر',
        'Jan': 'جنوری', 'Feb': 'فروری', 'Mar': 'مارچ', 'Apr': 'اپریل',
        'Jun': 'جون', 'Jul': 'جولائی', 'Aug': 'اگست', 'Sep': 'ستمبر',
        'Oct': 'اکتوبر', 'Nov': 'نومبر', 'Dec': 'دسمبر'
      } : {
        'January': 'جنوري', 'February': 'فيبروري', 'March': 'مارچ', 'April': 'اپريل',
        'May': 'مئي', 'June': 'جون', 'July': 'جولاءِ', 'August': 'آگسٽ',
        'September': 'سيپٽمبر', 'October': 'آڪٽوبر', 'November': 'نومبر', 'December': 'ڊسمبر',
        'Jan': 'جنوري', 'Feb': 'فيبروري', 'Mar': 'مارچ', 'Apr': 'اپريل',
        'Jun': 'جون', 'Jul': 'جولاءِ', 'Aug': 'آگسٽ', 'Sep': 'سيپٽمبر',
        'Oct': 'آڪٽوبر', 'Nov': 'نومبر', 'Dec': 'ڊسمبر'
      };

      // Replace days
      for (const [eng, langVal] of Object.entries(weekdays)) {
        translated = translated.replace(new RegExp(eng, 'gi'), langVal);
      }
      
      // Replace months
      for (const [eng, langVal] of Object.entries(months)) {
        translated = translated.replace(new RegExp(eng, 'gi'), langVal);
      }

      // Replace AM/PM and "at"
      translated = translated
        .replace(/\bat\b/gi, isUr ? 'بجے' : 'تي')
        .replace(/\bAM\b/gi, isUr ? 'صبح' : 'صبح')
        .replace(/\bPM\b/gi, isUr ? 'شام' : 'شام');

      // Replace digits if the string is predominantly a date or time or count
      const hasNumbers = /\d/.test(translated);
      const isDateOrTime = hasNumbers && (
        /بجے|صبح|شام|تي|:|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|جنوری|فروری|مارچ|اپریل|مئی|جون|جولائی|اگست|ستمبر|اکتوبر|نومبر|دسمبر|جنوري|فيبروري|اپريل|مئي|جولاءِ|آگسٽ|سيپٽمبر|آڪٽوبر|ڊسمبر/i.test(translated)
      );
      
      if (isDateOrTime || /^\d+$/.test(cleanText)) {
        const arabicDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        translated = translated.replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
      }
    }

    return translated;
  };

  const isRtl = language === 'ur' || language === 'sd';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tDynamic, isRtl }}>
      <div dir={isRtl ? 'rtl' : 'ltr'} className={isRtl ? 'font-urdu' : ''}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
