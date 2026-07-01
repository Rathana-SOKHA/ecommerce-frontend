<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import MainLayout from "../../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const error = ref(null);

onMounted(() => {
  const token = route.query.token;
  const redirect = route.query.redirect || "/";

  if (token) {
    // Save token first
    auth.setToken(token);

    // Try to fetch profile, but don't block on failure
    auth.fetchProfile()
      .then(() => {
        window.showToast?.(t("auth.loginSuccess"), "success");
        router.push(redirect);
      })
      .catch(() => {
        // Token is saved — profile will be fetched on next page load
        window.showToast?.(t("auth.loginSuccess"), "success");
        router.push(redirect);
      });
  } else {
    error.value = t("auth.googleCallbackError");
    window.showToast?.(error.value, "error");
    setTimeout(() => router.push("/login"), 2000);
  }
});
</script>

<template>
  <MainLayout>
    <div class="callback-page">
      <div v-if="!error" class="callback-content">
        <div class="spinner"></div>
        <p>{{ t("auth.signingIn") }}</p>
      </div>
      <div v-else class="callback-content error">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ error }}</p>
        <p class="redirect-hint">{{ t("auth.redirecting") }}</p>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.callback-page {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.callback-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: var(--gray-500);
  font-size: 15px;
  text-align: center;
}

.callback-content.error {
  color: #dc2626;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--teal-600);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.redirect-hint {
  font-size: 13px;
  color: var(--gray-400);
}
</style>
