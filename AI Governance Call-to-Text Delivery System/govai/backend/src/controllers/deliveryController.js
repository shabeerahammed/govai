import { createDelivery, updateDelivery, getDelivery } from '../services/deliveryService.js';

export const createDeliveryRequest = async (req, res) => {
  const { orderId, address, items = [], metadata = {} } = req.body;
  if (!orderId) return res.status(400).json({ error: 'orderId is required' });

  const delivery = await createDelivery({
    orderId,
    address,
    items,
    metadata,
    status: 'created',
  });

  res.status(201).json({ message: 'created', delivery });
};

export const updateDeliveryStatus = async (req, res) => {
  const { orderId, status } = req.body;
  if (!orderId || !status) {
    return res.status(400).json({ error: 'orderId and status are required' });
  }

  const updated = await updateDelivery(orderId, { status });
  if (!updated) return res.status(404).json({ error: 'order not found' });

  res.json({ message: 'updated', delivery: updated });
};

export const fetchDelivery = async (req, res) => {
  const { orderId } = req.params;
  const delivery = await getDelivery(orderId);
  if (!delivery) return res.status(404).json({ error: 'order not found' });
  res.json({ delivery });
};
