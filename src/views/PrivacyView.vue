<script setup>
import MainLayout from "../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <MainLayout>
    <div class="legal-page">
      <div class="legal-card">
        <h1>{{ t('footer.privacyPolicy') }}</h1>
        <p class="last-updated">Last updated: June 2026</p>

        <section>
          <h2>Information We Collect</h2>
          <p>When you create an account or place an order, we collect your name, email address, phone number, and delivery address to process and fulfill your orders.</p>
        </section>

        <section>
          <h2>How We Use Your Information</h2>
          <p>We use your information solely to process orders, improve our service, and send you relevant updates about your purchases. We do not sell your personal data to third parties.</p>
        </section>

        <section>
          <h2>Data Protection</h2>
          <p>We implement industry-standard security measures to protect your personal information. All payment transactions are encrypted and processed securely.</p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>If you have any questions about this privacy policy, please <RouterLink to="/contact">contact us</RouterLink>.</p>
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
