import { z } from 'zod';

import { parseIdParam, parseOrThrow } from '../../lib/validation.js';
import * as sharingService from './sharing.service.js';

const shareSchema = z.object({
  email: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
    z.email("Please enter your doctor's email address."),
  ),
});

export async function listDoctors(req, res) {
  res.json({ doctors: await sharingService.listMyDoctors(req.user.id) });
}

export async function addDoctor(req, res) {
  const { email } = parseOrThrow(shareSchema, req.body);
  const doctors = await sharingService.shareWithDoctor(req.user.id, email);
  res.status(201).json({ doctors });
}

export async function removeDoctor(req, res) {
  const doctorId = parseIdParam(
    req.params.doctorId,
    'You are not sharing your reports with this doctor.',
  );
  await sharingService.stopSharing(req.user.id, doctorId);
  res.status(204).end();
}
