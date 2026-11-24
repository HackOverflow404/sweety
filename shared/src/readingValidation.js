import { isValidIsoDate } from './dates.js';
import { MESSAGES } from './messages.js';
import { GLUCOSE_MAX, GLUCOSE_MIN } from './rules.js';
import { isValidSlot } from './slots.js';

/**
 * Turns user input into an integer mg/dl value.
 * Accepts numbers or digit-only strings; anything else (decimals, "1e2", "12a") is rejected.
 */
export function parseGlucoseValue(raw) {
  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    return { error: MESSAGES.valueRequired };
  }

  let value;
  if (typeof raw === 'number') {
    value = raw;
  } else if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) {
    value = Number(raw.trim());
  } else {
    return { error: MESSAGES.valueOutOfRange };
  }

  if (!Number.isInteger(value) || value < GLUCOSE_MIN || value > GLUCOSE_MAX) {
    return { error: MESSAGES.valueOutOfRange };
  }
  return { value };
}

/**
 * Field-level checks that don't need the database or the user's clock.
 * Returns { data } on success or { error: { field, message } } for the first problem found.
 */
export function validateReadingInput(input = {}) {
  const parsedValue = parseGlucoseValue(input.value);
  if (parsedValue.error) {
    return { error: { field: 'value', message: parsedValue.error } };
  }

  if (!isValidIsoDate(input.date)) {
    return { error: { field: 'date', message: MESSAGES.dateRequired } };
  }

  if (!isValidSlot(input.slot)) {
    return { error: { field: 'slot', message: MESSAGES.slotRequired } };
  }

  return { data: { date: input.date, slot: input.slot, value: parsedValue.value } };
}
