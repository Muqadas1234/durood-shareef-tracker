'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useDuroodTracker } from '@/hooks/useDuroodTracker';
import { DatabaseAlertBanner } from '@/components/DatabaseAlertBanner';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Award, TrendingUp, Send, BookOpen, 
  Users, ArrowRight, HelpCircle, Play, Pause
} from 'lucide-react';
import Image from 'next/image';
import FeaturedEvents from '@/components/FeaturedEvents';

export default function Home() {
  const { totalCount, totalSubmissions, loading, dbErrorType, error } = useDuroodTracker();
  const [mounted, setMounted] = useState(false);
  const { t } = useLanguage();
  const { user } = useAuth();

  const [audioPlaying, setAudioPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const togglePlayDurood = () => {
    if (videoRef.current) {
      if (audioPlaying) {
        videoRef.current.pause();
        setAudioPlaying(false);
      } else {
        videoRef.current.play()
          .then(() => setAudioPlaying(true))
          .catch(err => {
            console.warn('Playback error:', err);
            setAudioPlaying(false);
          });
      }
    }
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    if (video.duration && video.duration > 1) {
      // Loop 0.25 seconds early to bypass HTML5 native seek lag and trailing silence
      if (video.currentTime >= video.duration - 0.25) {
        video.currentTime = 0;
        video.play().catch(err => console.warn('Loop play error:', err));
      }
    }
  };

  const handleEnded = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    video.currentTime = 0;
    video.play().catch(err => console.warn('Loop ended error:', err));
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
          <p className="text-emerald-800/80 text-sm font-medium tracking-wide">Loading portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] pb-16 px-4 md:px-8 max-w-6xl mx-auto flex flex-col justify-between pt-12 animate-fade-in-up relative overflow-hidden">
      
      {/* Transparent Madinah Background Watermark */}
      <div className="absolute top-0 left-0 w-full h-[550px] pointer-events-none select-none overflow-hidden z-0 opacity-35">
        <Image 
          src="/madinah.png" 
          alt="Madinah Background" 
          fill
          priority
          className="object-cover object-center"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)'
          }}
        />
      </div>

      {/* Database Alert Banner */}
      <DatabaseAlertBanner dbErrorType={dbErrorType} errorMsg={error} />
 
      {/* 1. Hero Header Section */}
      <section className="relative z-10 text-center max-w-4xl mx-auto mb-16">
        {/* Bismillah */}
        <p className="font-arabic text-lg md:text-xl text-emerald-700/80 mb-3 select-none leading-none animate-pulse">
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>

        {/* Arabic Calligraphy (Durood Sharif) */}
        <div className="flex items-center justify-center mb-6 max-w-2xl mx-auto">
          <h3 className="font-arabic text-xl md:text-2.5xl lg:text-3xl text-[#0a3a2f] leading-normal tracking-wide font-bold select-none text-glow-emerald text-center">
            اَللّٰهُمَّ صَلِّ عَلٰى سَیِّدِنَا مُحَمَّدِنِ النَّبِیِّ الْاُمِّیِّ وَعَلٰى اٰلِهٖ وَاَصْحَابِهٖ وَبَارِكْ وَسَلِّمْ
          </h3>
        </div>

        {/* Organization Name (bold big writing, balanced size) */}
        <h1 className="text-3xl md:text-4.5xl font-extrabold text-[#0a3a2f] tracking-tight leading-none mb-3 select-none uppercase">
          {t('org_name')}
        </h1>

        {/* Global Durood Sharif Recitations */}
        <h2 className="text-md md:text-lg font-bold text-emerald-750 tracking-wider mb-6 uppercase">
          {t('home_hero_title')}
        </h2>
        
        <p className="text-base md:text-lg text-emerald-850/80 leading-relaxed mb-8 max-w-2xl mx-auto">
          {t('home_hero_subtitle')}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto flex-wrap">
          <Link
            href="/log"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/10 hover:shadow-emerald-600/20 transition-all duration-300 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> {t('home_btn_log')}
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-600/20 hover:border-emerald-600/40 text-emerald-800 font-bold text-xs transition-all duration-300 cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5" /> {t('home_btn_dash')} <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </Link>
          <button
            type="button"
            onClick={togglePlayDurood}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-600/20 font-bold text-xs transition-all duration-300 cursor-pointer hover:scale-102 active:scale-98 shadow-sm"
            title={audioPlaying ? 'Pause Recitation' : 'Listen Recitation'}
          >
            {audioPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" /> Pause Recitation
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current ml-0.5 animate-pulse" /> Listen Recitation
              </>
            )}
          </button>
        </div>
      </section>
      {/* Hidden video player for audio recitation */}
      <video
        ref={videoRef}
        src="/durood-sin-remover.mp4"
        className="hidden"
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* 3. Interactive Live Global Impact (Counter) */}
      {user && (
        <section className="max-w-4xl mx-auto w-full glass-card rounded-3xl p-8 md:p-12 text-center mb-16 relative overflow-hidden box-glow-emerald">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-indigo-500/5 to-transparent shimmer-bg pointer-events-none" />
          
          <p className="text-xs md:text-sm font-bold text-emerald-700 tracking-widest uppercase mb-3">
            {t('home_counter_title')}
          </p>
          
          {loading ? (
            <div className="py-4 flex justify-center items-center">
              <span className="text-4xl md:text-6xl font-extrabold text-slate-300 animate-pulse">0,000,000</span>
            </div>
          ) : (
            <h3 className="text-5xl md:text-7xl font-extrabold text-[#0a3a2f] tracking-tight py-1 text-glow-emerald font-mono">
              {totalCount.toLocaleString()}
            </h3>
          )}

          <p className="text-xs text-slate-500 mt-4 select-none">
            {t('home_live_sub')} <strong className="text-emerald-750 font-bold">{totalSubmissions.toLocaleString()}</strong>
          </p>
        </section>
      )}

      {/* 4. Rewards and Virtues Section */}
      <section className="max-w-5xl mx-auto w-full mb-16">
        <div className="text-center mb-10">
          <h3 className="text-2xl md:text-3xl font-extrabold text-[#0a3a2f] mb-2">{t('home_virtues_section_title')}</h3>
          <p className="text-xs text-emerald-800/80">{t('home_virtues_section_subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Virtue 1 */}
          <div className="bg-white border-t-4 border-emerald-600 shadow-sm shadow-emerald-500/5 rounded-2xl p-6 text-center hover:scale-102 hover:shadow-md hover:shadow-emerald-600/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-800 text-base font-extrabold flex items-center justify-center mb-4 mx-auto font-mono">1</div>
            <p className="font-urdu text-sm md:text-base text-emerald-950 font-bold leading-relaxed mb-2">
              {t('home_virtue_1')}
            </p>
            <p className="text-[11px] text-emerald-850/60 font-semibold">{t('home_virtue_1_sub')}</p>
          </div>

          {/* Virtue 2 */}
          <div className="bg-white border-t-4 border-emerald-600 shadow-sm shadow-emerald-500/5 rounded-2xl p-6 text-center hover:scale-102 hover:shadow-md hover:shadow-emerald-600/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-800 text-base font-extrabold flex items-center justify-center mb-4 mx-auto font-mono">2</div>
            <p className="font-urdu text-sm md:text-base text-emerald-950 font-bold leading-relaxed mb-2">
              {t('home_virtue_2')}
            </p>
            <p className="text-[11px] text-emerald-850/60 font-semibold">{t('home_virtue_2_sub')}</p>
          </div>

          {/* Virtue 3 */}
          <div className="bg-white border-t-4 border-emerald-600 shadow-sm shadow-emerald-500/5 rounded-2xl p-6 text-center hover:scale-102 hover:shadow-md hover:shadow-emerald-600/10 transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-800 text-base font-extrabold flex items-center justify-center mb-4 mx-auto font-mono">3</div>
            <p className="font-urdu text-sm md:text-base text-emerald-950 font-bold leading-relaxed mb-2">
              {t('home_virtue_3')}
            </p>
            <p className="text-[11px] text-emerald-850/60 font-semibold">{t('home_virtue_3_sub')}</p>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <FeaturedEvents />

      {/* 5. Hadith Quote Section */}
      <section className="max-w-5xl mx-auto w-full mb-16">
        <div className="text-center mb-8">
          <span className="text-emerald-750 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Sayings of the Prophet ﷺ
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Hadith 1 */}
          <div className="p-6 rounded-2xl bg-emerald-600/[0.04] border border-emerald-600/10 text-center flex flex-col justify-between gap-4">
            <p className="text-sm font-semibold italic text-[#0a3a2f] leading-relaxed font-serif pt-2">
              {t('home_hadith_text')}
            </p>
            <span className="text-[10px] font-bold text-emerald-800/70 tracking-wide">{t('home_hadith_source')}</span>
          </div>

          {/* Hadith 2 */}
          <div className="p-6 rounded-2xl bg-emerald-600/[0.04] border border-emerald-600/10 text-center flex flex-col justify-between gap-4">
            <p className="text-sm font-semibold italic text-[#0a3a2f] leading-relaxed font-serif pt-2">
              {t('home_hadith_2_text')}
            </p>
            <span className="text-[10px] font-bold text-emerald-800/70 tracking-wide">{t('home_hadith_2_source')}</span>
          </div>

          {/* Hadith 3 */}
          <div className="p-6 rounded-2xl bg-emerald-600/[0.04] border border-emerald-600/10 text-center flex flex-col justify-between gap-4">
            <p className="text-sm font-semibold italic text-[#0a3a2f] leading-relaxed font-serif pt-2">
              {t('home_hadith_3_text')}
            </p>
            <span className="text-[10px] font-bold text-emerald-800/70 tracking-wide">{t('home_hadith_3_source')}</span>
          </div>
        </div>
      </section>


      {/* 7. How It Works Section */}
      <section className="max-w-5xl mx-auto w-full mb-16 p-8 md:p-12 rounded-3xl bg-emerald-600/[0.02] border border-emerald-600/5">
        <div className="text-center mb-10">
          <h3 className="text-2xl md:text-3xl font-extrabold text-[#0a3a2f] flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-emerald-600" /> {t('home_how_title')}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center gap-3">
            <h4 className="text-md font-bold text-[#0a3a2f]">{t('home_how_step_1_title')}</h4>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xs">{t('home_how_step_1_desc')}</p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center gap-3">
            <h4 className="text-md font-bold text-[#0a3a2f]">{t('home_how_step_2_title')}</h4>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xs">{t('home_how_step_2_desc')}</p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center gap-3">
            <h4 className="text-md font-bold text-[#0a3a2f]">{t('home_how_step_3_title')}</h4>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xs">{t('home_how_step_3_desc')}</p>
          </div>
        </div>
      </section>

      {/* 8. Closing Inspirational Quote Banner */}
      <section className="max-w-4xl mx-auto w-full text-center border-t border-emerald-600/10 pt-8">
        <p className="font-urdu text-base md:text-lg text-emerald-950 font-bold select-none leading-loose">
          {t('home_quote')}
        </p>
      </section>

    </div>
  );
}
