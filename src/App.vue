<template>
  <router-view></router-view>
  <ToastContainer ref="toastContainer" />
  <ScrollToTop />
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import "./styles/global.css";
import ToastContainer from "./components/common/ToastContainer.vue";
import ScrollToTop from "./components/common/ScrollToTop.vue";
import { useAuthStore } from "./stores/auth";

const toastContainer = ref(null);
const auth = useAuthStore();
const { t } = useI18n();

onMounted(() => {
  // Make toast available globally
  window.showToast = (message, type = 'success', duration = 3000) => {
    toastContainer.value?.addToast(message, type, duration);
  };

  auth.initialize().catch(() => {
    window.showToast?.(t('toast.sessionExpired'), "warning");
  });
  
});
</script>
