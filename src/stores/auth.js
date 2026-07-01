import { defineStore } from "pinia";
import { login, register, logout, getProfile } from "../api/auth";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null,
    token: localStorage.getItem("token") || null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
  },

  actions: {
    // LOGIN
    async login(data) {
      const res = await login(data);

      this.token = res.data.token;
      this.user = res.data.user;

      localStorage.setItem("token", this.token);
    },

    // REGISTER
    async register(data) {
      const res = await register(data);

      this.token = res.data.token;
      this.user = res.data.user;

      localStorage.setItem("token", this.token);
    },

    // SET TOKEN (used by Google OAuth callback)
    setToken(token) {
      this.token = token;
      localStorage.setItem("token", token);
    },

    // LOAD PROFILE
    async fetchProfile() {
      const res = await getProfile();
      this.user = res.data.data || res.data.user || res.data;
    },

    async initialize() {
      if (!this.token) return;

      try {
        await this.fetchProfile();
      } catch (error) {
        this.user = null;
        this.token = null;
        localStorage.removeItem("token");
        throw error;
      }
    },

    // LOGOUT
    async logout() {
      if (this.token) {
        await logout();
      }

      this.user = null;
      this.token = null;

      localStorage.removeItem("token");
    },
  },
});
