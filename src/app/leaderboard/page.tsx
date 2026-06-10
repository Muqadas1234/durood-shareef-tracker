'use client';

import { useEffect, useState } from 'react';
import { useDuroodTracker } from '@/hooks/useDuroodTracker';
import { DatabaseAlertBanner } from '@/components/DatabaseAlertBanner';
import { useLanguage } from '@/context/LanguageContext';
import { 
  Award, Globe, MapPin
} from 'lucide-react';

export default function LeaderboardPage() {
  const {
    leaderboard,
    countryData,
    cityData,
    loading,
    dbErrorType,
    error
  } = useDuroodTracker();

  const { t } = useLanguage();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-[#fdfaf4] text-[#092e20]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
          <p className="text-emerald-800/80 text-sm font-medium tracking-wide">Loading rankings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 px-4 md:px-8 max-w-7xl mx-auto pt-8 animate-fade-in-up">
      
      {/* Dev Alerts */}
      <div className="flex flex-col gap-4 mb-8">
        <DatabaseAlertBanner dbErrorType={dbErrorType} errorMsg={error} />
      </div>

      {/* Page Title */}
      <div className="text-center max-w-xl mx-auto mb-12">
        <h2 className="text-3xl font-extrabold text-[#0a3a2f] flex items-center justify-center gap-2 mb-2">
          <Award className="w-7 h-7 text-emerald-600" /> {t('lead_title')}
        </h2>
        <p className="text-xs text-emerald-800/80">{t('lead_subtitle')}</p>
      </div>

      {/* Grid Layout for Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* 1. Top Reciter Rankings (6 Cols) */}
        <section className="lg:col-span-6 flex flex-col gap-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-md font-bold text-[#0a3a2f] border-b border-emerald-600/10 pb-4 mb-4 flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-emerald-600 animate-pulse" /> {t('lead_grid_ind')}
            </h3>

            <div className="space-y-3">
              {loading ? (
                <div className="py-12 text-center text-slate-400 text-xs animate-pulse">{t('lead_loading')}</div>
              ) : leaderboard.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs font-semibold">{t('lead_no_records')}</div>
              ) : (
                leaderboard.map((leader, index) => {
                  const isTopThree = index < 3;
                  const rankEmojis = ['🥇', '🥈', '🥉'];
                  
                  return (
                    <div 
                      key={`${leader.name}-${leader.city}`}
                      className={`p-3.5 rounded-xl flex items-center justify-between gap-3 transition-all ${
                        index === 0 
                          ? 'bg-amber-50 border border-amber-250 text-glow-gold' 
                          : index === 1 
                          ? 'bg-slate-50 border border-slate-200' 
                          : index === 2 
                          ? 'bg-orange-50 border border-orange-200'
                          : 'bg-white/40 border border-emerald-500/5'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-6 h-6 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                          {isTopThree ? (
                            <span className="text-lg">{rankEmojis[index]}</span>
                          ) : (
                            <span className="text-slate-400 font-bold">{index + 1}</span>
                          )}
                        </div>

                        <div className="min-w-0 flex flex-col gap-0.5">
                          <span className={`text-xs font-bold truncate ${index === 0 ? 'text-amber-900' : 'text-slate-800'}`}>
                            {leader.name}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate inline-flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5 text-slate-400" /> {leader.city}, {leader.country}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-xs font-bold font-mono ${index === 0 ? 'text-amber-850' : 'text-emerald-700'}`}>
                          {Number(leader.total_count).toLocaleString()}
                        </span>
                        <p className="text-[9px] text-slate-400 font-bold">{t('lead_recitations')}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* 2. Top Countries (3 Cols) */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-md font-bold text-[#0a3a2f] border-b border-emerald-600/10 pb-4 mb-4 flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-emerald-600" /> {t('lead_grid_country')}
            </h3>

            <div className="space-y-3">
              {loading ? (
                <div className="py-12 text-center text-slate-400 text-xs animate-pulse">{t('lead_loading')}</div>
              ) : countryData.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs font-semibold">{t('lead_no_records')}</div>
              ) : (
                countryData.map((data) => (
                  <div 
                    key={data.country} 
                    className="p-3 rounded-xl bg-white/60 border border-emerald-100 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-800 truncate">{data.country}</span>
                      <span className="text-[9px] text-slate-400 font-bold">{t('lead_logs')} {data.submissions.toLocaleString()}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emerald-700 font-mono">{Number(data.total_count).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 3. Top Cities (3 Cols) */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-md font-bold text-[#0a3a2f] border-b border-emerald-600/10 pb-4 mb-4 flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5 text-emerald-600" /> {t('lead_grid_city')}
            </h3>

            <div className="space-y-3">
              {loading ? (
                <div className="py-12 text-center text-slate-400 text-xs animate-pulse">{t('lead_loading')}</div>
              ) : cityData.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs font-semibold">{t('lead_no_records')}</div>
              ) : (
                cityData.map((data) => (
                  <div 
                    key={`${data.city}-${data.country}`} 
                    className="p-3 rounded-xl bg-white/60 border border-emerald-100 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-800 truncate">{data.city}</span>
                      <span className="text-[9px] text-slate-400 truncate">{data.country}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emerald-700 font-mono">{Number(data.total_count).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
