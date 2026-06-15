export function formatNumber(value: number): string {
  return value.toLocaleString();
}

export function formatTimeAgo(dateString: string): string {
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

export function formatLogDateTime(dateStr: string, language: string): string {
  const date = new Date(dateStr);
  const locale = language === 'ur' || language === 'sd' ? 'ur-PK' : 'en-US';
  const formattedDate = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  const formattedTime = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${formattedDate} • ${formattedTime}`;
}

export function parseEventDateTime(dateStr: string, timeStr: string): Date {
  // dateStr is formatted as "YYYY-MM-DD" or similar ISO string
  const datePart = dateStr.substring(0, 10);
  const [year, month, day] = datePart.split('-').map(Number);
  
  // timeStr is formatted as "HH:mm:ss" or "HH:mm"
  const parts = timeStr.split(':');
  const hours = Number(parts[0] || 0);
  const minutes = Number(parts[1] || 0);
  const seconds = Number(parts[2] || 0);
  
  // Creates date in local time zone
  return new Date(year, month - 1, day, hours, minutes, seconds);
}

export interface EventMin {
  event_date: string;
  start_time: string;
  end_time: string;
}

export function getEventStatus(item: EventMin): 'upcoming' | 'live' | 'completed' {
  try {
    const startDt = parseEventDateTime(item.event_date, item.start_time);
    const endDt = parseEventDateTime(item.event_date, item.end_time);
    
    // Handle midnight/overnight crossing events (e.g. 21:00 to 00:00 or 02:00)
    if (endDt <= startDt) {
      endDt.setDate(endDt.getDate() + 1);
    }
    
    const now = new Date();
    
    if (now < startDt) {
      return 'upcoming';
    } else if (now >= startDt && now < endDt) {
      return 'live';
    } else {
      return 'completed';
    }
  } catch (e) {
    return 'upcoming';
  }
}

export function formatEventTime(timeStr: string): string {
  if (!timeStr) return '';
  try {
    const parts = timeStr.split(':');
    let hours = Number(parts[0] || 0);
    const minutes = Number(parts[1] || 0);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const minutesStr = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${minutesStr} ${ampm}`;
  } catch (e) {
    return timeStr;
  }
}


