import { GLUCOSE_MAX, GLUCOSE_MIN, MAX_READINGS_PER_DAY } from './rules.js';
import { getSlotLabel } from './slots.js';

export const MESSAGES = Object.freeze({
  valueRequired: 'Please enter a glucose value.',
  valueOutOfRange: `Value must be between ${GLUCOSE_MIN} and ${GLUCOSE_MAX} mg/dl.`,
  dateRequired: 'Please enter a valid date.',
  dateInFuture: 'Date cannot be in the future.',
  slotRequired: 'Please choose a time slot.',
  dailyLimitReached: `You can add only ${MAX_READINGS_PER_DAY} readings per day.`,
});

export function duplicateSlotMessage(slot) {
  const label = getSlotLabel(slot);
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}
