import { defineStore } from "pinia";
import api from "../api/axios";

export const useCartStore = defineStore("cart", {
  state: () => ({
    items: [],
  }),

  getters: {
    count: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
  },

  actions: {
    async fetchCart() {
      const res = await api.get("/cart");
      const raw = res.data?.data?.data ?? res.data?.data ?? res.data?.items ?? [];
      this.items = Array.isArray(raw) ? raw : [];
    },

    async addToCart(productId, quantity = 1) {
      await api.post("/cart", {
        product_id: productId,
        quantity,
      });

      this.fetchCart();
    },

    async updateCart(id, quantity) {
      await api.put(`/cart/${id}`, { quantity });

      this.fetchCart();
    },

    async removeFromCart(id) {
      await api.delete(`/cart/${id}`);

      this.fetchCart();
    },
  },
});
