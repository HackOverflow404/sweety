// Order matters: it is the order readings are taken in a day and the order we display them.
export const SLOTS = Object.freeze([
  { value: 'morning_fasting', label: 'Morning (fasting)' },
  { value: 'after_breakfast', label: 'After breakfast' },
  { value: 'after_lunch', label: 'After lunch' },
  { value: 'after_dinner', label: 'After dinner' },
]);

export const SLOT_VALUES = SLOTS.map((slot) => slot.value);

const labelsByValue = Object.fromEntries(SLOTS.map((slot) => [slot.value, slot.label]));

export function getSlotLabel(value) {
  return labelsByValue[value] ?? value;
}

export function isValidSlot(value) {
  return Object.hasOwn(labelsByValue, value);
}
