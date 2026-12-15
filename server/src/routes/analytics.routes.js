import { Router } from 'express';
import { analyticsClicks, analyticsSummary, analyticsViews } from '../controllers/analytics.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { analyticsQuerySchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/summary', analyticsSummary);
router.get('/clicks', validateQuery(analyticsQuerySchema), analyticsClicks);
router.get('/views', validateQuery(analyticsQuerySchema), analyticsViews);

export default router;
