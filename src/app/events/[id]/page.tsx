'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, MapPin, Clock, User, Phone, ArrowLeft, Share2, Check, Users, MessageSquare } from 'lucide-react';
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

  // Attendance Form States
  const [hasAttended, setHasAttended] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [members, setMembers] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');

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
    if (id) {
      fetchEvent();
      // Check if user has already marked as attended in local storage
      const attendedKey = `event_attended_${id}`;
      if (localStorage.getItem(attendedKey) === 'true') {
        setHasAttended(true);
      }
      
      // Auto-fill form fields if cached in localStorage
      setName(localStorage.getItem('durood_tracker_name') || '');
      setCity(localStorage.getItem('durood_tracker_city') || '');
    }
  }, [id, router]);

  const handleAttendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      setError('Please fill in both Name and City fields.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`/api/events/${id}/attend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          city: city.trim(),
          members: Number(members) || 1,
          feedback: feedback.trim() || null,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSubmitSuccess(true);
        setHasAttended(true);
        setShowForm(false);
        localStorage.setItem(`event_attended_${id}`, 'true');
        
        // Cache name/city for future forms
        localStorage.setItem('durood_tracker_name', name.trim());
        localStorage.setItem('durood_tracker_city', city.trim());
      } else {
        setError(data.error || 'Failed to submit attendance');
      }
    } catch (err) {
      console.error('Attendance submit error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
            
            {/* Event Description */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-[#0a3a2f] mb-4 border-b border-slate-100 pb-2">{t('settings_about').replace(/About/i, 'About This Event')}</h2>
              <div className="prose prose-emerald max-w-none text-slate-600 whitespace-pre-wrap leading-relaxed">
                {tDynamic(event.description) || t('dash_no_data').replace(/No data/i, 'No description provided')}
              </div>
            </div>

            {/* Attendance Logging Box */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-[#0a3a2f] mb-4 border-b border-slate-100 pb-2 flex items-center gap-2 select-none">
                <Check className="w-5 h-5 text-emerald-600" /> Track Gathering Attendance
              </h2>
              
              {hasAttended ? (
                <div className="bg-emerald-50/50 border border-emerald-600/10 rounded-2xl p-6 text-center animate-fade-in-up">
                  <div className="w-12 h-12 rounded-full bg-emerald-600/10 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-emerald-900 mb-1">Attendance Registered!</h4>
                  <p className="text-xs text-emerald-850 font-semibold leading-relaxed">
                    Thank you for marking your attendance at this spiritual gathering. May you be rewarded.
                  </p>
                </div>
              ) : !showForm ? (
                <div className="text-center py-4">
                  <p className="text-sm text-slate-500 font-semibold mb-4 leading-relaxed">
                    Did you attend or are you currently attending this gathering? Click below to record your attendance.
                  </p>
                  <button
                    onClick={() => setShowForm(true)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-md transition-all duration-300 hover:scale-102 active:scale-98 cursor-pointer"
                  >
                    Event Attended
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAttendSubmit} className="space-y-4 animate-fade-in-up">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#0a3a2f]">Your Name / Handle</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-850 text-sm focus:border-emerald-600 outline-none"
                      />
                    </div>

                    {/* City */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#0a3a2f]">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Enter your city"
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-850 text-sm focus:border-emerald-600 outline-none"
                      />
                    </div>

                    {/* Guest Count */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#0a3a2f]">Total Members Attended</label>
                      <select
                        value={members}
                        onChange={(e) => setMembers(Number(e.target.value))}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-850 text-sm focus:border-emerald-600 outline-none bg-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Person' : 'People'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Optional Feedback */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-[#0a3a2f] flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Feedback / Comments (Optional)</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share your thoughts or feedback about the gathering..."
                      rows={3}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-850 text-sm focus:border-emerald-600 outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-600 font-bold">{error}</p>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-650 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      {submitting ? 'Submitting...' : 'Submit Attendance'}
                    </button>
                  </div>
                </form>
              )}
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
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-2xl transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" /> {t('lead_logs').replace(/Logs:/i, 'Share Event')}
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}
