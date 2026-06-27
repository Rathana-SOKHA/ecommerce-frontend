import api from "./axios";

export const sendContact = (data) => {
    return api.post("/contact", data);
};
