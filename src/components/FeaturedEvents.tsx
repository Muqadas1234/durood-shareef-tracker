/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { formatEventTime } from '@/utils/format';
import { useLanguage } from '@/context/LanguageContext';

interface Event {
  id: string;
  title: string;
  banner_image: string;
  event_date: string;
  start_time: string;
  venue: string;
  status: string;
}

export default function FeaturedEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, tDynamic } = useLanguage();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch('/api/events?limit=3');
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

  if (loading || events.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto w-full mb-16">
      <div className="flex items-center justify-between mb-8 px-2">
        <h2 className="text-xl md:text-2xl font-extrabold text-[#0a3a2f] flex items-center gap-2">
          <Calendar className="w-6 h-6 text-emerald-600" />
          {t('events_title')}
        </h2>
        <Link href="/events" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors">
          {t('view_all')} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {events.map((event) => (
          <Link href={`/events/${event.id}`} key={event.id} className="group flex flex-col bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-100 hover:border-emerald-100 transition-all duration-300">
            <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
              {event.banner_image ? (
                <img src={event.banner_image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-emerald-50">
                  <Calendar className="w-10 h-10 text-emerald-200" />
                </div>
              )}
              <div className="absolute top-3 right-3">
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full shadow-sm uppercase tracking-wider ${
                  event.status === 'upcoming' ? 'bg-blue-500/90 text-white' :
                  event.status === 'live' ? 'bg-red-500/90 text-white animate-pulse' :
                  'bg-slate-800/80 text-white'
                }`}>
                  {event.status === 'live' ? t('events_live_now') : tDynamic(event.status)}
                </span>
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-base font-extrabold text-[#0a3a2f] mb-2 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                {tDynamic(event.title)}
              </h3>
              <div className="space-y-1.5 mt-auto text-sm font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{new Date(event.event_date.replace(/-/g, '/')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} at {formatEventTime(event.start_time)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{tDynamic(event.venue)}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
