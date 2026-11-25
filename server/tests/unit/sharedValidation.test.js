import {
  duplicateSlotMessage,
  isValidIsoDate,
  MESSAGES,
  parseGlucoseValue,
  todayInTimeZone,
  validateReadingInput,
} from '@sweety/shared';
import { describe, expect, it } from 'vitest';

describe('parseGlucoseValue', () => {
  it.each([undefined, null, '', '   '])('asks for a value when given %j', (raw) => {
    expect(parseGlucoseValue(raw)).toEqual({ error: MESSAGES.valueRequired });
  });

  it.each([39, 601, 120.5, '120.5', '1e2', '12a', '-50', 'abc', Number.NaN, true])(
    'rejects %j with the range message',
    (raw) => {
      expect(parseGlucoseValue(raw)).toEqual({ error: MESSAGES.valueOutOfRange });
    },
  );

  it.each([
    [40, 40],
    [600, 600],
    ['120', 120],
    [' 95 ', 95],
  ])('accepts %j as %d', (raw, expected) => {
    expect(parseGlucoseValue(raw)).toEqual({ value: expected });
  });
});

describe('isValidIsoDate', () => {
  it('accepts real dates only', () => {
    expect(isValidIsoDate('2028-02-29')).toBe(true);
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('26-01-01')).toBe(false);
    expect(isValidIsoDate(20260101)).toBe(false);
  });
});

describe('validateReadingInput', () => {
  it('reports the value first, then date, then slot', () => {
    expect(validateReadingInput({}).error.field).toBe('value');
    expect(validateReadingInput({ value: 100 }).error.field).toBe('date');
    expect(validateReadingInput({ value: 100, date: '2026-10-15' }).error).toEqual({
      field: 'slot',
      message: MESSAGES.slotRequired,
    });
  });

  it('returns clean data', () => {
    expect(
      validateReadingInput({ value: '110', date: '2026-10-15', slot: 'after_lunch' }),
    ).toEqual({ data: { value: 110, date: '2026-10-15', slot: 'after_lunch' } });
  });
});

describe('duplicateSlotMessage', () => {
  it('matches the wording in the brief', () => {
    expect(duplicateSlotMessage('after_lunch')).toBe(
      'You already have an After lunch reading for this date.',
    );
    expect(duplicateSlotMessage('morning_fasting')).toBe(
      'You already have a Morning (fasting) reading for this date.',
    );
  });
});

describe('todayInTimeZone', () => {
  // 20:00 UTC on 15 Oct is already 16 Oct in India but still 15 Oct in New York.
  const instant = new Date('2026-10-15T20:00:00Z');

  it('uses the given zone, not the server clock', () => {
    expect(todayInTimeZone('Asia/Kolkata', instant)).toBe('2026-10-16');
    expect(todayInTimeZone('America/New_York', instant)).toBe('2026-10-15');
  });
});
