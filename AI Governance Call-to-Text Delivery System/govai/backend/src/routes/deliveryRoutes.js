import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createDeliveryRequest, updateDeliveryStatus, fetchDelivery } from '../controllers/deliveryController.js';

const router = Router();

router.post('/create', asyncHandler(createDeliveryRequest));
router.put('/update', asyncHandler(updateDeliveryStatus));
router.get('/:orderId', asyncHandler(fetchDelivery));

export default router;
