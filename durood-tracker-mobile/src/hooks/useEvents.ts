import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/api/client';

export interface Event {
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
  status: 'upcoming' | 'live' | 'completed';
}

export function useEvents(limit?: number) {
  return useQuery({
    queryKey: ['events', limit],
    queryFn: async () => {
      const url = limit ? `/api/events?limit=${limit}` : '/api/events';
      const response = await apiFetch<{ success: boolean; data: Event[] }>(url);
      if (!response.success) throw new Error('Failed to fetch events');
      return response.data;
    },
  });
}

export function useEventDetails(id: string) {
  return useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const response = await apiFetch<{ success: boolean; data: Event }>(`/api/events/${id}`);
      if (!response.success) throw new Error('Failed to fetch event details');
      return response.data;
    },
    enabled: !!id,
  });
}
