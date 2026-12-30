export function formatDate(date: Date, style: 'long' | 'short' = 'long'): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDateParts(date: Date): { day: string; month: string; year: string } {
  return {
    day: date.toLocaleDateString('en-US', { day: '2-digit', timeZone: 'UTC' }),
    month: date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(),
    year: date.toLocaleDateString('en-US', { year: 'numeric', timeZone: 'UTC' }),
  };
}

export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 210));
}

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}
