'use client';

import { useState, useEffect } from 'react';
import { useDuroodTracker, DailyLocationStat } from '@/hooks/useDuroodTracker';
import { DatabaseAlertBanner } from '@/components/DatabaseAlertBanner';
import { useLanguage } from '@/context/LanguageContext';
import { 
  TrendingUp, Clock, RefreshCw, 
  MapPin, Users, Globe, Calendar, Award
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, CartesianGrid 
} from 'recharts';

// Time ago formatter helper
function formatTimeAgo(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Log Date & Time formatter helper for location breakdown list
function formatLogDateTime(dateStr: string, language: string) {
  const date = new Date(dateStr);
  const locale = language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US';
  
  const formattedDate = date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric'
  });
  
  const formattedTime = date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return `${formattedDate} • ${formattedTime}`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

// Custom Chart Tooltip
const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-4 py-3 rounded-lg border border-emerald-500/10 text-sm">
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="text-emerald-700 mt-0.5">
          Recitations: <span className="font-bold text-glow-emerald">{payload[0].value.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

interface GroupedPeriod {
  key: string;
  label: string;
  totalRecitations: number;
  locations: Array<{
    city: string;
    country: string;
    totalCount: number;
    submissions: number;
    reciters: string;
    details: Array<{
      name: string;
      count: number;
      created_at: string;
    }>;
  }>;
}

function getWeekString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getGroupedBreakdown(
  data: DailyLocationStat[],
  viewType: 'daily' | 'weekly' | 'monthly',
  language: string
): GroupedPeriod[] {
  const groups: { [key: string]: { label: string; locations: { [loc: string]: any } } } = {};
  
  const locale = language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US';

  data.forEach((item) => {
    let periodKey = '';
    let periodLabel = '';

    const [year, month, day] = item.date.split('-').map(Number);
    const d = new Date(year, month - 1, day);

    if (viewType === 'daily') {
      periodKey = item.date;
      periodLabel = d.toLocaleDateString(locale, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } else if (viewType === 'weekly') {
      const dayOfWeek = d.getDay();
      const sunday = new Date(d);
      sunday.setDate(d.getDate() - dayOfWeek);
      
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);

      periodKey = sunday.toISOString().split('T')[0];

      const startLabel = sunday.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      const endLabel = saturday.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
      
      periodLabel = language === 'ur' || language === 'sd'
        ? `${startLabel} تا ${endLabel}`
        : `${startLabel} - ${endLabel}`;
    } else {
      periodKey = item.date.substring(0, 7); // "YYYY-MM"
      periodLabel = d.toLocaleDateString(locale, { 
        year: 'numeric', 
        month: 'long' 
      });
    }

    if (!groups[periodKey]) {
      groups[periodKey] = {
        label: periodLabel,
        locations: {}
      };
    }

    const locKey = `${item.city.trim().toLowerCase()},${item.country.trim().toLowerCase()}`;
    if (!groups[periodKey].locations[locKey]) {
      groups[periodKey].locations[locKey] = {
        city: item.city,
        country: item.country,
        totalCount: 0,
        submissions: 0,
        recitersList: [],
        detailsList: []
      };
    }

    groups[periodKey].locations[locKey].totalCount += item.total_count;
    groups[periodKey].locations[locKey].submissions += item.submissions;

    const existingReciters = groups[periodKey].locations[locKey].recitersList;
    const newReciters = item.reciters ? item.reciters.split(',').map((s) => s.trim()).filter(Boolean) : [];
    groups[periodKey].locations[locKey].recitersList = Array.from(new Set([...existingReciters, ...newReciters]));

    if (item.details) {
      groups[periodKey].locations[locKey].detailsList.push(...item.details);
    }
  });

  return Object.keys(groups)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const sortedLocations = Object.values(groups[key].locations)
        .sort((a: any, b: any) => b.totalCount - a.totalCount)
        .map((loc: any) => ({
          city: loc.city,
          country: loc.country,
          totalCount: loc.totalCount,
          submissions: loc.submissions,
          reciters: loc.recitersList.join(', '),
          details: loc.detailsList.sort((x: any, y: any) => new Date(y.created_at).getTime() - new Date(x.created_at).getTime())
        }));

      const totalRecitations = sortedLocations.reduce((sum, loc) => sum + loc.totalCount, 0);

      return {
        key,
        label: groups[key].label,
        totalRecitations,
        locations: sortedLocations
      };
    });
}

