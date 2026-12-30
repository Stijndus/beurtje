import { Vehicle } from './api';
import { centsToInput, formatDate, parseCents, serviceText } from './format';

describe('format', () => {
  it('reads Dutch amounts', () => {
    expect(parseCents('349,95')).toBe(34995);
    expect(parseCents('349.95')).toBe(34995);
    expect(parseCents('€ 1.234,5')).toBe(123450);
    expect(parseCents('1.234')).toBe(123400);
    expect(parseCents('')).toBe(0);
    expect(parseCents('19,99')).toBe(1999);
  });

  it('rejects anything else', () => {
    for (const text of ['abc', '-5', '1,234', '1,2,3', '12.34.56']) {
      expect(parseCents(text)).toBeNull();
    }
  });

  it('round-trips amounts and keeps dates on their day', () => {
    expect(parseCents(centsToInput(100005))).toBe(100005);
    expect(formatDate('2026-01-01')).toBe('1 januari 2026');
  });

  it('describes the next service', () => {
    const next_service = { status: 'soon', date: '2027-03-01', odometer: 65000 };
    expect(serviceText({ next_service } as Vehicle)).toBe(
      'Binnenkort beurt: 1 maart 2027 of bij 65.000 km',
    );
  });
});
