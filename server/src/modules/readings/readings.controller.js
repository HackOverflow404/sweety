import { parseIdParam, parseOrThrow } from '../../lib/validation.js';
import { listReadingsQuerySchema } from './readings.schemas.js';
import * as readingsService from './readings.service.js';

const readingId = (req) => parseIdParam(req.params.id, 'Reading not found.');

export async function list(req, res) {
  const filters = parseOrThrow(listReadingsQuerySchema, req.query);
  res.json(await readingsService.listReadings(req.user.id, filters));
}

export async function create(req, res) {
  const reading = await readingsService.createReading(req.user.id, req.body, req.timeZone);
  res.status(201).json({ reading });
}

export async function update(req, res) {
  const reading = await readingsService.updateReading(
    req.user.id,
    readingId(req),
    req.body,
    req.timeZone,
  );
  res.json({ reading });
}

export async function remove(req, res) {
  await readingsService.deleteReading(req.user.id, readingId(req));
  res.status(204).end();
}
