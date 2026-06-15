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
