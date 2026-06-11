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
  const [mounted, setMounted] = useState(false);

  const handleBreakdownTabChange = (tab: 'daily' | 'weekly' | 'monthly') => {
    setBreakdownTab(tab);
    setFilterDate('');
    setFilterWeek('');
    setFilterMonth('');
  };

  const filteredData = dailyLocationData.filter((item) => {
    if (breakdownTab === 'daily') {
      return filterDate ? item.date === filterDate : true;
    } else if (breakdownTab === 'weekly') {
      return filterWeek ? getWeekString(item.date) === filterWeek : true;
    } else {
      return filterMonth ? item.date.substring(0, 7) === filterMonth : true;
    }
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
    <div className="pb-16 px-4 md:px-8 max-w-7xl mx-auto flex flex-col justify-between pt-8 animate-fade-in-up">
      
      {/* Dev alerts container */}
      <div className="flex flex-col gap-4 mb-6">
        <DatabaseAlertBanner dbErrorType={dbErrorType} errorMsg={error} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Counter & Charts (lg:col-span-4) */}
        <section className="md:col-span-1 lg:col-span-4 flex flex-col gap-6">
          
          {/* Hero Counter Card */}
          <div className="glass-card rounded-2xl p-5 text-center relative overflow-hidden box-glow-emerald flex flex-col justify-between h-[130px]">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-indigo-500/5 to-transparent shimmer-bg pointer-events-none" />
            <div className="absolute top-2 right-2">
              <button 
                onClick={refreshData}
                disabled={loading}
                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 hover:text-emerald-950 transition-all duration-200 cursor-pointer"
                title="Refresh statistics"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-650' : ''}`} />
              </button>
            </div>
            
            <p className="text-[10px] md:text-xs font-bold text-emerald-700 tracking-widest uppercase select-none">
              {t('dash_global_counter')}
            </p>
            
            {loading ? (
              <div className="py-1 flex justify-center items-center">
                <span className="text-3xl md:text-4xl font-extrabold text-slate-300 animate-pulse">0,000,000</span>
              </div>
            ) : (
              <h2 className="text-3xl md:text-4.5xl font-extrabold text-[#0a3a2f] tracking-tight text-glow-emerald font-mono">
                {totalCount.toLocaleString()}
              </h2>
            )}

            <div className="flex justify-center items-center gap-3 text-emerald-800/80 text-[10px] border-t border-emerald-600/10 pt-2 select-none">
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-650" />
                <span>{t('dash_counter_sub')} <strong className="text-[#0a3a2f] font-mono">{totalSubmissions.toLocaleString()}</strong></span>
              </div>
            </div>
          </div>

          {/* Charts Card */}
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between h-[340px]">
            <div className="flex flex-col gap-3 mb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[#0a3a2f] flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-emerald-600" /> {t('dash_title')}
                  </h3>
                </div>

                {/* Tabs */}
                <div className="flex rounded-lg bg-slate-100 p-0.5 border border-emerald-500/5 select-none text-[10px]">
                  <button
                    onClick={() => setChartTab('countries')}
                    className={`px-2 py-1 rounded-md font-bold transition-all duration-200 cursor-pointer ${
                      chartTab === 'countries'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_countries')}
                  </button>
                  <button
                    onClick={() => setChartTab('cities')}
                    className={`px-2 py-1 rounded-md font-bold transition-all duration-200 cursor-pointer ${
                      chartTab === 'cities'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_cities')}
                  </button>
                  <button
                    onClick={() => setChartTab('trend')}
                    className={`px-2 py-1 rounded-md font-bold transition-all duration-200 cursor-pointer ${
                      chartTab === 'trend'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_trend')}
                  </button>
                </div>
              </div>
            </div>

            {/* Charts render */}
            <div className="h-48 md:h-52 w-full pt-1 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                {chartTab === 'countries' ? (
                  <BarChart data={countryData.slice(0, 5)}>
                    <defs>
                      <linearGradient id="barEmerald" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#059669" stopOpacity={0.8}/>
                        <stop offset="100%" stopColor="#059669" stopOpacity={0.15}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" vertical={false} />
                    <XAxis 
                      dataKey="country" 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false} 
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(5, 150, 105, 0.02)' }} />
                    <Bar dataKey="total_count" fill="url(#barEmerald)" radius={[4, 4, 0, 0]} barSize={24} />
                  </BarChart>
                ) : chartTab === 'cities' ? (
                  <BarChart data={cityData.slice(0, 5)} layout="vertical">
                    <defs>
                      <linearGradient id="barTeal" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0d9488" stopOpacity={0.15}/>
                        <stop offset="100%" stopColor="#059669" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" horizontal={false} />
                    <XAxis 
                      type="number"
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    />
                    <YAxis 
                      type="category"
                      dataKey="city" 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false} 
                      axisLine={false}
                      width={60}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(5, 150, 105, 0.02)' }} />
                    <Bar dataKey="total_count" fill="url(#barTeal)" radius={[0, 4, 4, 0]} barSize={12} />
                  </BarChart>
                ) : (
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#059669" stopOpacity={0.25}/>
                        <stop offset="100%" stopColor="#059669" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(5, 150, 105, 0.05)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#059669" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#areaGlow)" 
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

        </section>

        {/* Middle Column: Standings (lg:col-span-4) */}
        <section className="md:col-span-1 lg:col-span-4 flex flex-col gap-6">
          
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
                    className={`px-2 py-1 rounded-md transition-all duration-205 cursor-pointer ${
                      standingsTab === 'countries'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_countries')}
                  </button>
                  <button
                    onClick={() => setStandingsTab('cities')}
                    className={`px-2 py-1 rounded-md transition-all duration-205 cursor-pointer ${
                      standingsTab === 'cities'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t('dash_tab_cities')}
                  </button>
                  <button
                    onClick={() => setStandingsTab('reciters')}
                    className={`px-2 py-1 rounded-md transition-all duration-205 cursor-pointer ${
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

        {/* Right Column: Live Activity Feed (lg:col-span-4) */}
        <section className="md:col-span-2 lg:col-span-4 flex flex-col gap-6">
          
          <div className="glass-card rounded-2xl p-5 flex flex-col h-[494px]">
            <div className="flex items-center justify-between border-b border-emerald-600/10 pb-3 mb-4">
              <h3 className="text-xs font-bold text-[#0a3a2f] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" /> {t('dash_live_feed')}
              </h3>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-250 text-emerald-700 text-[9px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-650 dot-pulse" />
                <span>LIVE</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
              {recentEntries.length === 0 ? (
                <div className="py-24 text-center text-slate-400 text-[10px] font-semibold">
                  {t('dash_waiting')}
                </div>
              ) : (
                recentEntries.map((entry) => (
                  <div 
                    key={entry.id} 
                    className="feed-item-enter p-2.5 rounded-xl bg-white/60 border border-emerald-100 hover:border-emerald-200 transition-all flex items-start justify-between gap-3 text-[11px]"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="font-bold text-slate-800">{entry.name}</span>
                        {t('dash_feed_from') === 'from' ? (
                          <>
                            <span className="text-slate-400">from</span>
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold">
                              <MapPin className="w-3 h-3 text-emerald-650" /> {entry.city}, {entry.country}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold font-urdu">
                              <MapPin className="w-3 h-3 text-emerald-650" /> {entry.city}، {entry.country}
                            </span>
                            <span className="text-slate-400 font-urdu">{t('dash_feed_from')}</span>
                          </>
                        )}
                      </div>
                      <p className="text-slate-600 font-urdu leading-normal">
                        {t('dash_feed_from') === 'from' ? (
                          <>
                            recited <strong className="text-emerald-700 font-mono">+{entry.count.toLocaleString()}</strong> Durood
                          </>
                        ) : (
                          <>
                            {t('dash_feed_from') === 'سے' ? 'نے ' : ''}
                            <strong className="text-emerald-700 font-mono">+{entry.count.toLocaleString()}</strong> 
                            {' ' + t('dash_feed_durood') + ' ' + t('dash_feed_recited')}
                          </>
                        )}
                      </p>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                      <span className="text-[9px] text-slate-400 font-bold">
                        {formatTimeAgo(entry.created_at)}
                      </span>
                      <span className="text-[8px] text-slate-400 font-medium font-mono">
                        {new Date(entry.created_at).toLocaleDateString(language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US', {
                          month: 'short',
                          day: 'numeric',
                        })} {new Date(entry.created_at).toLocaleTimeString(language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </span>
                    </div>
                  </div>
                ))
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
              <div className="flex items-center gap-2 text-[11px]">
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
                    type="week"
                    value={filterWeek}
                    onChange={(e) => setFilterWeek(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-emerald-600/15 bg-white text-slate-700 focus:outline-none focus:border-emerald-600/40 text-[11px]"
                  />
                ) : (
                  <input
                    type="month"
                    value={filterMonth}
                    onChange={(e) => setFilterMonth(e.target.value)}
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
                  <div className="bg-emerald-50/60 border-b border-emerald-600/5 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
                    <span className="font-extrabold text-slate-800 text-xs tracking-tight">
                      {period.label}
                    </span>
                    <div className="flex items-center gap-2 select-none">
                      <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2.5 py-0.5 rounded-full">
                        {period.totalRecitations.toLocaleString()} {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                      </span>
                      <span className="text-[10px] bg-emerald-100/70 border border-emerald-200 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                        {period.locations.length} {period.locations.length === 1 ? (language === 'en' ? 'Location' : 'مقام') : (language === 'en' ? 'Locations' : 'مقامات')}
                      </span>
                    </div>
                  </div>

                  {/* Locations List */}
                  <div className="divide-y divide-emerald-600/5 p-1 bg-white/10">
                    {period.locations.map((loc) => (
                      <div 
                        key={`${loc.city}-${loc.country}`} 
                        className="flex items-center justify-between p-4 hover:bg-emerald-50/25 active:bg-emerald-50/35 transition-all group"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          {/* Premium Icon Badge */}
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-750 shrink-0 mt-0.5 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm border border-emerald-600/5">
                            <Users className="w-4.5 h-4.5" />
                          </div>
                          
                          <div className="flex flex-col min-w-0 justify-center">
                            {/* Reciters Names (First and Larger Font) */}
                            <span className="text-sm md:text-base font-extrabold text-[#0a3a2f] tracking-tight leading-snug">
                              {loc.reciters || (language === 'en' ? 'Anonymous Reciters' : language === 'ur' ? 'گمنام تلاوت کرنے والے' : 'گمنام پڙهندڙ')}
                            </span>

                            {/* City, Country & Submissions (Second) */}
                            <div className="flex items-center gap-2 mt-1.5 flex-wrap text-slate-500 font-semibold text-[11px] md:text-xs">
                              <span className="flex items-center gap-1 text-emerald-850 hover:text-emerald-950 transition-colors">
                                <MapPin className="w-3.5 h-3.5 text-emerald-650 shrink-0" />
                                {loc.city}, {loc.country}
                              </span>
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-300" />
                              <span className="text-slate-450 font-bold select-none">
                                {loc.submissions} {loc.submissions === 1 ? (language === 'en' ? 'submission' : 'لاگ') : (language === 'en' ? 'submissions' : 'لاگز')}
                              </span>
                            </div>

                            {/* Individual Recitation Logs with Date & Time (Third) */}
                            {loc.details && loc.details.length > 0 && (
                              <div className="mt-2.5 space-y-1.5">
                                {loc.details.slice(0, 5).map((detail, idx) => (
                                  <div 
                                    key={idx} 
                                    className="flex items-center gap-2 text-[10px] md:text-[11px] bg-emerald-50/30 hover:bg-emerald-50/60 border border-emerald-600/5 px-2 py-0.5 rounded-md text-slate-700 w-fit select-none"
                                  >
                                    <span className="font-bold text-emerald-850">{detail.name}</span>
                                    <span className="font-bold text-emerald-700/30">/</span>
                                    <span className="font-mono font-black text-emerald-750">+{detail.count.toLocaleString()}</span>
                                    <span className="font-bold text-emerald-700/30">/</span>
                                    <span className="font-medium text-slate-500 font-mono text-[9px] md:text-[10px]">
                                      {formatLogDateTime(detail.created_at, language)}
                                    </span>
                                  </div>
                                ))}
                                {loc.details.length > 5 && (
                                  <p className="text-[9px] text-slate-400 font-bold pl-1 italic">
                                    + {loc.details.length - 5} {language === 'en' ? 'more logs' : language === 'ur' ? 'مزید لاگز' : 'وڌيڪ لاگز'}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Recitations Count */}
                        <div className="text-end shrink-0 flex flex-col items-end pl-4 justify-center">
                          <span className="font-mono font-black text-emerald-700 text-base md:text-lg tracking-tight transition-transform duration-300 group-hover:scale-105 text-glow-emerald">
                            {loc.totalCount.toLocaleString()}
                          </span>
                          <span className="text-[9px] md:text-[10px] text-slate-450 font-bold select-none mt-0.5 uppercase tracking-wider">
                            {language === 'en' ? 'recitations' : language === 'ur' ? 'تلاوتیں' : 'تلاوتون'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
