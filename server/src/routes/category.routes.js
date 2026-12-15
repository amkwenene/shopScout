import { Router } from 'express';
import { createCategory, listCategories } from '../controllers/category.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listCategories);
router.post('/', requireAuth, requireAdmin, validate(categorySchema), createCategory);

export default router;
