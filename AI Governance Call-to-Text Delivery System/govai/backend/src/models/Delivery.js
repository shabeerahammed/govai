import mongoose from 'mongoose';

const DeliverySchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    status: { type: String, default: 'created' },
    address: String,
    items: Array,
    metadata: Object,
    updatedAt: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'deliveries' }
);

export const DeliveryModel = mongoose.models.Delivery || mongoose.model('Delivery', DeliverySchema);
