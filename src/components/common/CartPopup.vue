<template>
  <Teleport to="body">
    <Transition name="popup">
      <div v-if="visible" class="popup-overlay" @click.self="close">
        <div class="popup-card">
          <div class="popup-icon" :class="typeClass">
            <svg v-if="type === 'success'" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <svg v-else width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </div>
          <h3 class="popup-title">{{ title }}</h3>
          <p class="popup-message">{{ message }}</p>
          <button class="popup-btn" @click="close">OK</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed } from "vue";

const visible = ref(false);
const title = ref("");
const message = ref("");
const type = ref("success");
let resolveClose = null;

const show = (t, m, popupType = "success") => {
  title.value = t;
  message.value = m;
  type.value = popupType;
  visible.value = true;
  return new Promise((resolve) => {
    resolveClose = resolve;
  });
};

const close = () => {
  visible.value = false;
  if (resolveClose) {
    resolveClose();
    resolveClose = null;
  }
};

const typeClass = computed(() => type.value === "error" ? "icon-error" : "icon-success");

defineExpose({ show, close });
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.popup-card {
  background: white;
  border-radius: 16px;
  padding: 36px 40px;
  max-width: 380px;
  width: 90%;
  text-align: center;
  box-shadow: 0 24px 50px rgba(15, 23, 42, 0.18);
}

.popup-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.icon-success {
  background: #d1fae5;
  color: #059669;
}

.icon-error {
  background: #fee2e2;
  color: #dc2626;
}

.popup-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--gray-800);
  margin: 0 0 8px;
}

.popup-message {
  font-size: 14px;
  color: var(--gray-500);
  margin: 0 0 24px;
  line-height: 1.5;
}

.popup-btn {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.popup-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(5, 150, 105, 0.25);
}

.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.25s ease;
}

.popup-enter-active .popup-card,
.popup-leave-active .popup-card {
  transition: transform 0.25s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}

.popup-enter-from .popup-card,
.popup-leave-to .popup-card {
  transform: scale(0.92);
}
</style>
