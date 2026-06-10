'use client';

import { useState, useEffect } from 'react';
import { useDuroodTracker } from '@/hooks/useDuroodTracker';
import { DatabaseAlertBanner } from '@/components/DatabaseAlertBanner';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Send, Plus, CheckCircle, AlertCircle, 
  Bookmark, Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

const ALL_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica",
  "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq",
  "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius",
  "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar (formerly Burma)", "Namibia",
  "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman", "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland",
  "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino",
  "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands",
  "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland",
  "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function LogPage() {
  const {
    submitting,
    error,
    dbErrorType,
    submitDurood
  } = useDuroodTracker();

  const { t } = useLanguage();

  // Form states
  const [name, setName] = useState('');
  const [count, setCount] = useState<number | ''>('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [tasbihCount, setTasbihCount] = useState(0);
  const [applyFeedback, setApplyFeedback] = useState<string | null>(null);

  // Load cached details
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      setName(localStorage.getItem('durood_tracker_name') || '');
      setSelectedCountry(localStorage.getItem('durood_tracker_country') || '');
      setSelectedCity(localStorage.getItem('durood_tracker_city') || '');
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(e.target.value);
    setSelectedCity('');
  };

  const handleQuickAdd = (amount: number) => {
    setCount(prev => (prev === '' ? amount : prev + amount));
    triggerLightHaptic();
  };

  const triggerLightHaptic = () => {
    try {
      if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(10);
      }
    } catch (e) {
      console.warn('Haptic vibration failed:', e);
    }
  };

  const handleTasbihIncrement = () => {
    setTasbihCount(prev => prev + 1);
    triggerLightHaptic();
  };

  const handleTasbihReset = () => {
    setTasbihCount(0);
    triggerLightHaptic();
  };

  const handleTasbihApply = () => {
    if (tasbihCount > 0) {
      const addedAmount = tasbihCount;
      setCount(prev => {
        const currentCount = prev === '' ? 0 : Number(prev);
        return Math.min(100000, currentCount + addedAmount);
      });
      setTasbihCount(0);
      triggerLightHaptic();
      
      setApplyFeedback(t('log_tasbih_added').replace('{amount}', addedAmount.toLocaleString()));
      setTimeout(() => {
        setApplyFeedback(null);
      }, 3000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !count || Number(count) <= 0 || !selectedCountry || !selectedCity) {
      return;
    }

    const res = await submitDurood(name, Number(count), selectedCountry, selectedCity);

    if (res && 'success' in res && res.success) {
      setSubmitSuccess(true);
      setCount(''); // Clear count input but retain profile
      
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#059669', '#fbbf24', '#0d9488', '#d97706']
      });

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 4000);
    }
  };

  if (!mounted) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-[#fdfaf4] text-[#092e20]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
          <p className="text-emerald-800/80 text-sm font-medium tracking-wide">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 px-4 md:px-8 max-w-6xl mx-auto pt-8 animate-fade-in-up">
      
      {/* Database Alert Banner */}
      <DatabaseAlertBanner dbErrorType={dbErrorType} errorMsg={error} />

      {/* Grid container for Form and Tasbih */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-8">
        
        {/* Left Column: Submission Form Card */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 md:p-8 flex flex-col">
          <h3 className="text-lg font-bold text-[#0a3a2f] mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-600" /> {t('log_title')}
          </h3>

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Grid Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Reciter's Name */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="name-input" className="text-xs font-bold text-emerald-850">{t('log_field_name')}</label>
                  <input
                    id="name-input"
                    type="text"
                    required
                    placeholder={t('log_placeholder_name')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={35}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-600/20 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-slate-800 placeholder-slate-400 outline-none transition-all duration-300 text-sm"
                  />
                </div>

                {/* Durood Count Input */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="count-input" className="text-xs font-bold text-emerald-850">{t('log_field_count')}</label>
                  <input
                    id="count-input"
                    type="number"
                    required
                    min={1}
                    max={100000}
                    placeholder={t('log_placeholder_count')}
                    value={count}
                    onChange={(e) => setCount(e.target.value === '' ? '' : Math.min(100000, Math.max(1, Number(e.target.value))))}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-600/20 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-slate-800 placeholder-slate-400 outline-none transition-all duration-300 text-sm font-mono"
                  />
                </div>

                {/* Country Selector */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="country-select" className="text-xs font-bold text-emerald-850">{t('log_field_country')}</label>
                  <select
                    id="country-select"
                    required
                    value={selectedCountry}
                    onChange={handleCountryChange}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-600/20 focus:border-emerald-600 text-slate-800 outline-none transition-all duration-300 text-sm"
                  >
                    <option value="" disabled className="text-slate-400">{t('log_placeholder_country')}</option>
                    {ALL_COUNTRIES.map(c => (
                      <option key={c} value={c} className="text-slate-800">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* City Input */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="city-input" className="text-xs font-bold text-emerald-850">{t('log_field_city')}</label>
                  <input
                    id="city-input"
                    type="text"
                    required
                    disabled={!selectedCountry}
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    maxLength={35}
                    placeholder={t('log_placeholder_city')}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-600/20 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-slate-800 placeholder-slate-400 outline-none transition-all duration-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Quick Preset Add Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <span className="text-xs font-bold text-emerald-800/80 mr-1.5">{t('log_presets')}</span>
                {[100, 500, 1000, 5000].map(amount => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => handleQuickAdd(amount)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:border-emerald-300 text-emerald-800 text-xs font-bold font-mono transition-all duration-200 cursor-pointer"
                  >
                    +{amount.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Alerts & Submission button */}
            <div className="pt-6">
              {submitSuccess && (
                <div className="mb-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm animate-fade-in-up">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <span>{t('log_success')}</span>
                </div>
              )}
              
              {error && (
                <div className="mb-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-fade-in-up">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold hover:shadow-lg hover:shadow-emerald-600/10 transition-all duration-300 cursor-pointer text-sm"
              >
                {submitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> {t('log_btn_submit')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Interactive Digital Tasbih Card */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 md:p-8 text-center relative overflow-hidden box-glow-emerald flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-[#0a3a2f] mb-3 flex items-center justify-center gap-2 select-none">
              <Sparkles className="w-4.5 h-4.5 text-emerald-650 animate-pulse" />
              {t('log_tasbih_title')}
            </h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto leading-relaxed select-none">
              {t('log_tasbih_desc')}
            </p>
          </div>

          {/* Circular Clicker Button */}
          <div className="flex-1 flex flex-col items-center justify-center gap-6 my-auto">
            <button
              type="button"
              onClick={handleTasbihIncrement}
              className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 active:scale-95 text-white font-mono text-2xl md:text-3.5xl font-extrabold flex items-center justify-center shadow-lg shadow-emerald-750/25 border-4 border-[#dfc585] cursor-pointer transition-all select-none duration-150"
            >
              {tasbihCount}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTasbihReset}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                {t('log_tasbih_reset')}
              </button>
              <button
                type="button"
                onClick={handleTasbihApply}
                disabled={tasbihCount === 0}
                className="px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-250 disabled:bg-slate-50 disabled:text-slate-400 text-emerald-800 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> {t('log_tasbih_apply')}
              </button>
            </div>

            {applyFeedback && (
              <div className="mt-2.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-fade-in-up select-none">
                {applyFeedback}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Intention and Importance Guidance Card */}
      <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
        <div className="flex gap-4">
          <div className="w-8 h-8 rounded-xl bg-emerald-600/10 flex items-center justify-center text-emerald-750 shrink-0">
            <Bookmark className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#0a3a2f] mb-1">{t('log_niyyah_title')}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('log_niyyah_desc')}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
