import api from "./axios";


export const getOrders = () => {
    return api.get("/orders");
};

export const getOrder = (id) => {
    return api.get(`/orders/${id}`);
};


