import api from "./axios";

export const createPayment = async (data) => {
  return await api.post("/payments", data);
};

export const checkPaymentStatus = async (paymentRef) => {
  return await api.get(`/payments/${paymentRef}/status`);
};




