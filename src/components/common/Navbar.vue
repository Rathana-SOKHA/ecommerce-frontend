<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import { useCartStore } from "../../stores/cart";
import { useWishlistStore } from "../../stores/wishlist";

import { useI18n } from "vue-i18n";

const { locale, t } = useI18n();

const isKhmer = computed(() => locale.value === 'km');

const toggleLanguage = (lang) => {
  locale.value = lang;
  localStorage.setItem("language", lang);
  langDropdownOpen.value = false;
};

const auth = useAuthStore();
const cart = useCartStore();
const wishlist = useWishlistStore();
const router = useRouter();

const mobileMenuOpen = ref(false);
const profileDropdownOpen = ref(false);
const langDropdownOpen = ref(false);
const confirmingLogout = ref(false);

const cartCount = computed(() => cart.count);
const wishlistCount = computed(() => wishlist.count);

// Get user avatar from multiple possible backend field names
const userAvatar = computed(() => {
  return auth.user?.avatar || auth.user?.profile_image || auth.user?.picture || auth.user?.avatar_url || null;
});

// Track broken image state for fallback
const avatarError = ref(false);

const onAvatarError = () => {
  avatarError.value = true;
};

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value;
};

const toggleDropdown = () => {
  profileDropdownOpen.value = !profileDropdownOpen.value;
};

const closeDropdown = () => {
  profileDropdownOpen.value = false;
};

const requestLogout = () => {
  confirmingLogout.value = true;
  profileDropdownOpen.value = false;
};

const cancelLogout = () => {
  confirmingLogout.value = false;
};

const handleLogout = async () => {
  try {
    await auth.logout();
    cart.items = [];
    wishlist.items = [];
    mobileMenuOpen.value = false;
    router.push("/login");
    window.showToast?.(t('navbar.loggedOut'), "success");
  } catch (error) {
    console.error("Failed to logout:", error);
    window.showToast?.(t('navbar.failedLogout'), "error");
  } finally {
    confirmingLogout.value = false;
  }
};

const handleClickOutside = (e) => {
  if (langDropdownOpen.value) {
    const el = document.querySelector('.lang-dropdown');
    if (el && !el.contains(e.target)) {
      langDropdownOpen.value = false;
    }
  }
};

