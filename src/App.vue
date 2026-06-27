<template>
  <router-view></router-view>
  <ToastContainer ref="toastContainer" />
</template>

<script setup>
import { ref, onMounted } from "vue";
import "./styles/global.css";
import ToastContainer from "./components/common/ToastContainer.vue";
import { useAuthStore } from "./stores/auth";

const toastContainer = ref(null);
const auth = useAuthStore();

onMounted(() => {
  // Make toast available globally
  window.showToast = (message, type = 'success', duration = 3000) => {
    toastContainer.value?.addToast(message, type, duration);
  };

  auth.initialize().catch(() => {
    window.showToast?.("Your session expired. Please login again.", "warning");
  });
});
</script>
