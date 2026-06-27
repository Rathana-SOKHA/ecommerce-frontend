import api from './axios';

// Get product reviews
export const getProductReviews = async (productId) => {
  return await api.get(`/products/${productId}/reviews`);
};

// Create review
export const createReview = async (productId, data) => {
  return await api.post(`/products/${productId}/reviews`, data);
};
