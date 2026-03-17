// ============================================================
// API SERVICE LAYER — simulates async API calls with delays
// In production, swap these with real Axios calls
// ============================================================
import { mockCalls, mockGovernanceRules, mockDeliveryOrders, mockStats } from './mockData';

const delay = (ms) => new Promise(r => setTimeout(r, ms));

export const apiService = {
  // Dashboard stats
  getStats: async () => {
    await delay(600);
    return { ...mockStats, totalCalls: mockStats.totalCalls + Math.floor(Math.random() * 5) };
  },

  // Calls
  getCalls: async (filters = {}) => {
    await delay(400);
    let calls = [...mockCalls];
    if (filters.status && filters.status !== 'all')
      calls = calls.filter(c => c.status === filters.status);
    if (filters.search)
      calls = calls.filter(c =>
        c.customer.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.agent.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.topic.toLowerCase().includes(filters.search.toLowerCase())
      );
    return calls;
  },

  getCall: async (id) => {
    await delay(300);
    return mockCalls.find(c => c.id === id) || null;
  },

  // Governance rules
  getRules: async () => {
    await delay(500);
    return mockGovernanceRules;
  },

  toggleRule: async (id, active) => {
    await delay(200);
    return { id, active };
  },

  // Delivery orders
  getOrders: async (filters = {}) => {
    await delay(450);
    let orders = [...mockDeliveryOrders];
    if (filters.status && filters.status !== 'all')
      orders = orders.filter(o => o.status === filters.status);
    if (filters.search)
      orders = orders.filter(o =>
        o.customer.toLowerCase().includes(filters.search.toLowerCase()) ||
        o.id.toLowerCase().includes(filters.search.toLowerCase())
      );
    return orders;
  },

  updateOrderStatus: async (id, status) => {
    await delay(300);
    return { id, status };
  },
};


