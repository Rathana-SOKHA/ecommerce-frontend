<script setup>
import { ref, onMounted } from "vue";
import { useAuthStore } from "../../stores/auth";
import { updateProfile, changePassword } from "../../api/auth";
import MainLayout from "../../layouts/MainLayout.vue";
import CartPopup from "../../components/common/CartPopup.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const auth = useAuthStore();
const loading = ref(false);
const error = ref(null);

const showEditForm = ref(false);
const showPasswordForm = ref(false);

const editForm = ref({
  name: '',
  email: ''
});

const passwordForm = ref({
  current_password: '',
  password: '',
  password_confirmation: ''
});

const updating = ref(false);
const changingPassword = ref(false);
const passwordErrors = ref({});
const popup = ref(null);

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    await auth.fetchProfile();
    editForm.value.name = auth.user?.name || '';
    editForm.value.email = auth.user?.email || '';
  } catch (err) {
    error.value = err.message || t('profile.loadFailed');
    console.error(err);
  } finally {
    loading.value = false;
  }
});

const handleUpdateProfile = async () => {
  updating.value = true;
  try {
    await updateProfile(editForm.value);
    await auth.fetchProfile();
    showEditForm.value = false;
    popup.value?.show(t('profile.profileUpdated'), t('profile.profileUpdatedMsg'));
  } catch (err) {
    popup.value?.show(t('profile.updateFailed'), t('profile.updateFailedMsg'), 'error');
    console.error(err);
  } finally {
    updating.value = false;
  }
};

const handleChangePassword = async () => {
  passwordErrors.value = {};

  if (passwordForm.value.password !== passwordForm.value.password_confirmation) {
    passwordErrors.value.password_confirmation = 'Passwords do not match';
    return;
  }

  changingPassword.value = true;
  try {
    await changePassword(passwordForm.value);
    passwordForm.value = {
      current_password: '',
      password: '',
      password_confirmation: ''
    };
    showPasswordForm.value = false;
    popup.value?.show(t('profile.passwordChanged'), t('profile.passwordChangedMsg'));
  } catch (err) {
    const msg = err.response?.data?.message || 'Could not change password. Please try again.';
    popup.value?.show('Failed', msg, 'error');
    console.error(err);
  } finally {
    changingPassword.value = false;
  }
};
</script>

