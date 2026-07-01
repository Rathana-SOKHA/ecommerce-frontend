<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import MainLayout from "../../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref(null);

const redirectPath = () => {
  return typeof route.query.redirect === "string" ? route.query.redirect : "/";
};

const handleLogin = async () => {
  loading.value = true;
  error.value = null;
  try {
    await auth.login({
      email: email.value,
      password: password.value,
    });
    window.showToast(t('auth.loginSuccess'), 'success');
    router.push(redirectPath());
  } catch (err) {
    error.value = err.response?.data?.message || t('auth.loginFailed');
    window.showToast(error.value, 'error');
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <MainLayout>
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <h1>{{ t('auth.loginTitle') }}</h1>
          <p>{{ t('auth.loginDesc') }}</p>
        </div>

        <form @submit.prevent="handleLogin" class="auth-form">
          <div v-if="error" class="error-message">
            {{ error }}
          </div>

          <div class="form-group">
            <label for="email">{{ t('auth.email') }}</label>
            <input
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.emailPlaceholder')"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="password">{{ t('auth.password') }}</label>
            <input
              id="password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              :placeholder="t('auth.passwordPlaceholder')"
              required
              :disabled="loading"
            />
          </div>

          <button type="submit" class="btn btn-primary btn-full" :disabled="loading">
            <span v-if="loading">{{ t('auth.signingIn') }}</span>
            <span v-else>{{ t('auth.signIn') }}</span>
          </button>
        </form>

        <p class="auth-footer">
          {{ t('auth.noAccount') }}
          <RouterLink to="/register" class="link">{{ t('auth.createOne') }}</RouterLink>
        </p>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.auth-page {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  animation: fadeInUp 0.4s ease;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: white;
  padding: 40px;
  border-radius: 20px;
  border: 1px solid var(--gray-200);
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.06);
  transition: box-shadow 0.3s ease;
}

.auth-card:hover {
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.10);
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-header h1 {
  font-size: 26px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 8px;
}

.auth-header p {
  font-size: 14px;
  color: var(--gray-500);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.error-message {
  background: #fef2f2;
  color: #dc2626;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  border: 1px solid #fecaca;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: var(--gray-700);
}

.btn-full {
  width: 100%;
  justify-content: center;
  padding: 12px;
  font-size: 15px;
  margin-top: 4px;
}

.auth-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: var(--gray-500);
}

.link {
  color: var(--teal-600);
  font-weight: 600;
  transition: color 0.2s;
}

.link:hover {
  color: var(--teal-700);
}
</style>
