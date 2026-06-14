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