<template>
  <MainLayout>
    <div class="profile-page">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('profile.loadingProfile') }}</p>
      </div>

      <div v-else-if="error" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ error }}</p>
        <button @click="auth.fetchProfile()" class="btn btn-primary">{{ t('profile.retry') }}</button>
      </div>

      <div v-else>
        <div class="profile-header">
          <div class="avatar">{{ auth.user?.name?.charAt(0)?.toUpperCase() }}</div>
          <div>
            <h1>{{ auth.user?.name }}</h1>
            <p class="email">{{ auth.user?.email }}</p>
          </div>
        </div>

        <div class="profile-card">
          <div class="card-header">
            <h2>{{ t('profile.profileInfo') }}</h2>
            <button @click="showEditForm = !showEditForm" class="btn btn-outline btn-sm">
              {{ showEditForm ? t('profile.cancel') : t('profile.edit') }}
            </button>
          </div>

          <div v-if="!showEditForm" class="info-grid">
            <div class="info-item">
              <span class="label">{{ t('profile.fullName') }}</span>
              <span class="value">{{ auth.user?.name }}</span>
            </div>

            <div class="info-item">
              <span class="label">{{ t('profile.email') }}</span>
              <span class="value">{{ auth.user?.email }}</span>
            </div>

            <div class="info-item">
              <span class="label">{{ t('profile.role') }}</span>
              <span class="badge">{{ auth.user?.role }}</span>
            </div>
          </div>

          <form v-else @submit.prevent="handleUpdateProfile" class="edit-form">
            <div class="form-group">
              <label for="name">{{ t('profile.fullName') }}</label>
              <input
                id="name"
                v-model="editForm.name"
                type="text"
                :placeholder="t('auth.namePlaceholder')"
                required
                :disabled="updating"
              />
            </div>

            <div class="form-group">
              <label for="email">{{ t('profile.email') }}</label>
              <input
                id="email"
                v-model="editForm.email"
                type="email"
                :placeholder="t('auth.emailPlaceholder')"
                required
                :disabled="updating"
              />
            </div>

            <button type="submit" class="btn btn-primary" :disabled="updating">
              <span v-if="updating">{{ t('profile.updating') }}</span>
              <span v-else>{{ t('profile.saveChanges') }}</span>
            </button>
          </form>
        </div>

        <div class="profile-card">
          <div class="card-header">
            <h2>{{ t('profile.changePassword') }}</h2>
            <button @click="showPasswordForm = !showPasswordForm" class="btn btn-outline btn-sm">
              {{ showPasswordForm ? t('profile.cancel') : t('profile.change') }}
            </button>
          </div>

          <form v-if="showPasswordForm" @submit.prevent="handleChangePassword" class="edit-form">
            <div class="form-group">
              <label for="current_password">{{ t('profile.currentPassword') }}</label>
              <input
                id="current_password"
                v-model="passwordForm.current_password"
                type="password"
                :placeholder="t('profile.currentPasswordPlaceholder')"
                required
                :disabled="changingPassword"
              />
            </div>

            <div class="form-group">
              <label for="password">{{ t('profile.newPassword') }}</label>
              <input
                id="password"
                v-model="passwordForm.password"
                type="password"
                :placeholder="t('profile.newPasswordPlaceholder')"
                required
                minlength="8"
                :disabled="changingPassword"
              />
            </div>

            <div class="form-group">
              <label for="password_confirmation">{{ t('profile.confirmNewPassword') }}</label>
              <input
                id="password_confirmation"
                v-model="passwordForm.password_confirmation"
                type="password"
                :placeholder="t('profile.confirmPlaceholder')"
                required
                :disabled="changingPassword"
                :class="{ 'input-error': passwordErrors.password_confirmation }"
              />
              <span v-if="passwordErrors.password_confirmation" class="field-error">{{ passwordErrors.password_confirmation }}</span>
            </div>

            <button type="submit" class="btn btn-primary" :disabled="changingPassword">
              <span v-if="changingPassword">{{ t('profile.changing') }}</span>
              <span v-else>{{ t('profile.changePassword') }}</span>
            </button>
          </form>

          <p v-else class="info-text">{{ t('profile.changeHint') }}</p>
        </div>
      </div>

      <CartPopup ref="popup" />
    </div>
  </MainLayout>
</template>

<style scoped>
.profile-page {
  max-width: 600px;
  animation: fadeInPage 0.35s ease;
}

@keyframes fadeInPage {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 60px;
  color: var(--gray-500);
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

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 60px;
  color: var(--gray-500);
  text-align: center;
  background: white;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 32px;
}

.avatar {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 700;
  box-shadow: 0 8px 16px rgba(13, 148, 136, 0.18);
}

.profile-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: var(--gray-900);
}

.profile-header .email {
  color: var(--gray-500);
  font-size: 14px;
  margin-top: 4px;
}

.profile-card {
  background: white;
  padding: 28px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  transition: box-shadow 0.3s ease;
}

.profile-card:hover {
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.profile-card + .profile-card {
  margin-top: 20px;
}

.profile-card h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.card-header h2 {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  opacity: 0.6;
  cursor: not-allowed;
}

.form-group input.input-error {
  border-color: #dc2626;
}

.form-group input.input-error:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.12);
}

.field-error {
  font-size: 12px;
  color: #dc2626;
  font-weight: 500;
}

.info-text {
  font-size: 14px;
  color: var(--gray-500);
  text-align: center;
  padding: 20px 0;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.value {
  font-size: 15px;
  color: var(--gray-800);
  font-weight: 500;
}

.badge {
  display: inline-block;
  background: var(--teal-50);
  color: var(--teal-700);
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  width: fit-content;
  border: 1px solid var(--teal-200);
}
</style>
