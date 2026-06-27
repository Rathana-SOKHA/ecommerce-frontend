<script setup>
import Navbar from "../components/common/Navbar.vue";
import Footer from "../components/common/Footer.vue";
</script>

<template>
  <div class="layout">
    <Navbar />

    <main class="main-content">
      <slot />
    </main>

    <Footer />
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--gray-50);
}

.main-content {
  flex: 1;
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 32px 100px;
}

@media (max-width: 1400px) {
  .main-content {
    padding: 32px 60px;
  }
}

@media (max-width: 992px) {
  .main-content {
    padding: 28px 32px;
  }
}

@media (max-width: 576px) {
  .main-content {
    padding: 24px 20px;
  }
}
</style>
