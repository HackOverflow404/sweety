import { isValidIsoDate, MESSAGES, todayInTimeZone } from '@sweety/shared';

import AppError from '../../lib/AppError.js';
import { getReportRanges } from '../../lib/dateRanges.js';
import reportCache from './reports.cache.js';
import * as reportsRepository from './reports.repository.js';

/** Validates the ?date= query, defaulting to the user's today. */
export function resolveReportDate(rawDate, timeZone) {
  const today = todayInTimeZone(timeZone);
  if (rawDate === undefined || rawDate === '') return today;

  if (!isValidIsoDate(rawDate)) {
    throw AppError.badRequest(MESSAGES.dateRequired, 'date');
  }
  if (rawDate > today) {
    throw AppError.badRequest(MESSAGES.dateInFuture, 'date');
  }
  return rawDate;
}

async function buildReports(patientId, date) {
  const ranges = getReportRanges(date);

  const [daily, monthToDate, previousMonth, monthReadings] = await Promise.all([
    reportsRepository.summarizeReadings(patientId, ranges.daily),
    reportsRepository.summarizeReadings(patientId, ranges.monthToDate),
    reportsRepository.summarizeReadings(patientId, ranges.previousMonth),
    reportsRepository.findReadingsInRange(patientId, ranges.monthToDate),
  ]);

  return {
    date,
    daily: {
      ...ranges.daily,
      ...daily,
      readings: monthReadings.filter((reading) => reading.date === date),
    },
    monthToDate: { ...ranges.monthToDate, ...monthToDate },
    previousMonth: { ...ranges.previousMonth, ...previousMonth },
    // Month-to-date readings, used by the chart.
    series: monthReadings,
  };
}

/** Shared by the patient's own reports page and the doctor's view of a patient. */
export function getReports(patientId, date) {
  return reportCache.getOrCompute(patientId, date, () => buildReports(patientId, date));
}
