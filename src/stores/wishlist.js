import { defineStore } from "pinia";
import api from "../api/axios";

export const useWishlistStore = defineStore("wishlist", {
  state: () => ({
    items: [],
  }),

  getters: {
    count: (state) => state.items.length,
  },

  actions: {
    async fetchWishlist() {
      const res = await api.get("/wishlist");
      const raw = res.data?.data?.data ?? res.data?.data ?? res.data?.items ?? [];
      this.items = Array.isArray(raw) ? raw : [];
    },

    async addToWishlist(productId) {
      await api.post("/wishlist", {
        product_id: productId,
      });

      this.fetchWishlist();
    },

    async removeFromWishlist(productId) {
      await api.delete(`/wishlist/${productId}`);

      this.fetchWishlist();
    },
  },
});
