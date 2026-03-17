import { isDbConnected } from '../config/db.js';
import { DeliveryModel } from '../models/Delivery.js';
import { memoryStore } from '../utils/memoryStore.js';

export const createDelivery = async (payload) => {
  if (isDbConnected()) {
    return DeliveryModel.create(payload);
  }
  return memoryStore.insertDelivery(payload);
};

export const updateDelivery = async (orderId, updates) => {
  if (isDbConnected()) {
    return DeliveryModel.findOneAndUpdate(
      { orderId },
      { ...updates, updatedAt: new Date() },
      { new: true }
    ).lean();
  }
  return memoryStore.updateDelivery(orderId, { ...updates, updatedAt: new Date() });
};

export const getDelivery = async (orderId) => {
  if (isDbConnected()) {
    return DeliveryModel.findOne({ orderId }).lean();
  }
  return memoryStore.getDelivery(orderId);
};
