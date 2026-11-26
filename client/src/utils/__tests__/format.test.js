import { describe, expect, it } from 'vitest';

import { buildChartRows } from '../../components/MonthChart.jsx';
import { formatAverage, formatDate, formatDateRange } from '../format.js';

describe('format helpers', () => {
  it('formats dates like the brief', () => {
    expect(formatDate('2026-10-15')).toBe('15 Oct 2026');
    expect(formatDateRange('2026-10-01', '2026-10-15')).toBe('1 Oct – 15 Oct 2026');
    expect(formatDateRange('2026-12-01', '2027-01-05')).toBe('1 Dec 2026 – 5 Jan 2027');
    expect(formatDateRange('2026-10-15', '2026-10-15')).toBe('15 Oct 2026');
  });

  it('formats averages with one decimal', () => {
    expect(formatAverage(100.7)).toBe('100.7');
    expect(formatAverage(161)).toBe('161.0');
    expect(formatAverage(null)).toBe('–');
  });
});

describe('buildChartRows', () => {
  it('makes one row per day with readings placed in their slot column', () => {
    const rows = buildChartRows(
      [
        { date: '2026-10-01', slot: 'morning_fasting', value: 100 },
        { date: '2026-10-03', slot: 'after_lunch', value: 160 },
      ],
      '2026-10-01',
      '2026-10-03',
    );

    expect(rows).toEqual([
      { day: 1, date: '2026-10-01', morning_fasting: 100 },
      { day: 2, date: '2026-10-02' },
      { day: 3, date: '2026-10-03', after_lunch: 160 },
    ]);
  });
});
