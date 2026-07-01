<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import MainLayout from "../../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const password_confirmation = ref("");
const loading = ref(false);
const error = ref(null);
const showSuccessModal = ref(false);

const handleRegister = async () => {
  loading.value = true;
  error.value = null;
  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      password_confirmation: password_confirmation.value,
    });
    showSuccessModal.value = true;
  } catch (err) {
    error.value = err.response?.data?.message || t('auth.registerFailed');
    window.showToast(error.value, 'error');
  } finally {
    loading.value = false;
  }
};

const continueToHome = () => {
  showSuccessModal.value = false;
  router.push("/");
};

const loginWithGoogle = () => {
  window.location.href = 'http://127.0.0.1:8000/api/auth/google';
};
</script>

<template>
  <MainLayout>
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <h1>{{ t('auth.registerTitle') }}</h1>
          <p>{{ t('auth.registerDesc') }}</p>
        </div>

        <!-- Google Sign Up -->
        <button class="google-btn" @click="loginWithGoogle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          <span>{{ t('auth.googleSignUp') }}</span>
        </button>

        <div class="divider">
          <span class="divider-text">{{ t('auth.or') }}</span>
        </div>

        <form @submit.prevent="handleRegister" class="auth-form">
          <div v-if="error" class="error-message">
            {{ error }}
          </div>

          <div class="form-group">
            <label for="name">{{ t('auth.fullName') }}</label>
            <input
              id="name"
              v-model="name"
              type="text"
              autocomplete="name"
              :placeholder="t('auth.namePlaceholder')"
              required
              :disabled="loading"
            />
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
              autocomplete="new-password"
              :placeholder="t('auth.passwordMin')"
              required
              minlength="8"
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="confirm">{{ t('auth.confirmPassword') }}</label>
            <input
              id="confirm"
              v-model="password_confirmation"
              type="password"
              autocomplete="new-password"
              :placeholder="t('auth.confirmPlaceholder')"
              required
              :disabled="loading"
            />
          </div>

          <button type="submit" class="btn btn-primary btn-full" :disabled="loading">
            <span v-if="loading">{{ t('auth.creatingAccount') }}</span>
            <span v-else>{{ t('auth.createAccount') }}</span>
          </button>
        </form>

        <p class="auth-footer">
          {{ t('auth.hasAccount') }}
          <RouterLink to="/login" class="link">{{ t('auth.signInLink') }}</RouterLink>
        </p>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal-backdrop">
      <div class="success-card" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <div class="success-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 id="success-title">{{ t('auth.accountCreated') }}</h2>
        <p>{{ t('auth.accountCreatedDesc') }}</p>
        <button class="btn btn-primary btn-full" @click="continueToHome">
          {{ t('auth.continue') }}
        </button>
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
  margin-bottom: 24px;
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

/* ─── Google Button ─── */

.google-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 12px;
  background: white;
  color: var(--gray-700);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.google-btn:hover {
  border-color: var(--gray-300);
  background: var(--gray-50);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.google-btn:active {
  transform: scale(0.98);
}

.google-btn svg {
  flex-shrink: 0;
}

/* ─── Divider ─── */

.divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 20px 0;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--gray-200);
}

.divider-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* ─── Form ─── */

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

.form-group input {
  padding: 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: white;
}

.form-group input:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}

.form-group input:disabled {
  background: var(--gray-50);
  cursor: not-allowed;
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

/* ─── Success Modal ─── */

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 24, 39, 0.45);
  backdrop-filter: blur(4px);
}

.success-card {
  width: 100%;
  max-width: 420px;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.15);
  animation: fadeInUp 0.4s ease;
}

.success-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ecfdf5;
  color: #059669;
}

.success-icon svg {
  width: 28px;
  height: 28px;
}

.success-card h2 {
  font-size: 22px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 10px;
}

.success-card p {
  font-size: 14px;
  color: var(--gray-500);
  margin-bottom: 24px;
}
</style>
