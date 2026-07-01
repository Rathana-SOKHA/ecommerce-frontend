<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const visible = ref(false);
const scrollThreshold = 300;

let ticking = false;

const handleScroll = () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      visible.value = window.scrollY > scrollThreshold;
      ticking = false;
    });
    ticking = true;
  }
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<template>
  <Transition name="scroll-fade">
    <button
      v-if="visible"
      class="scroll-to-top"
      @click="scrollToTop"
      aria-label="Scroll to top"
      title="Back to top"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M18 15l-6-6-6 6" />
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.scroll-to-top {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.35);
  transition: all 0.25s ease;
}

.scroll-to-top:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.45);
}

.scroll-to-top:active {
  transform: translateY(-1px) scale(0.97);
}

.scroll-fade-enter-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.scroll-fade-leave-active {
  transition: all 0.2s ease;
}

.scroll-fade-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.85);
}

.scroll-fade-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.85);
}

@media (max-width: 576px) {
  .scroll-to-top {
    bottom: 20px;
    right: 20px;
    width: 40px;
    height: 40px;
  }
}
</style>
