import { Router } from 'express';

import { authenticate, requireRole } from '../../middleware/auth.js';
import * as sharingController from './sharing.controller.js';

const router = Router();

router.use(authenticate, requireRole('patient'));

router.get('/doctors', sharingController.listDoctors);
router.post('/doctors', sharingController.addDoctor);
router.delete('/doctors/:doctorId', sharingController.removeDoctor);

export default router;
