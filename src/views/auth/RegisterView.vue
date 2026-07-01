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
</script>

<template>
  <MainLayout>
    <div class="auth-page">
      <div class="auth-card">
      <div class="auth-header">
        <h1>{{ t('auth.registerTitle') }}</h1>
        <p>{{ t('auth.registerDesc') }}</p>
      </div>

      <form @submit.prevent="handleRegister" class="auth-form">
        <div v-if="error" class="error-message">
          {{ error }}
        </div>          <div class="form-group">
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
          <label for="email">{{ t('auth.email') }}</label>            <input
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.emailPlaceholder')"
              required
              :disabled="loading"
            />
        </div>          <div class="form-group">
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
          </div>          <div class="form-group">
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

        <button type="submit" class="btn btn-primary btn-full" :disabled="loading">            <span v-if="loading">{{ t('auth.creatingAccount') }}</span>
            <span v-else>{{ t('auth.createAccount') }}</span>
        </button>
      </form>

      <p class="auth-footer">
        {{ t('auth.hasAccount') }}
        <RouterLink to="/login" class="link">{{ t('auth.signInLink') }}</RouterLink>
      </p>
      </div>
    </div>

    <div v-if="showSuccessModal" class="modal-backdrop">
      <div class="success-card" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <div class="success-icon">OK</div>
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

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 24, 39, 0.45);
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
  background: var(--teal-50);
  color: var(--teal-700);
  border: 1px solid var(--teal-200);
  font-size: 14px;
  font-weight: 800;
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
