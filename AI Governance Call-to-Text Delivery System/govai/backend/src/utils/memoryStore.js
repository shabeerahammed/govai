const store = {
  logs: [],
  deliveries: [],
};

export const memoryStore = {
  insertLog: async (log) => {
    store.logs.unshift(log);
    return log;
  },
  listLogs: async (limit = 50) => store.logs.slice(0, limit),
  insertDelivery: async (delivery) => {
    store.deliveries.unshift(delivery);
    return delivery;
  },
  updateDelivery: async (orderId, updates) => {
    const idx = store.deliveries.findIndex((d) => d.orderId === orderId);
    if (idx === -1) return null;
    store.deliveries[idx] = { ...store.deliveries[idx], ...updates };
    return store.deliveries[idx];
  },
  getDelivery: async (orderId) => store.deliveries.find((d) => d.orderId === orderId) || null,
};