onMounted(async () => {
  document.addEventListener('click', handleClickOutside);
  if (auth.isLoggedIn) {
    try {
      await cart.fetchCart();
      await wishlist.fetchWishlist();
    } catch (error) {
      console.error("Failed to fetch cart/wishlist:", error);
    }
  }
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
  <header class="navbar">
    <div class="container">
      <RouterLink to="/" class="logo">FreshHarvest</RouterLink>

      <nav class="nav-menu" :class="{ 'mobile-open': mobileMenuOpen }">
        <RouterLink to="/" class="nav-link" @click="mobileMenuOpen = false"
          >{{ t('navbar.home') }}</RouterLink
        >
        <RouterLink
          to="/products"
          class="nav-link"
          @click="mobileMenuOpen = false"
          >{{ t('navbar.products') }}</RouterLink
        >
        <RouterLink to="/about" class="nav-link" @click="mobileMenuOpen = false"
          >{{ t('navbar.about') }}</RouterLink
        >
        <RouterLink
          to="/contact"
          class="nav-link"
          @click="mobileMenuOpen = false"
          >{{ t('navbar.contact') }}</RouterLink
        >
        <RouterLink
          v-if="auth.isLoggedIn"
          to="/orders"
          class="nav-link"
          @click="mobileMenuOpen = false"
        >
          {{ t('navbar.orders') }}
        </RouterLink>

        <div v-if="!auth.isLoggedIn" class="auth-buttons mobile-auth">
          <RouterLink
            to="/login"
            class="btn btn-ghost"
            @click="mobileMenuOpen = false"
            >{{ t('navbar.login') }}</RouterLink
          >
          <RouterLink
            to="/register"
            class="btn btn-primary"
            @click="mobileMenuOpen = false"
            >{{ t('navbar.register') }}</RouterLink
          >
        </div>

        <div v-else class="auth-buttons mobile-auth">
          <RouterLink
            to="/profile"
            class="btn btn-ghost"
            @click="mobileMenuOpen = false"
          >
            <span class="mobile-avatar">
              <img
                v-if="userAvatar && !avatarError"
                :src="userAvatar"
                alt="Avatar"
                class="avatar-img"
                @error="onAvatarError"
              />
              <span v-else>{{ auth.user?.name?.charAt(0)?.toUpperCase() || "P" }}</span>
            </span>
            {{ t('navbar.profile') }}
          </RouterLink>
          <button @click="requestLogout" class="btn btn-outline">{{ t('navbar.logout') }}</button>
        </div>
      </nav>

      <div class="nav-actions">
        <div class="icon-actions">
          <RouterLink
            to="/wishlist"
            class="nav-icon-link"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8Z"
              />
            </svg>
            <span v-if="wishlistCount > 0" class="icon-badge">{{
              wishlistCount
            }}</span>
          </RouterLink>

          <RouterLink
            to="/cart"
            class="nav-icon-link"
            title="Cart"
            aria-label="Cart"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path
                d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"
              />
            </svg>
            <span v-if="cartCount > 0" class="icon-badge">{{ cartCount }}</span>
          </RouterLink>
        </div>

        <div class="lang-dropdown" @click.stop>
          <button class="lang-selector" @click="langDropdownOpen = !langDropdownOpen" type="button" :title="t('navbar.switchLang')">
            <span class="lang-flag">{{ isKhmer ? '🇰🇭' : '🇺🇸' }}</span>
            <span class="lang-code">{{ isKhmer ? 'KH' : 'EN' }}</span>
            <svg class="lang-chevron" :class="{ rotated: langDropdownOpen }" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <Transition name="lang-drop">
            <div v-if="langDropdownOpen" class="lang-menu">
              <button class="lang-option" :class="{ active: !isKhmer }" @click="toggleLanguage('en')">
                <span class="lang-flag">🇺🇸</span>
                <span class="lang-name">English</span>
                <svg v-if="!isKhmer" class="lang-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </button>
              <button class="lang-option" :class="{ active: isKhmer }" @click="toggleLanguage('km')">
                <span class="lang-flag">🇰🇭</span>
                <span class="lang-name">ភាសាខ្មែរ</span>
                <svg v-if="isKhmer" class="lang-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </button>
            </div>
          </Transition>
        </div>

        <div v-if="!auth.isLoggedIn" class="auth-buttons desktop-auth">
          <RouterLink to="/login" class="btn btn-ghost">{{ t('navbar.login') }}</RouterLink>
          <RouterLink to="/register" class="btn btn-primary"
            >{{ t('navbar.register') }}</RouterLink
          >
        </div>

        <div v-else class="auth-buttons desktop-auth">
          <div class="profile-dropdown">
            <button class="user-info" @click="toggleDropdown" type="button">
              <span class="user-avatar">
                <img
                  v-if="userAvatar && !avatarError"
                  :src="userAvatar"
                  alt="Avatar"
                  class="avatar-img"
                  @error="onAvatarError"
                />
                <span v-else class="avatar-letter">{{
                  auth.user?.name?.charAt(0)?.toUpperCase() || "P"
                }}</span>
              </span>
              <span class="user-name">{{ auth.user?.name || "Profile" }}</span>
              <svg
                class="chevron"
                :class="{ rotated: profileDropdownOpen }"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <Transition name="dropdown">
              <div v-if="profileDropdownOpen" class="dropdown-menu">
                <RouterLink
                  to="/profile"
                  class="dropdown-item"
                  @click="closeDropdown"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  {{ t('navbar.viewProfile') }}
                </RouterLink>
                <button
                  class="dropdown-item dropdown-item-danger"
                  @click="requestLogout"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  {{ t('navbar.logout') }}
                </button>
              </div>
            </Transition>
          </div>
        </div>

        <button
          class="mobile-toggle"
          @click="toggleMobileMenu"
          aria-label="Toggle menu"
        >
          <svg
            v-if="!mobileMenuOpen"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
          <svg
            v-else
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="popup">
      <div
        v-if="confirmingLogout"
        class="confirm-overlay"
        @click.self="cancelLogout"
      >
        <div class="confirm-card">
          <div class="confirm-icon">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </div>
          <h3 class="confirm-title">{{ t('navbar.confirmLogoutTitle') }}</h3>
          <p class="confirm-message">{{ t('navbar.confirmLogoutMessage') }}</p>
          <div class="confirm-actions">
            <button class="confirm-btn cancel" @click="cancelLogout">
              {{ t('navbar.cancel') }}
            </button>
            <button class="confirm-btn confirm" @click="handleLogout">
              {{ t('navbar.yesLogout') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.navbar {
  background: rgba(15, 23, 42, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: box-shadow 0.3s ease;
}

.navbar.scrolled {
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.2);
}

.container {
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 0 100px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
}

@media (max-width: 1400px) {
  .container {
    padding: 0 60px;
  }
}

@media (max-width: 992px) {
  .container {
    padding: 0 32px;
  }
}

@media (max-width: 576px) {
  .container {
    padding: 0 20px;
  }
}

.logo {
  font-size: 22px;
  font-weight: 800;
  color: white;
  letter-spacing: -0.5px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #14b8a6;
  display: inline-block;
  box-shadow: 0 0 8px rgba(20, 184, 166, 0.6);
}

.nav-menu {
  display: flex;
  gap: 4px;
}

.nav-link {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
}

.nav-link:hover {
  color: white;
  background: rgba(255, 255, 255, 0.08);
}

.nav-link.router-link-active {
  color: #5eead4;
  background: rgba(45, 212, 191, 0.1);
  font-weight: 600;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.icon-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-icon-link {
  position: relative;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  color: rgba(255, 255, 255, 0.7);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.06);
  transition: all 0.2s ease;
}

.nav-icon-link:hover,
.nav-icon-link.router-link-active {
  color: white;
  border-color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.icon-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  border: 2px solid white;
  font-size: 10px;
  font-weight: 800;
  line-height: 14px;
  text-align: center;
}

.auth-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
}

.desktop-auth {
  display: flex;
}

.mobile-auth {
  display: none;
  flex-direction: column;
  width: 100%;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.mobile-auth .btn {
  width: 100%;
  justify-content: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  font-family: inherit;
  transition:
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.14);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.user-info .chevron {
  color: #5eead4;
  transition: transform 0.2s ease;
}

.user-info .chevron.rotated {
  transform: rotate(180deg);
}

.profile-dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 200px;
  background: #1e293b;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 6px;
  z-index: 1001;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s ease;
}

.dropdown-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

.dropdown-item-danger {
  color: #dc2626;
}

.dropdown-item-danger:hover {
  background: #fef2f2;
  color: #dc2626;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.confirm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.confirm-card {
  background: white;
  border-radius: 16px;
  padding: 32px 36px;
  max-width: 360px;
  width: 90%;
  text-align: center;
  box-shadow: 0 24px 50px rgba(15, 23, 42, 0.18);
}

.confirm-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #fef2f2;
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.confirm-title {
  font-size: 18px;
  font-weight: 800;
  color: var(--gray-800);
  margin: 0 0 6px;
}

.confirm-message {
  font-size: 14px;
  color: var(--gray-500);
  margin: 0 0 24px;
}

.confirm-actions {
  display: flex;
  gap: 10px;
}

.confirm-btn {
  flex: 1;
  padding: 11px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  border: none;
  font-family: inherit;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.confirm-btn:hover {
  transform: translateY(-1px);
}

.confirm-btn.cancel {
  background: var(--gray-100);
  color: var(--gray-700);
}

.confirm-btn.cancel:hover {
  background: var(--gray-200);
}

.confirm-btn.confirm {
  background: #dc2626;
  color: white;
}

.confirm-btn.confirm:hover {
  box-shadow: 0 6px 16px rgba(220, 38, 38, 0.25);
}

.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.2s ease;
}

.popup-enter-active .confirm-card,
.popup-leave-active .confirm-card {
  transition: transform 0.2s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}

.popup-enter-from .confirm-card,
.popup-leave-to .confirm-card {
  transform: scale(0.92);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.user-avatar:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25);
}

.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-letter {
  color: white;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
  color: white;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mobile-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  overflow: hidden;
}

.lang-dropdown {
  position: relative;
}

.lang-selector {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px 6px 10px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  cursor: pointer;
  font-family: inherit;
  color: rgba(255, 255, 255, 0.85);
  transition: all 0.2s ease;
}

.lang-selector:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 12px rgba(45, 212, 191, 0.12);
  transform: translateY(-1px);
}

.lang-flag {
  font-size: 14px;
  line-height: 1;
}

.lang-code {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.lang-chevron {
  color: rgba(255, 255, 255, 0.5);
  transition: transform 0.25s ease;
  flex-shrink: 0;
}

.lang-chevron.rotated {
  transform: rotate(180deg);
}

.lang-selector:hover .lang-chevron {
  color: #5eead4;
}

.lang-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  background: #1e293b;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 6px;
  z-index: 1001;
}

.lang-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s ease;
  text-align: left;
}

