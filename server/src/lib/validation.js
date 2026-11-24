import AppError from './AppError.js';

/** Parses `input` with a zod schema, throwing a 400 with the first issue's message on failure. */
export function parseOrThrow(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const [issue] = result.error.issues;
  const field = issue.path.length > 0 ? String(issue.path[0]) : null;
  throw AppError.badRequest(issue.message, field);
}

/**
 * Route ids must be positive integers. Anything else can't match a row, so it's a 404,
 * and we never send junk to Postgres (which would answer with a 500-worthy cast error).
 */
export function parseIdParam(value, notFoundMessage) {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1 || id > 2_147_483_647) {
    throw AppError.notFound(notFoundMessage);
  }
  return id;
}