export default function DashboardPage() {
  const {
    totalCount,
    totalSubmissions,
    recentEntries,
    countryData,
    cityData,
    trendData,
    dailyLocationData,
    leaderboard,
    loading,
    dbErrorType,
    error,
    refreshData
  } = useDuroodTracker();

  const { t, language } = useLanguage();

  const [chartTab, setChartTab] = useState<'countries' | 'cities' | 'trend'>('countries');
  const [breakdownTab, setBreakdownTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [standingsTab, setStandingsTab] = useState<'countries' | 'cities' | 'reciters'>('countries');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterWeek, setFilterWeek] = useState<string>('');
  const [filterMonth, setFilterMonth] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [expandedLocations, setExpandedLocations] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  const toggleLocationExpand = (locKey: string) => {
    setExpandedLocations((prev) => ({
      ...prev,
      [locKey]: !prev[locKey]
    }));
  };

  const handleBreakdownTabChange = (tab: 'daily' | 'weekly' | 'monthly') => {
    setBreakdownTab(tab);
    setFilterDate('');
    setFilterWeek('');
    setFilterMonth('');
    setSelectedCountry('');
    setSelectedCity('');
  };

  const uniqueCountries = Array.from(
    new Set(dailyLocationData.map((item) => item.country?.trim()))
  ).filter(Boolean).sort();

  const uniqueCities = Array.from(
    new Set(
      dailyLocationData
        .filter((item) => !selectedCountry || item.country?.trim().toLowerCase() === selectedCountry.toLowerCase())
        .map((item) => item.city?.trim())
    )
  ).filter(Boolean).sort();

  const filteredData = dailyLocationData.filter((item) => {
    let matchesTime = true;
    if (breakdownTab === 'daily') {
      matchesTime = filterDate ? item.date === filterDate : true;
    } else if (breakdownTab === 'weekly') {
      matchesTime = filterWeek ? getWeekString(item.date) === filterWeek : true;
    } else {
      matchesTime = filterMonth ? item.date.substring(0, 7) === filterMonth : true;
    }

    const matchesCountry = selectedCountry ? item.country?.trim().toLowerCase() === selectedCountry.toLowerCase() : true;
    const matchesCity = selectedCity ? item.city?.trim().toLowerCase() === selectedCity.toLowerCase() : true;

    return matchesTime && matchesCountry && matchesCity;
  });

  const getRankBadgeClass = (index: number) => {
    if (index === 0) return 'bg-[#dfc585]/15 text-[#8f6a1d] border-[#dfc585]/60 font-extrabold shadow-sm';
    if (index === 1) return 'bg-slate-100 text-slate-600 border-slate-250 font-bold';
    if (index === 2) return 'bg-orange-50 text-orange-700 border-orange-200 font-bold';
    return 'bg-emerald-50/40 text-emerald-800/80 border-emerald-100/30';
  };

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
          <p className="text-emerald-800/80 text-sm font-medium tracking-wide">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-6 md:px-12 pb-16 pt-8 animate-fade-in-up flex flex-col justify-between">
      
      {/* Dev alerts container */}
      <div className="flex flex-col gap-4 mb-6">
        <DatabaseAlertBanner dbErrorType={dbErrorType} errorMsg={error} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Global Overview (lg:col-span-5) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden box-glow-emerald flex flex-col justify-between h-[494px] hover:shadow-md transition-shadow duration-300">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-indigo-500/5 to-transparent shimmer-bg pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-emerald-600/5 pb-3">
              <h3 className="text-xs font-bold text-emerald-755 tracking-widest uppercase select-none">
                {t('dash_global_counter')}
              </h3>
              <button 
                onClick={refreshData}
                disabled={loading}
                className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-705 hover:text-emerald-950 transition-all duration-200 cursor-pointer shadow-3xs"
                title="Refresh statistics"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-650' : ''}`} />
              </button>
            </div>
            
            <div className="my-auto py-4 text-center">
              {loading ? (
                <div className="flex justify-center items-center">
                  <span className="text-4xl md:text-5xl font-extrabold text-slate-350 animate-pulse font-mono">0,000,000</span>
                </div>
              ) : (
                <h2 className="text-4xl md:text-5xl font-black text-[#0a3a2f] tracking-tight text-glow-emerald font-mono leading-none">
                  {totalCount.toLocaleString()}
                </h2>
              )}
              <p className="text-slate-450 font-bold text-xs mt-3 flex items-center justify-center gap-1.5 select-none">
                <Users className="w-4 h-4 text-emerald-650" />
                <span>
                  {t('dash_counter_sub')}: <strong className="text-[#0a3a2f] font-mono text-sm">{totalSubmissions.toLocaleString()}</strong>
                </span>
              </p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-3.5 border-t border-emerald-600/5 pt-5 select-none">
              <div className="bg-emerald-50/30 border border-emerald-600/5 p-3 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {language === 'en' ? 'Active Countries' : language === 'ur' ? 'فعال ممالک' : 'فعال ملڪ'}
                </span>
                <span className="text-lg font-mono font-black text-emerald-800 mt-1">
                  {countryData.length.toLocaleString()}
                </span>
              </div>
              <div className="bg-emerald-50/30 border border-emerald-600/5 p-3 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {language === 'en' ? 'Active Cities' : language === 'ur' ? 'فعال شہر' : 'فعال شهر'}
                </span>
                <span className="text-lg font-mono font-black text-emerald-800 mt-1">
                  {cityData.length.toLocaleString()}
                </span>
              </div>
              <div className="bg-emerald-50/30 border border-emerald-600/5 p-3 rounded-xl flex flex-col justify-between col-span-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {language === 'en' ? 'Top Country' : language === 'ur' ? 'نمایاں ملک' : 'نمايان ملڪ'}
                </span>
                <span className="text-xs md:text-sm font-medium text-emerald-800 truncate mt-1">
                  {countryData[0]?.country || '-'}
                </span>
              </div>
              <div className="bg-emerald-50/30 border border-emerald-600/5 p-3 rounded-xl flex flex-col justify-between col-span-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {language === 'en' ? 'Top City' : language === 'ur' ? 'نمایاں شہر' : 'نمايان شهر'}
                </span>
                <span className="text-xs md:text-sm font-medium text-emerald-800 truncate mt-1">
                  {cityData[0]?.city ? `${cityData[0].city}, ${cityData[0].country}` : '-'}
                </span>
              </div>
            </div>
          </div>

        </section>

        {/* Right Column: Standings (lg:col-span-7) */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="glass-card rounded-2xl p-5 flex flex-col h-[494px] hover:shadow-md transition-shadow duration-300">
            <div className="flex flex-col gap-3 mb-3 border-b border-emerald-600/5 pb-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#0a3a2f] flex items-center gap-1.5 select-none">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-750">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  {t('lead_title')}
                </h3>

                {/* Standings Tabs */}
                <div className="flex rounded-lg bg-slate-100 p-0.5 border border-emerald-500/5 select-none text-[10px] font-bold">
                  <button
                    onClick={() => setStandingsTab('countries')}
                    className={`px-2.5 py-1 rounded-md transition-all duration-205 cursor-pointer ${
                      standingsTab === 'countries'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_countries')}
                  </button>
                  <button
                    onClick={() => setStandingsTab('cities')}
                    className={`px-2.5 py-1 rounded-md transition-all duration-205 cursor-pointer ${
                      standingsTab === 'cities'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_cities')}
                  </button>
                  <button
                    onClick={() => setStandingsTab('reciters')}
                    className={`px-2.5 py-1 rounded-md transition-all duration-205 cursor-pointer ${
                      standingsTab === 'reciters'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {language === 'en' ? 'Reciters' : language === 'ur' ? 'تلاوت کنندگان' : 'پڙهندڙ'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-thin">
              {standingsTab === 'countries' ? (
                /* Countries List */
                countryData.length === 0 ? (
                  <div className="py-24 text-center text-slate-400 text-[10px] font-semibold">
                    {t('lead_no_records')}
                  </div>
                ) : (
                  countryData.map((data, index) => (
                    <div 
                      key={data.country} 
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/60 hover:bg-emerald-50/20 border border-emerald-600/5 hover:border-emerald-600/15 hover:translate-x-0.5 hover:shadow-sm transition-all duration-300 text-[11px] group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[10px] shrink-0 select-none transition-all duration-300 ${getRankBadgeClass(index)}`}>
                          {index + 1}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-slate-800 truncate group-hover:text-emerald-900 transition-colors">{data.country}</span>
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50/70 border border-emerald-600/5 text-emerald-850 text-[8px] font-bold select-none w-max">
                            {data.submissions} {data.submissions === 1 ? (language === 'en' ? 'log' : 'لاگ') : (language === 'en' ? 'logs' : 'لاگز')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex flex-col items-end">
                        <span className="font-mono font-black text-emerald-700 text-[11px] tracking-tight transition-transform duration-300 group-hover:scale-102">
                          {Number(data.total_count).toLocaleString()}
                        </span>
                        <span className="text-[8px] text-slate-400 font-semibold select-none">
                          {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                        </span>
                      </div>
                    </div>
                  ))
                )
              ) : standingsTab === 'cities' ? (
                /* Cities List */
                cityData.length === 0 ? (
                  <div className="py-24 text-center text-slate-400 text-[10px] font-semibold">
                    {t('lead_no_records')}
                  </div>
                ) : (
                  cityData.map((data, index) => (
                    <div 
                      key={`${data.city}-${data.country}`} 
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/60 hover:bg-emerald-50/20 border border-emerald-600/5 hover:border-emerald-600/15 hover:translate-x-0.5 hover:shadow-sm transition-all duration-300 text-[11px] group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[10px] shrink-0 select-none transition-all duration-300 ${getRankBadgeClass(index)}`}>
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex flex-col">
                          <span className="font-bold text-slate-800 truncate group-hover:text-emerald-900 transition-colors">{data.city}</span>
                          <span className="text-[8px] text-slate-400 truncate font-semibold">{data.country}</span>
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50/70 border border-emerald-600/5 text-emerald-850 text-[8px] font-bold select-none w-max">
                            {data.submissions} {data.submissions === 1 ? (language === 'en' ? 'log' : 'لاگ') : (language === 'en' ? 'logs' : 'لاگز')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex flex-col items-end">
                        <span className="font-mono font-black text-emerald-700 text-[11px] tracking-tight transition-transform duration-300 group-hover:scale-102">
                          {Number(data.total_count).toLocaleString()}
                        </span>
                        <span className="text-[8px] text-slate-400 font-semibold select-none">
                          {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                        </span>
                      </div>
                    </div>
                  ))
                )
              ) : (
                /* Individuals List */
                leaderboard.length === 0 ? (
                  <div className="py-24 text-center text-slate-400 text-[10px] font-semibold">
                    {t('lead_no_records')}
                  </div>
                ) : (
                  leaderboard.map((data, index) => (
                    <div 
                      key={`${data.name}-${data.city}-${data.country}`} 
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/60 hover:bg-emerald-50/20 border border-emerald-600/5 hover:border-emerald-600/15 hover:translate-x-0.5 hover:shadow-sm transition-all duration-300 text-[11px] group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[10px] shrink-0 select-none transition-all duration-300 ${getRankBadgeClass(index)}`}>
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex flex-col">
                          <span className="font-bold text-slate-800 truncate group-hover:text-emerald-900 transition-colors">{data.name}</span>
                          <span className="text-[8px] text-slate-400 truncate font-semibold">{data.city}, {data.country}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex flex-col items-end">
                        <span className="font-mono font-black text-emerald-700 text-[11px] tracking-tight transition-transform duration-300 group-hover:scale-102">
                          {Number(data.total_count).toLocaleString()}
                        </span>
                        <span className="text-[8px] text-slate-400 font-semibold select-none">
                          {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                        </span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>
        </section>

      </div>

      {/* Date-wise Location Breakdown Card */}
      <section className="mt-8">
        <div className="glass-card rounded-2xl p-6 hover:shadow-md transition-shadow duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-600/10 pb-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-750 shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0a3a2f]">
                  {t('dash_breakdown_title')}
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  {t('dash_breakdown_desc')}
                </p>
              </div>
            </div>

            {/* Filter and Tab Controls */}
            <div className="flex flex-wrap items-center gap-4 self-start sm:self-center">
              {/* Daily/Weekly/Monthly Toggle Buttons */}
              <div className="flex rounded-xl bg-slate-100 p-0.5 border border-emerald-500/5 select-none text-[11px] font-bold">
                <button
                  onClick={() => handleBreakdownTabChange('daily')}
                  className={`px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                    breakdownTab === 'daily'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t('dash_breakdown_daily')}
                </button>
                <button
                  onClick={() => handleBreakdownTabChange('weekly')}
                  className={`px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                    breakdownTab === 'weekly'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t('dash_breakdown_weekly')}
                </button>
                <button
                  onClick={() => handleBreakdownTabChange('monthly')}
                  className={`px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                    breakdownTab === 'monthly'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t('dash_breakdown_monthly')}
                </button>
              </div>

              {/* Date/Week/Month Filter Picker */}
              <div className="flex items-center gap-2 text-[11px] flex-wrap">
                <span className="text-slate-500 font-bold">
                  {breakdownTab === 'daily'
                    ? t('dash_filter_date')
                    : breakdownTab === 'weekly'
                    ? t('dash_filter_week')
                    : t('dash_filter_month')}
                  :
                </span>
                {breakdownTab === 'daily' ? (
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px]"
                  />
                ) : breakdownTab === 'weekly' ? (
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFilterDate(val);
                      setFilterWeek(val ? getWeekString(val) : '');
                    }}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px]"
                  />
                ) : (
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFilterDate(val);
                      setFilterMonth(val ? val.substring(0, 7) : '');
                    }}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px]"
                  />
                )}
                {(filterDate || filterWeek || filterMonth) && (
                  <button
                    onClick={() => {
                      setFilterDate('');
                      setFilterWeek('');
                      setFilterMonth('');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 hover:text-red-900 transition-colors font-bold cursor-pointer"
                  >
                    {t('dash_clear_filter')}
                  </button>
                )}
              </div>

              {/* Country & City Dropdowns */}
              <div className="flex items-center gap-2 text-[11px] flex-wrap border-l border-slate-200 pl-3">
                {/* Select Country */}
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 font-bold">Country:</span>
                  <select
                    value={selectedCountry}
                    onChange={(e) => {
                      setSelectedCountry(e.target.value);
                      setSelectedCity('');
                    }}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px] font-semibold"
                  >
                    <option value="">All Countries</option>
                    {uniqueCountries.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select City */}
                <div className="flex items-center gap-1">
                  <span className="text-slate-500 font-bold">City:</span>
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px] font-semibold"
                  >
                    <option value="">All Cities</option>
                    {uniqueCities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {(selectedCountry || selectedCity) && (
                  <button
                    onClick={() => {
                      setSelectedCountry('');
                      setSelectedCity('');
                    }}
                    className="px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-colors font-bold cursor-pointer"
                  >
                    Clear Geo
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Breakdown Content */}
          {loading ? (
            <div className="py-12 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent mx-auto mb-2"></div>
              <p className="text-slate-400 text-xs font-semibold">{t('lead_loading')}</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-semibold">
              {t('lead_no_records')}
            </div>
          ) : (
            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
              {getGroupedBreakdown(filteredData, breakdownTab, language).map((period) => (
                <div key={period.key} className="border border-emerald-600/5 rounded-2xl overflow-hidden bg-white/30 backdrop-blur-sm">
                  {/* Period Header */}
                  <div className="bg-emerald-50/75 border-b border-emerald-600/10 px-4 py-3 flex items-center justify-between flex-wrap gap-2 text-[#092e20]">
                    <span className="font-extrabold text-xs md:text-sm tracking-wide text-[#092e20]">
                      {period.label}
                    </span>
                    <div className="flex items-center gap-2 select-none">
                      <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                        {period.totalRecitations.toLocaleString()} {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                      </span>
                      <span className="text-[10px] bg-emerald-100/80 border border-emerald-200 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                        {period.locations.length} {period.locations.length === 1 ? (language === 'en' ? 'Location' : 'مقام') : (language === 'en' ? 'Locations' : 'مقامات')}
                      </span>
                    </div>
                  </div>

                  {/* Locations List */}
                  <div className="divide-y divide-emerald-600/5 p-1 bg-white/10">
                    {period.locations.map((loc) => (
                      <div 
                        key={`${loc.city}-${loc.country}`} 
                        className="p-4 hover:bg-emerald-50/10 active:bg-emerald-50/20 transition-all rounded-xl hover:shadow-xs mb-1 bg-white/10"
                      >
                        {/* Location Header Row */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-emerald-650/10 text-emerald-700 shrink-0">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="font-medium text-slate-600 text-xs md:text-sm tracking-tight truncate leading-normal">
                                {loc.city}, {loc.country}
                              </span>
                              <span className="text-[9px] md:text-[10px] text-slate-400 font-bold select-none uppercase tracking-wider mt-0.5">
                                {loc.submissions} {loc.submissions === 1 ? (language === 'en' ? 'log' : 'لاگ') : (language === 'en' ? 'logs' : 'لاگز')}
                              </span>
                            </div>
                          </div>

                          <div className="text-end shrink-0 bg-emerald-50/80 border border-emerald-100 px-3 py-1 rounded-xl shadow-2xs">
                            <span className="font-mono font-black text-emerald-750 text-sm md:text-base tracking-tight text-glow-emerald">
                              {loc.totalCount.toLocaleString()}
                            </span>
                            <span className="text-[9px] text-slate-450 font-bold block uppercase tracking-wider">
                              {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                            </span>
                          </div>
                        </div>

                        {/* Recitations Log Timeline */}
                        {loc.details && loc.details.length > 0 && (() => {
                          const locKey = `${period.key}-${loc.city.trim()}-${loc.country.trim()}`;
                          const isExpanded = !!expandedLocations[locKey];
                          const visibleDetails = isExpanded ? loc.details : loc.details.slice(0, 5);

                          return (
                            <div className="pl-6 border-l-2 border-emerald-600/10 ml-4 mt-2.5 space-y-2">
                              {visibleDetails.map((detail, idx) => (
                                <div 
                                  key={idx} 
                                  className="relative flex items-center justify-between gap-3 text-[11px] md:text-xs py-2 px-3 rounded-lg bg-white/45 hover:bg-white/75 border border-emerald-650/5 hover:border-emerald-600/10 transition-all group/item shadow-3xs"
                                >
                                  {/* Timeline Node Dot */}
                                  <div className="absolute -left-[27px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-emerald-500 border border-white group-hover/item:scale-125 transition-transform" />

                                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <span className="font-extrabold text-[#092e20] truncate">
                                      {detail.name}
                                    </span>
                                    <span className="text-[9px] md:text-[10px] text-slate-400 font-bold select-none">
                                      {language === 'en' ? 'recited' : language === 'ur' ? 'نے تلاوت کی' : 'پڙهيو'}
                                    </span>
                                    <span className="font-mono font-black text-emerald-700 bg-emerald-50/50 border border-emerald-600/5 px-2 py-0.5 rounded-md text-[10px] md:text-[11px] tracking-tight">
                                      +{detail.count.toLocaleString()}
                                    </span>
                                  </div>

                                  <div className="text-[9px] md:text-[10px] text-slate-450 font-bold font-mono shrink-0 select-none">
                                    {formatLogDateTime(detail.created_at, language)}
                                  </div>
                                </div>
                              ))}
                              {loc.details.length > 5 && (
                                <button
                                  type="button"
                                  onClick={() => toggleLocationExpand(locKey)}
                                  className="text-[10px] text-emerald-700 hover:text-emerald-900 font-bold pl-2 flex items-center gap-1 hover:underline cursor-pointer"
                                >
                                  {isExpanded ? 'Show Less' : `+ Show ${loc.details.length - 5} More logs`}
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Statistical Analytics Charts Section (Enlarged and placed at the end) */}
      <section className="mt-8 animate-fade-in-up">
        <div className="glass-card rounded-2xl p-6 hover:shadow-md transition-shadow duration-300 h-[500px] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-600/10 pb-4 mb-4 select-none">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-750">
                <TrendingUp className="w-5 h-5 text-emerald-650" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0a3a2f]">
                  {t('dash_title')}
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                  {language === 'en' 
                    ? 'Visual chart representations of recitations across regions and time' 
                    : language === 'ur'
                    ? 'علاقوں اور وقت کے لحاظ سے تلاوتوں کی تصویری چارٹ'
                    : 'علائقن ۽ وقت جي لحاظ کان تلاوت جي چارٽ نمائندگي'}
                </p>
              </div>
            </div>

            {/* Chart Select Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-0.5 border border-emerald-500/5 text-[11px] font-bold">
              <button
                onClick={() => setChartTab('countries')}
                className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                  chartTab === 'countries'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dash_tab_countries')}
              </button>
              <button
                onClick={() => setChartTab('cities')}
                className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                  chartTab === 'cities'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dash_tab_cities')}
              </button>
              <button
                onClick={() => setChartTab('trend')}
                className={`px-3.5 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                  chartTab === 'trend'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('dash_tab_trend')}
              </button>
            </div>
          </div>

          {/* Charts render - Large & Spacious */}
          <div className="w-full flex-1 pt-4 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              {chartTab === 'countries' ? (
                <BarChart data={countryData.slice(0, 8)}>
                  <defs>
                    <linearGradient id="barEmeraldLarge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" stopOpacity={0.8}/>
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.15}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" vertical={false} />
                  <XAxis 
                    dataKey="country" 
                    stroke="#475569" 
                    fontSize={11}
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={10}
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    dx={-4}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(5, 150, 105, 0.02)' }} />
                  <Bar dataKey="total_count" fill="url(#barEmeraldLarge)" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              ) : chartTab === 'cities' ? (
                <BarChart data={cityData.slice(0, 8)} layout="vertical">
                  <defs>
                    <linearGradient id="barTealLarge" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#0d9488" stopOpacity={0.15}/>
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" horizontal={false} />
                  <XAxis 
                    type="number"
                    stroke="#475569" 
                    fontSize={10}
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    dy={4}
                  />
                  <YAxis 
                    type="category"
                    dataKey="city" 
                    stroke="#475569" 
                    fontSize={11}
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false}
                    width={90}
                    dx={-4}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(5, 150, 105, 0.02)' }} />
                  <Bar dataKey="total_count" fill="url(#barTealLarge)" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
              ) : (
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="areaGlowLarge" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#059669" stopOpacity={0.3}/>
                      <stop offset="100%" stopColor="#059669" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#475569" 
                    fontSize={11}
                    fontWeight="bold"
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={10}
                    fontWeight="bold"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    dx={-4}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#059669" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#areaGlowLarge)" 
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </section>

    </div>
  );
}
