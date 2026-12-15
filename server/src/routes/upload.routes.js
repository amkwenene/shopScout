import { Router } from 'express';
import { uploadProductImages } from '../controllers/upload.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';

const router = Router();

router.post('/images', requireAuth, requireAdmin, uploadImages, uploadProductImages);

export default router;
