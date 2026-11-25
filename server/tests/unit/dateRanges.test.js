import { describe, expect, it } from 'vitest';

import { addDays, getReportRanges } from '../../src/lib/dateRanges.js';

describe('getReportRanges', () => {
  it('matches the example from the brief (15 Oct 2026)', () => {
    expect(getReportRanges('2026-10-15')).toEqual({
      daily: { from: '2026-10-15', to: '2026-10-15' },
      monthToDate: { from: '2026-10-01', to: '2026-10-15' },
      previousMonth: { from: '2026-09-01', to: '2026-09-30' },
    });
  });

  it('handles the first day of a month', () => {
    const ranges = getReportRanges('2026-03-01');
    expect(ranges.monthToDate).toEqual({ from: '2026-03-01', to: '2026-03-01' });
    expect(ranges.previousMonth).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });

  it('rolls January back to December of the previous year', () => {
    expect(getReportRanges('2027-01-10').previousMonth).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    });
  });

  it('uses 29 days for February in a leap year', () => {
    expect(getReportRanges('2028-03-31').previousMonth).toEqual({
      from: '2028-02-01',
      to: '2028-02-29',
    });
  });

  it('gives the whole previous month even when it is shorter than the selected day', () => {
    expect(getReportRanges('2026-12-31').previousMonth).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
