import api from "./axios";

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