.lang-option:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

.lang-option.active {
  color: #5eead4;
  background: rgba(45, 212, 191, 0.1);
  font-weight: 600;
}

.lang-option .lang-flag {
  font-size: 16px;
}

.lang-name {
  flex: 1;
}

.lang-check {
  color: #5eead4;
  flex-shrink: 0;
}

.lang-drop-enter-active,
.lang-drop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.lang-drop-enter-from,
.lang-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.mobile-toggle {
  display: none;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  padding: 8px;
  border-radius: var(--radius-sm);
  transition: all 0.2s;
}

.mobile-toggle:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

/* Override global btn-ghost for dark navbar */
.btn-ghost {
  color: rgba(255, 255, 255, 0.8);
}

.btn-ghost:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

@media (max-width: 900px) {
  .nav-menu {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    background: rgba(15, 23, 42, 0.98);
    backdrop-filter: blur(16px);
    flex-direction: column;
    padding: 16px;
    gap: 4px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    transform: translateY(-120%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2);
  }

  .nav-menu.mobile-open {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
  }

  .nav-link {
    padding: 12px 16px;
    border-radius: var(--radius-sm);
    width: 100%;
    font-size: 15px;
  }

  .nav-link:active {
    background: rgba(45, 212, 191, 0.1);
  }

  .desktop-auth {
    display: none;
  }

  .mobile-auth {
    display: flex;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mobile-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nav-actions {
    gap: 8px;
  }

  .icon-actions {
    gap: 4px;
  }

  .nav-icon-link {
    width: 38px;
    height: 38px;
    border-radius: var(--radius-sm);
  }
}
</style>
