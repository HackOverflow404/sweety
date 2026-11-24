import {
  duplicateSlotMessage,
  MAX_READINGS_PER_DAY,
  MESSAGES,
  todayInTimeZone,
  validateReadingInput,
} from '@sweety/shared';

import { PG_UNIQUE_VIOLATION } from '../../db/pool.js';
import AppError from '../../lib/AppError.js';
import reportCache from '../reports/reports.cache.js';
import * as readingsRepository from './readings.repository.js';

const NOT_FOUND_MESSAGE = 'Reading not found.';

function validateOrThrow(input, timeZone) {
  const { data, error } = validateReadingInput(input);
  if (error) {
    throw AppError.badRequest(error.message, error.field);
  }

  // ISO dates compare correctly as strings.
  if (data.date > todayInTimeZone(timeZone)) {
    throw AppError.badRequest(MESSAGES.dateInFuture, 'date');
  }
  return data;
}

/**
 * Friendly checks before writing. The unique constraint is still the real guarantee
 * (see the catch blocks below) in case two requests race each other.
 */
async function assertSlotAvailable(userId, { date, slot }, excludeReadingId = null) {
  const usedSlots = await readingsRepository.findUsedSlots(userId, date, excludeReadingId);

  if (usedSlots.length >= MAX_READINGS_PER_DAY) {
    throw AppError.conflict(MESSAGES.dailyLimitReached, 'date');
  }
  if (usedSlots.includes(slot)) {
    throw AppError.conflict(duplicateSlotMessage(slot), 'slot');
  }
}

function rethrowDuplicateSlot(err, slot) {
  if (err.code === PG_UNIQUE_VIOLATION) {
    throw AppError.conflict(duplicateSlotMessage(slot), 'slot');
  }
  throw err;
}

export async function listReadings(userId, { page, limit, from, to }) {
  const { items, total } = await readingsRepository.listReadings(userId, {
    from,
    to,
    limit,
    offset: (page - 1) * limit,
  });

  return {
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function createReading(userId, input, timeZone) {
  const data = validateOrThrow(input, timeZone);
  await assertSlotAvailable(userId, data);

  const reading = await readingsRepository
    .insertReading(userId, data)
    .catch((err) => rethrowDuplicateSlot(err, data.slot));

  await reportCache.invalidate(userId);
  return reading;
}

export async function updateReading(userId, readingId, input, timeZone) {
  const existing = await readingsRepository.findReadingById(userId, readingId);
  if (!existing) {
    throw AppError.notFound(NOT_FOUND_MESSAGE);
  }

  const data = validateOrThrow(input, timeZone);
  await assertSlotAvailable(userId, data, readingId);

  const reading = await readingsRepository
    .updateReading(userId, readingId, data)
    .catch((err) => rethrowDuplicateSlot(err, data.slot));

  // Deleted by a parallel request between our read and our write.
  if (!reading) {
    throw AppError.notFound(NOT_FOUND_MESSAGE);
  }

  await reportCache.invalidate(userId);
  return reading;
}

export async function deleteReading(userId, readingId) {
  const deleted = await readingsRepository.deleteReading(userId, readingId);
  if (!deleted) {
    throw AppError.notFound(NOT_FOUND_MESSAGE);
  }
  await reportCache.invalidate(userId);
}
