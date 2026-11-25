import { Router } from 'express';

import { authenticate, requireRole } from '../../middleware/auth.js';
import * as doctorController from './doctor.controller.js';

const router = Router();

router.use(authenticate, requireRole('doctor'));

router.get('/patients', doctorController.listPatients);
router.get('/patients/:patientId/reports', doctorController.getPatientReports);

export default router;
