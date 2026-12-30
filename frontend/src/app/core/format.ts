import { Vehicle } from './api';

const km = new Intl.NumberFormat('nl-NL');
const euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
const day = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });

export const formatKm = (value: number) => `${km.format(value)} km`;
export const formatCents = (cents: number) => euro.format(cents / 100);

/** Formats a YYYY-MM-DD date without shifting it across time zones. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return day.format(new Date(y, m - 1, d));
}

/** Today in the user's own time zone, as YYYY-MM-DD. */
export function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Reads a Dutch amount such as "349,95" or "1.234,50". Returns null when it is not one. */
export function parseCents(text: string): number | null {
  let value = text.trim().replace(/^€\s*/, '');
  if (value === '') return 0;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(value)) value = value.replaceAll('.', '');
  value = value.replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : null;
}

export const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

export function serviceText({ next_service: next }: Vehicle): string {
  if (next.status === 'none') return 'Geen interval ingesteld';
  if (next.status === 'unknown') return 'Log je laatste beurt om de volgende te berekenen';
  const due = [
    next.date && formatDate(next.date),
    next.odometer !== null && `bij ${formatKm(next.odometer)}`,
  ]
    .filter(Boolean)
    .join(' of ');
  const label = { ok: 'Volgende beurt', soon: 'Binnenkort beurt', overdue: 'Beurt verlopen' };
  return `${label[next.status]}: ${due}`;
}
