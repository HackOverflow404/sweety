import { Router } from 'express';

import { authenticate, requireRole } from '../../middleware/auth.js';
import * as readingsController from './readings.controller.js';

const router = Router();

// Only patients record readings; doctors get read-only access through /api/doctor.
router.use(authenticate, requireRole('patient'));

router.get('/', readingsController.list);
router.post('/', readingsController.create);
router.put('/:id', readingsController.update);
router.delete('/:id', readingsController.remove);

export default router;
