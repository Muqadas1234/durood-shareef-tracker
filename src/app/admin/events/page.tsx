'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Calendar, Plus, Edit2, Trash2, CheckCircle, XCircle, ChevronLeft, Image as ImageIcon } from 'lucide-react';
import { formatEventTime } from '@/utils/format';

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
  is_published: boolean;
  status: string;
}

export default function AdminEventsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '', description: '', banner_image: '', event_date: '',
    start_time: '', end_time: '', venue: '', organizer: '', contact_number: '', is_published: false
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/events');
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || !user.isAdmin) {
        router.push('/dashboard');
      } else {
        fetchEvents();
      }
    }
  }, [user, authLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, banner_image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const url = editingId ? `/api/admin/events?id=${editingId}` : '/api/admin/events';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        setIsFormOpen(false);
        setEditingId(null);
        setFormData({ title: '', description: '', banner_image: '', event_date: '', start_time: '', end_time: '', venue: '', organizer: '', contact_number: '', is_published: false });
        fetchEvents();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to save event');
    }
  };

  const handleEdit = (event: Event) => {
    setFormData({
      title: event.title, description: event.description || '', banner_image: event.banner_image || '',
      event_date: event.event_date, start_time: event.start_time, end_time: event.end_time,
      venue: event.venue, organizer: event.organizer || '', contact_number: event.contact_number || '',
      is_published: event.is_published
    });
    setEditingId(event.id);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      const res = await fetch(`/api/admin/events?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setSuccess(data.message);
        fetchEvents();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to delete event');
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#fdfaf4]"><div className="w-8 h-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" /></div>;
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#fdfaf4] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-800 hover:text-emerald-900 mb-2">
              <ChevronLeft className="w-4 h-4" /> Back to Admin Panel
            </Link>
            <h1 className="text-2xl font-extrabold text-[#0a3a2f] flex items-center gap-2">
              <Calendar className="w-6 h-6 text-emerald-600" />
              Event Management
            </h1>
            <p className="text-sm text-slate-500 font-semibold mt-1">Create and broadcast religious events across the platform.</p>
          </div>
          <button 
            onClick={() => {
              setFormData({ title: '', description: '', banner_image: '', event_date: '', start_time: '', end_time: '', venue: '', organizer: '', contact_number: '', is_published: false });
              setEditingId(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" /> Create New Event
          </button>
        </div>

        {error && <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm font-bold border border-red-200">{error}</div>}
        {success && <div className="mb-6 p-4 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-bold border border-emerald-200">{success}</div>}

        {/* Event Form Modal */}
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/50 backdrop-blur-sm overflow-hidden">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-4 animate-fade-in-up max-h-[95vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-[#0a3a2f]">{editingId ? 'Edit Event' : 'Create New Event'}</h2>
                <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-red-500"><XCircle className="w-5 h-5" /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Event Title *</label>
                    <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500" />
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Banner Image (Max 2MB)</label>
                    <div className="flex items-center gap-3">
                      {formData.banner_image && (
                        <img src={formData.banner_image} alt="Preview" className="w-12 h-8 object-cover rounded border border-slate-200" />
                      )}
                      <label className="flex items-center justify-center w-full gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded cursor-pointer transition-colors">
                        <ImageIcon className="w-3.5 h-3.5" /> {formData.banner_image ? 'Change Image' : 'Upload Image'}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                    </div>
                  </div>
 
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Event Date *</label>
                    <input required type="date" value={formData.event_date} onChange={e => setFormData({...formData, event_date: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                  </div>
 
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Start Time *</label>
                      <input required type="time" value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">End Time *</label>
                      <input required type="time" value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                    </div>
                  </div>
 
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Venue / Location *</label>
                    <input required type="text" value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                  </div>
 
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Organizer</label>
                      <input type="text" value={formData.organizer} onChange={e => setFormData({...formData, organizer: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Contact</label>
                      <input type="tel" value={formData.contact_number} onChange={e => setFormData({...formData, contact_number: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500" />
                    </div>
                  </div>
 
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Full Description</label>
                    <textarea rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs focus:border-emerald-500 resize-none"></textarea>
                  </div>
 
                  <div className="flex items-center gap-1.5 p-2 bg-blue-50 border border-blue-100 rounded">
                    <input type="checkbox" id="publish" checked={formData.is_published} onChange={e => setFormData({...formData, is_published: e.target.checked})} className="w-3.5 h-3.5 text-blue-600 rounded" />
                    <label htmlFor="publish" className="text-[10px] font-bold text-blue-900 cursor-pointer">Publish Immediately (Sends Notification)</label>
                  </div>
                </div>
 
                <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded transition-colors w-full sm:w-auto">Cancel</button>
                  <button type="submit" className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded shadow transition-all w-full sm:w-auto">Save Event</button>
                </div>
              </form>
            </div>
          </div>
        )}
 
        {/* Events Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-600/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Event</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {events.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-slate-400 font-semibold text-sm">No events found. Create one to get started.</td></tr>
                ) : events.map(event => (
                  <tr key={event.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <p className="text-sm font-bold text-slate-800">{event.title}</p>
                      <p className="text-[10px] font-semibold text-slate-400">{event.organizer || 'No Organizer'}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-xs font-bold text-slate-700">{event.event_date}</p>
                      <p className="text-[10px] font-semibold text-slate-400">{formatEventTime(event.start_time)} - {formatEventTime(event.end_time)}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-xs font-semibold text-slate-700 max-w-[150px] truncate">{event.venue}</p>
                    </td>
                    <td className="p-4">
                      {!event.is_published ? (
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-md uppercase tracking-wider">Draft</span>
                      ) : (
                        <span className={`px-2 py-1 text-[10px] font-bold rounded-md uppercase tracking-wider ${
                          event.status === 'upcoming' ? 'bg-blue-50 text-blue-600 border border-blue-200' :
                          event.status === 'live' ? 'bg-green-50 text-green-600 border border-green-200' :
                          'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}>
                          {event.status}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => handleEdit(event)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Event"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(event.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete Event"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
 
      </div>
    </div>
  );
}
