'use client';

import Link from 'next/link';
import { 
  ChevronLeft, Star, User, GraduationCap, Heart, Briefcase, 
  BookOpen, Sparkles, HandHeart, Award, CloudMoon, Flower2, 
  MapPin, Crown 
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function AboutPage() {
  const { language, t } = useLanguage();

  const content = {
    en: {
      title: 'About Us',
      subtitle: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA)',
      intro_title: 'Introduction',
      intro_desc: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (Rahmatullah Alaih), popular known as Meeral Sain, was a distinguished Sufi saint, spiritual guide, scholar, educator, and preacher who dedicated his life to the service of Islam, the promotion of Durood-o-Salam, and the spiritual development of humanity. Among his followers, devotees, and admirers, he inspired countless individuals through his wisdom, humility, and devotion to the teachings of Islam. His lifelong commitment to spreading the love of Allah and His Beloved Prophet Muhammad ﷺ earned him immense respect and admiration throughout Pakistan and beyond.',
      
      personal_title: 'Personal Information',
      personal_name_label: 'Full Name',
      personal_name_val: 'Hazrat Ahmed Ali Qureshi Qalandar (RA)',
      personal_father_label: 'Father',
      personal_father_val: 'Hazrat Mian Jan Muhammad Qureshi (RA)',
      personal_mother_label: 'Mother',
      personal_mother_val: 'Bibi Maryam (RA)',
      personal_dob_label: 'Date of Birth',
      personal_dob_val: '11 Jamadi-ul-Sani 1351 AH (Corresponding to 1 October 1933)',
      personal_pob_label: 'Place of Birth',
      personal_pob_val: 'Goth Taga Sharif, Dadu, Sindh, Pakistan',
  
      edu_title: 'Education',
      edu_desc: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) received his primary education in Taga Sharif, where he developed a strong foundation in both religious and academic learning. His passion for knowledge led him to pursue higher education, earning a Double Master\'s Degree (M.A.). He further enhanced his academic qualifications by completing Postgraduate Studies in Advanced Educational Studies from the University of Reading, United Kingdom. His unique combination of spiritual wisdom and modern education enabled him to serve society effectively as a scholar, educator, and spiritual mentor.',
  
      family_title: 'Marriage and Family',
      family_desc1: 'In 1962, Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) married the daughter of Faqeer Syed Bilawal Khan. Alongside his spiritual and social responsibilities, he maintained a devoted family life rooted in Islamic values and service to humanity.',
      family_sons_label: 'Allah blessed him with three sons and two daughters:\nSons:',
      family_sons: ['Baba Sain Major Asghar Ali Qureshi', 'Baba Sain Safdar Ali Qureshi', 'Baba Sain Akbar Ali Qureshi'],
      family_desc2: 'His family continued to uphold the values of faith, devotion, service, and spirituality that he exemplified throughout his life.',
  
      career_title: 'Academic, Professional and Administrative Services',
      career_desc1: 'Throughout his distinguished career, Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) served in various educational and administrative positions, contributing significantly to the development of education and society. His notable appointments included:',
      career_items: ['Primary School Teacher', 'Head Master', 'College Professor', 'National Book Foundation', 'Secretary, UGC', 'Chairman, Inspection Commission', 'Member, Permanent Inspection Commission'],
      career_desc2: 'In addition to his educational and administrative responsibilities, he also served in the Sharia Department, where he devoted himself to explaining and interpreting the teachings of the Holy Quran.',
  
      literary_title: 'Literary and Scholarly Contributions',
      literary_desc1: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) made valuable contributions to Islamic scholarship and literature. His notable works include:',
      literary_items: ['Shah Abdul Latif – A Great Sufi Saint', 'Maulana Jalaluddin Rumi', 'Arabic Contribution Towards Civilization of Sindh', 'Shahadat Qalandar', 'Hazrat Qalandar Lal Shahbaz Marwandi'],
      literary_desc2: 'These works continue to serve as valuable resources for students, researchers, and seekers of spiritual knowledge.',
  
      spiritual_title: 'Spiritual Journey and Khilafat',
      spiritual_desc1: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) belonged to the Owaisi Qalandari Silsila, a respected spiritual order connected through Hazrat Ghous Bahaudin Zikeria (RA), whose lineage traces back to the descendants of Hazrat Imam Ali (RA).',
      spiritual_desc2: 'In 1952, he was granted Spiritual Succession (Khilafat) and formally embarked upon his mission of spiritual guidance and service. From that period onward, he dedicated his life to the remembrance of Allah, the love of the Holy Prophet Muhammad ﷺ, and the spiritual training of seekers.',
  
      durood_title: 'Promotion of Durood-o-Salam',
      durood_desc1: 'To further strengthen this mission, the Anjuman Ghulaman-e-Qalandar was established on 12 March 1988.',
      durood_desc2: 'The purpose of this organization was to spread and recite of Durood pak also unite those attending gatherings of Salat and Salam and guide them along the spiritual path inspired and lead by Hazrat Lal Shahbaz Qalandar (RA).',
  
      retirement_title: 'Retirement',
      retirement_desc: 'In 1993, Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) retired from his formal professional responsibilities. At the time of retirement, he continued serving in the Sharia Department and remained engaged in explaining and interpreting the Holy Quran, ensuring that his knowledge and wisdom continued to benefit the community.',
  
      illness_title: 'Illness and Final Days',
      illness_desc: 'During the later years of his life, Hazrat Sahib experienced serious health challenges and was admitted to NMI Hospital, where he remained under treatment in the Spinal Intensive Care Unit (ICU). Despite physical difficulties, he remained spiritually steadfast and continued guiding his followers with patience, faith, and devotion.',
  
      wisal_title: 'Wisal Mubarak (Passing Away)',
      wisal_desc: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) departed from this world on 6 July 2001, corresponding to 14 Rabi-us-Sani 1422 AH, at approximately 1:30 AM.\n\nHis passing marked the end of a remarkable life dedicated to faith, education, spirituality, and service to humanity. However, his teachings, writings, and spiritual legacy continue to inspire generations of followers and admirers.',
  
      shrine_title: 'Shrine and Resting Place',
      shrine_desc: 'The blessed shrine is located at the Shrine of Qalandar in the old city of Lal Bagh, Sehwan Sharif.',
  
      selected_durood_title: 'Specially Selected Durood',
      selected_durood_translation: '"O Allah, send blessings upon our master Muhammad, the unlettered Prophet, and upon his family and companions, and grant them Your blessings and peace."',
  
      legacy_title: 'Legacy',
      legacy_desc: 'Hazrat Baba Sain Ahmed Ali Qureshi Qalandar (RA) left behind a lasting legacy of faith, knowledge, spirituality, and service. Through his teachings, writings, educational contributions, promotion of Durood-o-Salam, and spiritual guidance, he touched the lives of countless individuals. His mission continues through his family, followers, and organizations dedicated to preserving and spreading his message of love, peace, devotion, and remembrance of Allah and His Beloved Prophet Muhammad ﷺ.'
    },
    ur: {
      title: 'تعارف (About Us)',
      subtitle: 'حضرت بابا سائیں احمد علی قریشی قلندر (رح)',
      intro_title: 'تعارف',
      intro_desc: 'حضرت بابا سائیں احمد علی قریشی قلندر (رحمۃ اللہ علیہ)، جو کہ میرل سائیں کے نام سے مشہور ہیں، ایک ممتاز صوفی بزرگ، روحانی پیشوا، عالم، ماہرِ تعلیم، اور مبلغ تھے جنہوں نے اپنی زندگی اسلام کی خدمت، درود و سلام کے فروغ، اور انسانیت کی روحانی ترقی کے لیے وقف کر دی۔ آپ نے اپنی حکمت، عاجزی اور اسلامی تعلیمات سے وابستگی کے ذریعے لاتعداد افراد کو متاثر کیا۔ آپ کی اللہ اور اس کے پیارے نبی محمد ﷺ سے محبت پھیلانے کی اس طویل وابستگی نے آپ کو پاکستان اور دنیا بھر میں بے پناہ عزت و احترام بخشا۔',
      
      personal_title: 'ذاتی معلومات',
      personal_name_label: 'پورا نام',
      personal_name_val: 'حضرت احمد علی قریشی قلندر (رح)',
      personal_father_label: 'والد کا نام',
      personal_father_val: 'حضرت میاں جان محمد قریشی (رح)',
      personal_mother_label: 'والدہ کا نام',
      personal_mother_val: 'بی بی مریم (رح)',
      personal_dob_label: 'تاریخِ پیدائش',
      personal_dob_val: '11 جمادی الثانی 1351 ہجری (مطابق 1 اکتوبر 1933)',
      personal_pob_label: 'جائے پیدائش',
      personal_pob_val: 'گوٹھ ٹگہ شریف، دادو، سندھ، پاکستان',
  
      edu_title: 'تعلیم',
      edu_desc: 'حضرت بابا سائیں احمد علی قریشی قلندر (رح) نے اپنی ابتدائی تعلیم ٹگہ شریف میں حاصل کی، جہاں آپ نے دینی اور دنیاوی علوم میں ایک مضبوط بنیاد قائم کی۔ علم کے شوق نے آپ کو اعلیٰ تعلیم کے حصول کی طرف راغب کیا، اور آپ نے ڈبل ماسٹرز ڈگری (M.A.) حاصل کی۔ آپ نے برطانیہ کی یونیورسٹی آف ریڈنگ سے ایڈوانسڈ ایجوکیشنل اسٹڈیز میں پوسٹ گریجویٹ تعلیم بھی مکمل کی۔ آپ کی روحانی حکمت اور جدید تعلیم کے انوکھے امتزاج نے آپ کو ایک عالم، ماہر تعلیم، اور روحانی سرپرست کے طور پر معاشرے کی بہترین خدمت کرنے کے قابل بنایا۔',
  
      family_title: 'ازدواجی اور خاندانی زندگی',
      family_desc1: '1962 میں، حضرت بابا سائیں احمد علی قریشی قلندر (رح) کی شادی فقیر سید بلاول خان کی صاحبزادی سے ہوئی۔ اپنی روحانی اور سماجی ذمہ داریوں کے ساتھ ساتھ، آپ نے ایک پرعزم خاندانی زندگی گزاری جس کی بنیاد اسلامی اقدار اور انسانیت کی خدمت پر تھی۔',
      family_sons_label: 'اللہ تعالیٰ نے آپ کو تین بیٹوں اور دو بیٹیوں سے نوازا:',
      family_sons: ['بابا سائیں میجر اصغر علی قریشی', 'بابا سائیں صفدر علی قریشی', 'بابا سائیں اکبر علی قریشی'],
      family_desc2: 'آپ کے خاندان نے ایمان، عقیدت، خدمت اور روحانیت کی ان اقدار کو برقرار رکھا جن کی آپ نے زندگی بھر مثال قائم کی۔',
  
      career_title: 'تعلیمی، پیشہ ورانہ اور انتظامی خدمات',
      career_desc1: 'اپنے شاندار کیریئر کے دوران، آپ نے مختلف تعلیمی اور انتظامی عہدوں پر خدمات انجام دیں:',
      career_items: ['پرائمری ٹیچر', 'ہیڈ ماسٹر', 'کالج پروفیسر', 'نیشنل بک فاؤنڈیشن', 'سیکرٹری، UGC', 'چیئرمین، انسپکشن کمیشن', 'رکن، مستقل انسپکشن کمیشن'],
      career_desc2: 'اس کے علاوہ، آپ نے شعبہ شرعیہ میں بھی خدمات انجام دیں، جہاں آپ نے قرآن پاک کی تعلیمات کی وضاحت اور تشریح کے لیے خود کو وقف کیا۔',
  
      literary_title: 'علمی و ادبی خدمات',
      literary_desc1: 'آپ کی قابل ذکر تصانیف میں شامل ہیں:',
      literary_items: ['شاہ عبداللطيف – ایک عظیم صوفی بزرگ', 'مولانا جلال الدین رومی', 'سندھ کی تہذیب میں عربوں کا کردار', 'شہادت قلندر', 'حضرت قلندر لال شہباز مروندی'],
      literary_desc2: 'یہ تصانیف آج بھی طلباء، محققین، اور روحانی علم کے متلاشیوں کے لیے قیمتی وسائل کے طور پر موجود ہیں۔',
  
      spiritual_title: 'روحانی سفر اور خلافت',
      spiritual_desc1: 'آپ کا تعلق اویسی قلندری سلسلے سے تھا، جو حضرت غوث بہاؤالدین زکریا (رح) سے جڑا ایک معزز روحانی سلسلہ ہے، اور جس کا شجرہ نسب حضرت امام علی (رض) کی اولاد سے ملتا ہے۔',
      spiritual_desc2: '1952 میں، آپ کو روحانی جانشینی (خلافت) عطا کی گئی اور آپ نے باضابطہ طور پر روحانی رہنمائی اور خدمت کا اپنا مشن شروع کیا۔ اس وقت سے آپ نے اپنی زندگی اللہ کے ذکر، نبی اکرم ﷺ کی محبت اور سالکین کی روحانی تربیت کے لیے وقف کر دی۔',
  
      durood_title: 'درود و سلام کا فروغ',
      durood_desc1: 'اس مشن کو مزید مضبوط کرنے کے لیے 12 مارچ 1988 کو "انجمن غلامانِ قلندر" کا قیام عمل میں آیا۔',
      durood_desc2: 'اس تنظیم کا مقصد درود پاک کا فروغ اور تلاوت تھا، نیز صلوٰۃ و سلام کی محافل میں شریک ہونے والوں کو متحد کرنا اور انہیں حضرت لال شہباز قلندر (رح) کی رہنمائی میں روحانی راستے پر گامزن کرنا تھا۔',
  
      retirement_title: 'ریٹائرمنٹ',
      retirement_desc: '1993 میں، آپ اپنی رسمی پیشہ ورانہ ذمہ داریوں سے سبکدوش ہو گئے۔ اس کے بعد بھی آپ نے شعبہ شرعیہ میں خدمات جاری رکھیں اور قرآن مجید کی تشریح میں مصروف رہے۔',
  
      illness_title: 'بیماری اور آخری ایام',
      illness_desc: 'زندگی کے آخری سالوں میں آپ کو صحت کے شدید مسائل کا سامنا کرنا پڑا اور آپ کو NMI ہسپتال (اسپائنل آئی سی یو) میں داخل کیا گیا۔ جسمانی تکالیف کے باوجود، آپ روحانی طور پر ثابت قدم رہے۔',
  
      wisal_title: 'وصال مبارک',
      wisal_desc: 'آپ 6 جولائی 2001 (بمطابق 14 ربیع الثانی 1422 ہجری) کی رات تقریباً 1:30 بجے اس فانی دنیا سے پردہ فرما گئے۔',
  
      shrine_title: 'مزار مبارک',
      shrine_desc: 'آپ کا مزار مبارک لال باغ، سیہون شریف کے پرانے شہر میں قلندر کے مزار کے پاس واقع ہے۔',
  
      selected_durood_title: 'منتخب درود پاک',
      selected_durood_translation: '"اے اللہ، ہمارے آقا محمد، نبی اُمی ﷺ، اور ان کی آل اور اصحاب پر درود اور سلام نازل فرما اور انہیں اپنی برکتیں اور سلامتی عطا فرما۔"',
  
      legacy_title: 'ورثہ',
      legacy_desc: 'حضرت بابا سائیں احمد علی قریشی قلندر (رح) نے ایمان، علم، روحانیت اور خدمت کا ایک لازوال ورثہ چھوڑا ہے۔ اپنی تعلیمات، تصانیف، تعلیمی خدمات، درود و سلام کے فروغ، اور روحانی رہنمائی کے ذریعے آپ نے لاتعداد لوگوں کی زندگیوں کو چھوا۔ آپ کا یہ مشن آپ کے خاندان، پیروکاروں اور ان تنظیموں کے ذریعے آج بھی جاری ہے جو اللہ اور اس کے پیارے نبی محمد ﷺ کی یاد، امن، محبت اور عقیدت کا پیغام پھیلانے کے لیے کوشاں ہیں۔'
    },
    sd: {
      title: 'تعارف (About Us)',
      subtitle: 'حضرت بابا سائين احمد علي قريشي قلندر (رح)',
      intro_title: 'تعارف',
      intro_desc: 'حضرت بابا سائين احمد علي قريشي قلندر (رحمت الله عليه)، جيڪو ميرل سائين جي نالي سان مشهور آهي، هڪ اعليٰ صوفي بزرگ، روحاني پيشوا، عالم، تعليم دان ۽ مبلغ هو جنهن پنهنجي زندگي اسلام جي خدمت، درود ۽ سلام جي واڌاري ۽ انسانيت جي روحاني ترقيءَ لاءِ وقف ڪري ڇڏي. سندس حڪمت، نماڻائي ۽ اسلامي تعليمات سان وابستگيءَ بيشمار ماڻهن کي متاثر ڪيو. اللہ ۽ ان جي پياري نبي محمد ﷺ سان محبت ڦهلائڻ جي سندس حياتي جي ڪوشش کيس پاڪستان ۽ ان کان ٻاهر بي انتها عزت بخشي.',
      
      personal_title: 'ذاتي معلومات',
      personal_name_label: 'پورو نالو',
      personal_name_val: 'حضرت احمد علي قريشي قلندر (رح)',
      personal_father_label: 'والد جو نالو',
      personal_father_val: 'حضرت ميان جان محمد قريشي (رح)',
      personal_mother_label: 'والده جو نالو',
      personal_mother_val: 'بي بي مريم (رح)',
      personal_dob_label: 'پيدائش جي تاريخ',
      personal_dob_val: '11 جمادي الثاني 1351 هجري (بمطابق 1 آڪٽوبر 1933)',
      personal_pob_label: 'پيدائش جو هنڌ',
      personal_pob_val: 'ڳوٺ ٽڳه شريف، دادو، سنڌ، پاڪستان',
  
      edu_title: 'تعليم',
      edu_desc: 'حضرت بابا سائين احمد علي قريشي قلندر (رح) پنهنجي شروعاتي تعليم ٽڳه شريف مان حاصل ڪئي، جتي هن ديني ۽ دنياوي علمن جو پڪو بنياد وڌو. علم جي شوق کيس اعليٰ تعليم طرف راغب ڪيو، ۽ هن ڊبل ماسٽرس ڊگري (M.A.) حاصل ڪئي. هن برطانيه جي ريڊنگ يونيورسٽي مان ايڊوانسڊ ايجوڪيشنل اسٽڊيز ۾ پوسٽ گريجوئيٽ تعليم به حاصل ڪئي. سندس روحاني حڪمت ۽ جديد تعليم جي انوکي ميلاپ کيس عالم، ماهرِ تعليم ۽ روحاني سرپرست جي حيثيت ۾ معاشري جي خدمت جي لائق بڻايو.',
  
      family_title: 'شادي ۽ خانداني زندگي',
      family_desc1: '1962ع ۾، حضرت بابا سائين احمد علي قريشي قلندر (رح) جي شادي فقير سيد بلاول خان جي نياڻي سان ٿي. پنهنجي روحاني ۽ سماجي ذميوارين سان گڏوگڏ، هن هڪ بهترين خانداني زندگي گذاري جنهن جو بنياد اسلامي قدرن ۽ انسانيت جي خدمت تي هو.',
      family_sons_label: 'اللہ سائين کيس ٽن پٽن ۽ ٻن ڌيئرن سان نوازيو:',
      family_sons: ['بابا سائين ميجر اصغر علي قريشي', 'بابا سائين صفدر علي قريشي', 'بابا سائين اڪبر علي قريشي'],
      family_desc2: 'سندس خاندان ايمان، عقيدت، خدمت ۽ روحانيت جي انهن قدرن کي قائم رکيو جن جو مثال هن سڄي زندگي قائم ڪيو.',
  
      career_title: 'تعليمي، پيشوراڻيون ۽ انتظامي خدمتون',
      career_desc1: 'پنهنجي شاندار ڪيريئر دوران هن ڪيترن ئي تعليمي ۽ انتظامي عهدن تي ڪم ڪيو:',
      career_items: ['پرائمري ٽيچر', 'هيڊ ماسٽر', 'ڪاليج پروفيسر', 'نيشنل بڪ فائونڊيشن', 'سيڪريٽري، UGC', 'چيئرمين، انسپيڪشن ڪميشن', 'ميمبر، مستقل انسپيڪشن ڪميشن'],
      career_desc2: 'ان کان علاوه، هن شريعت ڊپارٽمينٽ ۾ پڻ خدمتون سرانجام ڏنيون، جتي هن پاڻ کي قرآن مجيد جي تعليمات کي سمجهائڻ ۽ تشريح ڪرڻ لاءِ وقف ڪيو.',
  
      literary_title: 'علمي ۽ ادبي خدمتون',
      literary_desc1: 'سندس قابل ذڪر ڪتابن ۾ شامل آهن:',
      literary_items: ['شاهه عبداللطيف – هڪ عظيم صوفي بزرگ', 'مولانا جلال الدين رومي', 'سنڌ جي تهذيب ۾ عربن جو ڪردار', 'شهادت قلندر', 'حضرت قلندر لال شهباز مروندي'],
      literary_desc2: 'هي ڪتاب اڄ به شاگردن، محققن، ۽ روحاني علم جي ڳولا ڪندڙن لاءِ قيمتي خزانو آهن.',
  
      spiritual_title: 'روحاني سفر ۽ خلافت',
      spiritual_desc1: 'سندس تعلق اويسي قلندري سلسلي سان هو، جيڪو حضرت غوث بهاءُ الدين ذڪريا (رح) سان ڳنڍيل هڪ معزز روحاني سلسلو آهي، ۽ جنهن جو شجرو حضرت امام علي (رض) جي اولاد تائين پهچي ٿو.',
      spiritual_desc2: '1952ع ۾ کيس روحاني جانشيني (خلافت) ڏني وئي ۽ هن باضابطه طور تي پنهنجي روحاني رهنمائي ۽ خدمت جي مشن جي شروعات ڪئي. ان وقت کان وٺي، هن پنهنجي زندگي اللہ جي ياد، نبي اڪرم ﷺ جي محبت ۽ مريدن جي روحاني تربيت لاءِ وقف ڪري ڇڏي.',
  
      durood_title: 'درود ۽ سلام جي واڌاري',
      durood_desc1: 'هن مشن کي وڌيڪ مضبوط ڪرڻ لاءِ 12 مارچ 1988ع تي "انجمن غلامانِ قلندر" جو بنياد وڌو ويو.',
      durood_desc2: 'هن تنظيم جو مقصد درود پاڪ جو فروغ ۽ تلاوت هو، ۽ صلوٰة ۽ سلام جي محفلن ۾ شرڪت ڪندڙن کي گڏ ڪرڻ ۽ کين حضرت لال شهباز قلندر (رح) جي رهنمائي ۾ روحاني رستي تي هلڻ جي هدايت ڪرڻ هو.',
  
      retirement_title: 'ريٽائرمينٽ',
      retirement_desc: '1993ع ۾ هو پنهنجي رسمي پيشوراڻين ذميوارين کان ريٽائر ٿي ويو. ان کان پوءِ به هن شريعت ڊپارٽمينٽ ۾ خدمتون جاري رکيون ۽ قرآن پاڪ جي تشريح ۾ مصروف رهيو.',
  
      illness_title: 'بيماري ۽ آخري ڏينهن',
      illness_desc: 'زندگيءَ جي آخري سالن ۾ کيس صحت جي سخت مسئلن کي منهن ڏيڻو پيو ۽ کيس NMI اسپتال (اسپائنل آئي سي يو) ۾ داخل ڪيو ويو. جسماني تڪليفن باوجود، هو روحاني طور تي ثابت قدم رهيو.',
  
      wisal_title: 'وصال مبارڪ',
      wisal_desc: 'هو 6 جولاءِ 2001ع (بمطابق 14 ربيع الثاني 1422 هجري) جي رات تقريباً 1:30 وڳي هن فاني دنيا مان لاڏاڻو ڪري ويو.',
  
      shrine_title: 'مزار مبارڪ',
      shrine_desc: 'سندس مزار مبارڪ لال باغ، سيوهڻ شريف جي پراڻي شهر ۾ قلندر جي مزار وٽ واقع آهي.',
  
      selected_durood_title: 'چونڊيل درود پاڪ',
      selected_durood_translation: '"اي اللہ، اسان جي آقا محمد، نبي اُمي ﷺ، ۽ سندس آل ۽ اصحابن تي درود ۽ سلام نازل فرماءِ ۽ کين پنهنجون برڪتون ۽ سلامتي عطا فرماءِ."',
  
      legacy_title: 'ورثو',
      legacy_desc: 'حضرت بابا سائين احمد علي قريشي قلندر (رح) ايمان، علم، روحانيت ۽ خدمت جو هڪ لازوال ورثو ڇڏيو آهي. پنهنجي تعليمات، ڪتابن، تعليمي خدمتن، درود و سلام جي واڌاري ۽ روحاني رهنمائي ذريعي هن بيشمار ماڻهن جي زندگين کي متاثر ڪيو. سندس اهو مشن اڄ به سندس خاندان، پوئلڳن ۽ تنظيمن ذريعي جاري آهي جيڪي اللہ ۽ ان جي پياري نبي محمد ﷺ جي ياد، امن، محبت ۽ عقيدت جو پيغام پکيڙڻ لاءِ ڪوشان آهن.'
    }
  };

  const current = content[language as keyof typeof content] || content.en;
  
  // Apply RTL direction for Urdu and Sindhi
  const isRTL = language === 'ur' || language === 'sd';

  return (
    <div className="min-h-screen bg-[#fdfaf4] pb-16 px-4 md:px-8 pt-8">
      <div className={`max-w-4xl mx-auto space-y-8 animate-fade-in-up ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
        
        {/* Back navigation button */}
        <div className="flex">
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-600/20 text-emerald-800 font-bold text-sm transition-all duration-300 shadow-sm"
          >
            <ChevronLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} /> {t('nav_home')}
          </Link>
        </div>

        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto">
          <p className="font-arabic text-xl md:text-2xl text-emerald-700/80 mb-4 select-none leading-none animate-pulse" dir="rtl">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0a3a2f] tracking-tight mb-2 uppercase">
            {current.title}
          </h1>
          <h2 className={`text-lg md:text-xl font-bold text-emerald-700 mb-6 ${isRTL ? 'font-urdu' : ''}`}>
            {current.subtitle}
          </h2>
        </section>

        <div className={`space-y-6 max-w-4xl mx-auto ${isRTL ? 'font-urdu' : ''}`}>
          
          {/* Section 1: Introduction */}
          <SectionCard icon={<Star />} title={current.intro_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium text-justify">
              {current.intro_desc}
            </p>
          </SectionCard>

          {/* Section 2: Personal Information */}
          <SectionCard icon={<User />} title={current.personal_title} isRTL={isRTL}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-medium">
              <InfoRow label={current.personal_name_label} value={current.personal_name_val} />
              <InfoRow label={current.personal_father_label} value={current.personal_father_val} />
              <InfoRow label={current.personal_mother_label} value={current.personal_mother_val} />
              <InfoRow label={current.personal_dob_label} value={current.personal_dob_val} />
              <InfoRow label={current.personal_pob_label} value={current.personal_pob_val} />
            </div>
          </SectionCard>

          {/* Section 3: Education */}
          <SectionCard icon={<GraduationCap />} title={current.edu_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium text-justify">
              {current.edu_desc}
            </p>
          </SectionCard>

          {/* Section 4: Marriage and Family */}
          <SectionCard icon={<Heart />} title={current.family_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium mb-4 text-justify">
              {current.family_desc1}
            </p>
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
              <p className="font-bold text-emerald-800 mb-2">{current.family_sons_label}</p>
              <ul className={`list-disc list-inside text-emerald-700 font-medium space-y-1 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                {current.family_sons.map((son, index) => (
                  <li key={index}>{son}</li>
                ))}
              </ul>
            </div>
            <p className="text-slate-700 leading-relaxed font-medium mt-4 text-justify">
              {current.family_desc2}
            </p>
          </SectionCard>

          {/* Section 5: Academic, Professional and Administrative Services */}
          <SectionCard icon={<Briefcase />} title={current.career_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium mb-4 text-justify">
              {current.career_desc1}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              {current.career_items.map((item, index) => (
                <ServiceItem key={index} text={item} />
              ))}
            </div>
            <p className="text-slate-700 leading-relaxed font-medium text-justify">
              {current.career_desc2}
            </p>
          </SectionCard>

          {/* Section 6: Literary and Scholarly Contributions */}
          <SectionCard icon={<BookOpen />} title={current.literary_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium mb-4 text-justify">
              {current.literary_desc1}
            </p>
            <ol className="list-decimal list-inside space-y-2 text-emerald-800 font-bold bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
              {current.literary_items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
            <p className="text-slate-700 leading-relaxed font-medium mt-4 text-justify">
              {current.literary_desc2}
            </p>
          </SectionCard>

          {/* Section 7: Spiritual Journey and Khilafat */}
          <SectionCard icon={<Sparkles />} title={current.spiritual_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium mb-4 text-justify">
              {current.spiritual_desc1}
            </p>
            <p className="text-slate-700 leading-relaxed font-medium bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-justify">
              {current.spiritual_desc2}
            </p>
          </SectionCard>

          {/* Section 8: Promotion of Durood-o-Salam */}
          <SectionCard icon={<HandHeart />} title={current.durood_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium mb-4 text-justify">
              {current.durood_desc1}
            </p>
            <div className={`bg-emerald-50 border-emerald-500 p-4 ${isRTL ? 'border-r-4 rounded-l-xl' : 'border-l-4 rounded-r-xl'}`}>
              <p className="text-emerald-800 font-medium">
                {current.durood_desc2}
              </p>
            </div>
          </SectionCard>

          {/* Grid for shorter sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 9: Retirement */}
            <SectionCard icon={<Award />} title={current.retirement_title} className="h-full" isRTL={isRTL}>
              <p className="text-slate-700 leading-relaxed font-medium text-justify">
                {current.retirement_desc}
              </p>
            </SectionCard>

            {/* Section 10: Illness and Final Days */}
            <SectionCard icon={<CloudMoon />} title={current.illness_title} className="h-full" isRTL={isRTL}>
              <p className="text-slate-700 leading-relaxed font-medium text-justify">
                {current.illness_desc}
              </p>
            </SectionCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Section 11: Wisal Mubarak */}
            <SectionCard icon={<Flower2 />} title={current.wisal_title} className="h-full" isRTL={isRTL}>
              <p className="text-slate-700 leading-relaxed font-medium text-justify">
                {current.wisal_desc}
              </p>
            </SectionCard>

            {/* Section 12: Shrine and Resting Place */}
            <SectionCard icon={<MapPin />} title={current.shrine_title} className="h-full" isRTL={isRTL}>
              <p className="text-slate-700 leading-relaxed font-medium text-justify">
                {current.shrine_desc}
              </p>
            </SectionCard>
          </div>

          {/* Section 13: Specially Selected Durood */}
          <section className="bg-gradient-to-br from-[#0a3a2f] to-emerald-900 rounded-3xl p-8 text-center shadow-xl relative overflow-hidden" dir="ltr">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Star className="w-32 h-32 text-white" />
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold text-emerald-100 mb-6 uppercase tracking-widest">{current.selected_durood_title}</h3>
              <p className="font-arabic text-3xl md:text-4xl text-white leading-[2.5] mb-6" dir="rtl">
                اللهم صل على سيدنا محمد النبي الأمي وعلى آله وأصحابه وبارك وسلم
              </p>
              <div className="w-16 h-1 bg-emerald-500/50 mx-auto rounded-full mb-6"></div>
              <p className={`text-emerald-50/90 font-medium leading-relaxed italic max-w-2xl mx-auto ${isRTL ? 'font-urdu text-lg' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
                {current.selected_durood_translation}
              </p>
            </div>
          </section>

          {/* Section 14: Legacy */}
          <SectionCard icon={<Crown />} title={current.legacy_title} isRTL={isRTL}>
            <p className="text-slate-700 leading-relaxed font-medium text-justify">
              {current.legacy_desc}
            </p>
          </SectionCard>

        </div>
      </div>
    </div>
  );
}

// Helper Components
function SectionCard({ icon, title, children, className = "", isRTL = false }: { icon: React.ReactNode; title: string; children: React.ReactNode; className?: string; isRTL?: boolean }) {
  return (
    <section className={`bg-white border border-slate-200 shadow-sm rounded-3xl p-6 md:p-8 hover:shadow-md transition-shadow duration-300 ${className}`}>
      <div className={`flex items-center gap-4 mb-4 pb-4 border-b border-slate-100 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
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
    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col">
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
