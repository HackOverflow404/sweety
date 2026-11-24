import { Router } from 'express';

import { authenticate, requireRole } from '../../middleware/auth.js';
import * as reportsController from './reports.controller.js';

const router = Router();

router.get('/', authenticate, requireRole('patient'), reportsController.getMyReports);

export default router;
