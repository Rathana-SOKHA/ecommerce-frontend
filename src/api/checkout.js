import api from "./axios";

export const checkout = (data) => {
    return api.post("/checkout", data);
};
