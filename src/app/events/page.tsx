'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { formatEventTime } from '@/utils/format';
import { useLanguage } from '@/context/LanguageContext';

interface Event {
  id: string;
  title: string;
  description: string;
  banner_image: string;
  event_date: string;
  start_time: string;
  end_time: string;
  venue: string;
  status: string;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, tDynamic } = useLanguage();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch('/api/events');
        const data = await res.json();
        if (data.success) {
          setEvents(data.data);
        }
      } catch (err) {
        console.error('Failed to load events', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <main className="min-h-screen bg-[#fdfaf4]">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#0a3a2f] mb-2">{t('events_title')}</h1>
          <p className="text-sm md:text-base text-slate-600 max-w-2xl mx-auto font-medium">
            {t('events_subtitle')}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">{t('events_no_found')}</h3>
            <p className="text-slate-500">{t('events_check_back')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
              <Link href={`/events/${event.id}`} key={event.id} className="group flex flex-col bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 hover:border-emerald-100 transition-all duration-300">
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                  {event.banner_image ? (
                    <img src={event.banner_image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-50">
                      <Calendar className="w-12 h-12 text-emerald-200" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm backdrop-blur-md uppercase tracking-wider ${
                      event.status === 'upcoming' ? 'bg-blue-500/90 text-white border border-blue-400' :
                      event.status === 'live' ? 'bg-red-500/90 text-white border border-red-400 animate-pulse' :
                      'bg-slate-800/80 text-white border border-slate-600'
                    }`}>
                      {event.status === 'live' ? t('events_live_now') : tDynamic(event.status)}
                    </span>
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-extrabold text-[#0a3a2f] mb-3 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                    {tDynamic(event.title)}
                  </h3>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      <span>{new Date(event.event_date.replace(/-/g, '/')).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      <span>{formatEventTime(event.start_time)} - {formatEventTime(event.end_time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{tDynamic(event.venue)}</span>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-bold text-emerald-600 group-hover:text-emerald-700 transition-colors">{t('view_all').replace(/All/i, 'Details')}</span>
                    <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
