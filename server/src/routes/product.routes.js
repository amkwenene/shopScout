import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from '../controllers/product.controller.js';
import { recordProductClick, recordProductView } from '../controllers/tracking.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { trackingLimiter } from '../middleware/rateLimit.js';
import { validate, validateQuery } from '../middleware/validate.js';
import { clickSchema, listProductsQuerySchema, productSchema } from '../validators/schemas.js';

const router = Router();

// Public catalogue
router.get('/', validateQuery(listProductsQuerySchema), listProducts);
router.get('/:idOrSlug', getProduct);

// Public engagement tracking
router.post('/:id/view', trackingLimiter, recordProductView);
router.post('/:id/click', trackingLimiter, validate(clickSchema), recordProductClick);

// Admin management
router.post('/', requireAuth, requireAdmin, validate(productSchema), createProduct);
router.put('/:id', requireAuth, requireAdmin, validate(productSchema), updateProduct);
router.delete('/:id', requireAuth, requireAdmin, deleteProduct);

export default router;
