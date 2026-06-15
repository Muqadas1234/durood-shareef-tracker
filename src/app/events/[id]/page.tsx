'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, MapPin, Clock, User, Phone, ArrowLeft, Share2 } from 'lucide-react';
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
  organizer: string;
  contact_number: string;
  status: string;
}

export default function EventDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const { t, tDynamic } = useLanguage();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await fetch(`/api/events/${id}`);
        const data = await res.json();
        if (data.success) {
          setEvent(data.data);
        } else {
          router.push('/events');
        }
      } catch (err) {
        console.error('Failed to load event details', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchEvent();
  }, [id, router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fdfaf4]">
        
        <div className="flex justify-center items-center py-32">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      </main>
    );
  }

  if (!event) return null;

  return (
    <main className="min-h-screen bg-[#fdfaf4] pb-20">
      
      
      {/* Banner Section */}
      <div className="w-full h-64 md:h-96 relative bg-slate-900">
        {event.banner_image ? (
          <img src={event.banner_image} alt={event.title} className="w-full h-full object-cover opacity-80" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-emerald-900">
            <Calendar className="w-24 h-24 text-emerald-800" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 w-full">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Link href="/events" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 text-sm font-bold transition-colors">
              <ArrowLeft className="w-4 h-4" /> {t('nav_home').replace(/Home/i, 'Back to Events')}
            </Link>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
                event.status === 'upcoming' ? 'bg-blue-500 text-white' :
                event.status === 'live' ? 'bg-red-500 text-white animate-pulse' :
                'bg-slate-700 text-white'
              }`}>
                {event.status === 'live' ? t('events_live_now') : tDynamic(event.status)}
              </span>
              <span className="text-emerald-300 text-sm font-bold tracking-widest uppercase flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {new Date(event.event_date.replace(/-/g, '/')).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight mb-2">
              {tDynamic(event.title)}
            </h1>
            <div className="flex items-center gap-4 text-white/90 text-sm md:text-base font-medium">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-400" />
                {formatEventTime(event.start_time)} - {formatEventTime(event.end_time)}
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                {tDynamic(event.venue)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-[#0a3a2f] mb-4 border-b border-slate-100 pb-2">{t('settings_about').replace(/About/i, 'About This Event')}</h2>
              <div className="prose prose-emerald max-w-none text-slate-600 whitespace-pre-wrap leading-relaxed">
                {tDynamic(event.description) || t('dash_no_data').replace(/No data/i, 'No description provided')}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-[#0a3a2f] mb-4">{t('dash_location_breakdown').replace(/Location Breakdown/i, 'Event Details')}</h3>
              
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('dash_filter_date').replace(/Filter by /i, '')}</p>
                    <p className="text-sm font-semibold text-slate-800">
                      {new Date(event.event_date.replace(/-/g, '/')).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('nav_settings').replace(/Settings/i, 'Time')}</p>
                    <p className="text-sm font-semibold text-slate-800">{formatEventTime(event.start_time)} - {formatEventTime(event.end_time)}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('dash_breakdown_location').split(' ')[0]}</p>
                    <p className="text-sm font-semibold text-slate-800">{tDynamic(event.venue)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-[#0a3a2f] mb-4">{t('log_field_name').replace(/Name \/ Handle/i, 'Organizer Contact')}</h3>
              
              <div className="space-y-4">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('footer_presented_by').replace(/Presented by /i, 'Organized By')}</p>
                    <p className="text-sm font-semibold text-slate-800">{tDynamic(event.organizer) || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('log_presets').replace(/Quick Presets:/i, 'Contact')}</p>
                    {event.contact_number ? (
                      <a href={`tel:${event.contact_number}`} className="text-sm font-bold text-blue-600 hover:underline">{event.contact_number}</a>
                    ) : (
                      <p className="text-sm font-semibold text-slate-800">N/A</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: event.title, text: 'Check out this event!', url: window.location.href });
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-2xl transition-colors"
            >
              <Share2 className="w-4 h-4" /> {t('lead_logs').replace(/Logs:/i, 'Share Event')}
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}
