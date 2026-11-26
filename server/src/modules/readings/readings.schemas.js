import { isValidIsoDate } from '@sweety/shared';
import { z } from 'zod';

const optionalDate = z
  .string()
  .refine(isValidIsoDate, 'Dates must be in YYYY-MM-DD format.')
  .optional();

export const listReadingsQuerySchema = z
  .object({
    page: z.coerce
      .number('Page must be a number.')
      .int()
      .min(1, 'Page must be 1 or more.')
      .default(1),
    limit: z.coerce
      .number('Limit must be a number.')
      .int()
      .min(1, 'Limit must be between 1 and 100.')
      .max(100, 'Limit must be between 1 and 100.')
      .default(20),
    from: optionalDate,
    to: optionalDate,
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be on or before "to".',
    path: ['from'],
  });
