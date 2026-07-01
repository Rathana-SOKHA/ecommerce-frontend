import api from "./axios";
import { defineStore } from 'pinia'

// Login
export const login = (data) => {
  return api.post("/login", data);
};

// Register
export const register = (data) => {
  return api.post("/register", data);
};

// Profile
export const getProfile = () => {
  return api.get("/profile");
};

// Logout
export const logout = () => {
  return api.post("/logout");
};

// Update Profile
export const updateProfile = (data) => {
  return api.put("/profile", data);
};

// Change Password
export const changePassword = (data) => {
  return api.put("/change-password", data);
};

// Update Avatar
export const updateAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  // Laravel requires _method=PUT for PUT requests with FormData
  formData.append("_method", "PUT");
  return api.post("/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: null
  }),

  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('token', token)
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
    }
  }
})