import { Router } from 'express';

import { authenticate, requireRole } from '../../middleware/auth.js';
import { listRecentReminders } from './reminders.service.js';

const router = Router();

router.get('/', authenticate, requireRole('patient'), async (req, res) => {
  res.json({ reminders: await listRecentReminders(req.user.id, req.timeZone) });
});

export default router;
