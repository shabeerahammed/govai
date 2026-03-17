import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { uploadCall, processCall, getLogs } from '../controllers/callController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.single('audio'), asyncHandler(uploadCall));
router.post('/process', asyncHandler(processCall));
router.get('/logs', asyncHandler(getLogs));

export default router;
