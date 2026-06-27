import api from './axios';

// Get user orders
export const getOrders = async () => {
  return await api.get('/orders');
};

// Get order details
export const getOrderById = async (id) => {
  return await api.get(`/orders/${id}`);
};
