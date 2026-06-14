import type { DailyLocationStat } from '@/types/durood';

export interface GroupedPeriod {
  key: string;
  label: string;
  totalRecitations: number;
  locations: Array<{
    city: string;
    country: string;
    totalCount: number;
    submissions: number;
    reciters: string;
    details: Array<{ name: string; count: number; created_at: string }>;
  }>;
}

export function getWeekString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getGroupedBreakdown(
  data: DailyLocationStat[],
  viewType: 'daily' | 'weekly' | 'monthly',
  language: string,
): GroupedPeriod[] {
  const groups: Record<string, { label: string; locations: Record<string, {
    city: string;
    country: string;
    totalCount: number;
    submissions: number;
    recitersList: string[];
    detailsList: Array<{ name: string; count: number; created_at: string }>;
  }> }> = {};

  const locale = language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US';

  data.forEach((item) => {
    let periodKey = '';
    let periodLabel = '';
    const [year, month, day] = item.date.split('-').map(Number);
    const d = new Date(year, month - 1, day);

    if (viewType === 'daily') {
      periodKey = item.date;
      periodLabel = d.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } else if (viewType === 'weekly') {
      const dayOfWeek = d.getDay();
      const sunday = new Date(d);
      sunday.setDate(d.getDate() - dayOfWeek);
      const saturday = new Date(sunday);
      saturday.setDate(sunday.getDate() + 6);
      periodKey = sunday.toISOString().split('T')[0];
      const startLabel = sunday.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      const endLabel = saturday.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
      periodLabel = language === 'ur' || language === 'sd' ? `${startLabel} تا ${endLabel}` : `${startLabel} - ${endLabel}`;
    } else {
      periodKey = item.date.substring(0, 7);
      periodLabel = d.toLocaleDateString(locale, { year: 'numeric', month: 'long' });
    }

    if (!groups[periodKey]) {
      groups[periodKey] = { label: periodLabel, locations: {} };
    }

    const locKey = `${item.city.trim().toLowerCase()},${item.country.trim().toLowerCase()}`;
    if (!groups[periodKey].locations[locKey]) {
      groups[periodKey].locations[locKey] = {
        city: item.city,
        country: item.country,
        totalCount: 0,
        submissions: 0,
        recitersList: [],
        detailsList: [],
      };
    }

    const loc = groups[periodKey].locations[locKey];
    loc.totalCount += item.total_count;
    loc.submissions += item.submissions;
    const newReciters = item.reciters ? item.reciters.split(',').map((s) => s.trim()).filter(Boolean) : [];
    loc.recitersList = Array.from(new Set([...loc.recitersList, ...newReciters]));
    if (item.details) {
      loc.detailsList.push(...item.details);
    }
  });

  return Object.keys(groups)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const sortedLocations = Object.values(groups[key].locations)
        .sort((a, b) => b.totalCount - a.totalCount)
        .map((loc) => ({
          city: loc.city,
          country: loc.country,
          totalCount: loc.totalCount,
          submissions: loc.submissions,
          reciters: loc.recitersList.join(', '),
          details: loc.detailsList.sort(
            (x, y) => new Date(y.created_at).getTime() - new Date(x.created_at).getTime(),
          ),
        }));

      return {
        key,
        label: groups[key].label,
        totalRecitations: sortedLocations.reduce((sum, loc) => sum + loc.totalCount, 0),
        locations: sortedLocations,
      };
    });
}
