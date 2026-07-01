<script setup>
import MainLayout from "../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <MainLayout>
    <div class="legal-page">
      <div class="legal-card">
        <h1>{{ t('footer.termsOfService') }}</h1>
        <p class="last-updated">Last updated: June 2026</p>

        <section>
          <h2>Acceptance of Terms</h2>
          <p>By accessing and using FreshHarvest, you agree to be bound by these Terms of Service. If you do not agree, please do not use our service.</p>
        </section>

        <section>
          <h2>Orders &amp; Payment</h2>
          <p>All orders are subject to availability. We reserve the right to cancel any order. Payment is required at the time of purchase unless Cash on Delivery is selected.</p>
        </section>

        <section>
          <h2>Shipping &amp; Delivery</h2>
          <p>We deliver within 24-48 hours of order placement. Delivery times may vary based on your location and order volume.</p>
        </section>

        <section>
          <h2>Returns &amp; Refunds</h2>
          <p>If you are not satisfied with your purchase, contact us within 24 hours of delivery for a replacement or refund. FreshHarvest reserves the right to inspect returned items.</p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>For questions about these terms, please <RouterLink to="/contact">contact us</RouterLink>.</p>
        </section>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.legal-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
  animation: fadeInUp 0.4s ease;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.legal-card {
  background: white;
  border-radius: 16px;
  padding: 48px;
  border: 1px solid var(--gray-200);
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
}

h1 {
  font-size: 28px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.last-updated {
  font-size: 13px;
  color: var(--gray-500);
  margin-bottom: 32px;
}

section {
  margin-bottom: 28px;
}

h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--gray-800);
  margin-bottom: 8px;
}

p {
  font-size: 15px;
  line-height: 1.7;
  color: var(--gray-600);
}
</style>
