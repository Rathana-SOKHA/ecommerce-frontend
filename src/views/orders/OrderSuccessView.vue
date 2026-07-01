<script setup>
import { useRoute, useRouter } from "vue-router";
import { computed } from "vue";
import MainLayout from "../../layouts/MainLayout.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const orderId = route.query.orderId || null;
const paymentMethod = route.query.method || 'cod';
const hasReceipt = route.query.receipt === '1';

const paymentLabel = computed(() => {
  return paymentMethod === 'qr' ? t('orderSuccess.paymentQrValue') : t('orderSuccess.paymentValue');
});

const isQrPayment = computed(() => paymentMethod === 'qr');
</script>

<template>
  <MainLayout>
    <div class="page">
      <!-- SUCCESS CARD -->
      <div class="success-card">
        <!-- Animated checkmark -->
        <div class="checkmark-container">
          <div class="checkmark-circle">
            <svg class="checkmark-icon" viewBox="0 0 52 52" xmlns="http://www.w3.org/2000/svg">
              <circle class="checkmark-circle-path" cx="26" cy="26" r="25" fill="none" />
              <path class="checkmark-check" d="M14.1 27.2l7.1 7.2 16.7-16.8" fill="none" />
            </svg>
          </div>
        </div>

        <h1 class="success-title">🎉 {{ t('orderSuccess.title') }}</h1>
        <p class="success-subtitle">
          {{ t('orderSuccess.subtitle') }}
        </p>

        <!-- Order ID -->
        <div v-if="orderId" class="order-id-card">
          <span class="order-id-label">{{ t('orderSuccess.orderId') }}</span>
          <span class="order-id-value">#{{ orderId }}</span>
        </div>

        <!-- Delivery estimate -->
        <div class="info-card">
          <div class="info-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
            <div class="info-text">
              <span class="info-label">{{ t('orderSuccess.estimatedDelivery') }}</span>
              <span class="info-value">{{ t('orderSuccess.deliveryValue') }}</span>
            </div>
          </div>
          <div class="info-item">
            <svg v-if="isQrPayment" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <path d="M3 10h7M3 17h7" />
              <path d="M10 3v7M17 3v7M10 14v7M17 14v7" />
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div class="info-text">
              <span class="info-label">{{ t('orderSuccess.paymentMethod') }}</span>
              <span class="info-value">{{ paymentLabel }}</span>
            </div>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="action-buttons">
          <button v-if="orderId" class="btn btn-primary" @click="router.push(`/orders/${orderId}`)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {{ t('orderSuccess.viewOrderDetails') }}
          </button>
          <button class="btn btn-outline" @click="router.push('/orders')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            {{ t('orderSuccess.myOrders') }}
          </button>
          <button class="btn btn-ghost" @click="router.push('/products')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {{ t('orderSuccess.continueShopping') }}
          </button>
        </div>

        <!-- QR payment status -->
        <div v-if="isQrPayment">
          <!-- Receipt uploaded successfully -->
          <p v-if="hasReceipt" class="receipt-uploaded-note">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {{ t('orderSuccess.receiptUploadedNote') }}
          </p>
          <!-- No receipt yet -->
          <p v-else class="pending-note">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            {{ t('orderSuccess.qrPendingNote') }}
          </p>
        </div>

        <!-- Footer note -->
        <p class="footer-note">
          {{ t('orderSuccess.footerNote') }}
        </p>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.page {
  width: 100%;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  animation: fadeInPage 0.35s ease;
}

@keyframes fadeInPage {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.success-card {
  background: white;
  border-radius: 20px;
  border: 1px solid var(--gray-200);
  padding: 48px 40px;
  max-width: 520px;
  width: 100%;
  text-align: center;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  animation: cardAppear 0.5s ease both;
}

@keyframes cardAppear {
  from { opacity: 0; transform: translateY(30px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ─── Checkmark Animation ─── */

.checkmark-container {
  margin-bottom: 28px;
  display: flex;
  justify-content: center;
}

.checkmark-circle {
  width: 80px;
  height: 80px;
  position: relative;
}

.checkmark-icon {
  width: 80px;
  height: 80px;
}

.checkmark-circle-path {
  stroke: var(--emerald-500);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 166;
  stroke-dashoffset: 166;
  animation: circleDraw 0.6s ease forwards 0.15s;
}

.checkmark-check {
  stroke: var(--emerald-500);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 48;
  stroke-dashoffset: 48;
  animation: checkDraw 0.35s ease forwards 0.6s;
}

@keyframes circleDraw {
  to { stroke-dashoffset: 0; }
}

@keyframes checkDraw {
  to { stroke-dashoffset: 0; }
}

/* ─── Text ─── */

.success-title {
  font-size: 26px;
  font-weight: 800;
  color: var(--gray-900);
  margin-bottom: 10px;
  letter-spacing: -0.5px;
}

.success-subtitle {
  font-size: 15px;
  color: var(--gray-500);
  line-height: 1.6;
  margin-bottom: 32px;
}

/* ─── Order ID Card ─── */

.order-id-card {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 28px;
  background: var(--teal-50);
  border: 1px solid var(--teal-200);
  border-radius: 12px;
  margin-bottom: 24px;
}

.order-id-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--teal-600);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.order-id-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--teal-800);
  letter-spacing: 0.5px;
}

/* ─── Info Card ─── */

.info-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  background: var(--gray-50);
  border-radius: 14px;
  border: 1px solid var(--gray-200);
  margin-bottom: 32px;
  text-align: left;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 14px;
}

.info-item svg {
  color: var(--teal-500);
  flex-shrink: 0;
}

.info-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
}

/* ─── Action Buttons ─── */

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.action-buttons .btn {
  width: 100%;
  padding: 14px 20px;
  font-size: 15px;
  border-radius: 12px;
}

/* ─── Pending Note ─── */

.pending-note {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #d97706;
  background: #fffbeb;
  border: 1px solid #fde68a;
  padding: 10px 16px;
  border-radius: 10px;
  margin-bottom: 20px;
  text-align: left;
  font-weight: 500;
}

.pending-note svg {
  flex-shrink: 0;
  color: #f59e0b;
}

/* ─── Receipt Uploaded Note ─── */

.receipt-uploaded-note {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #059669;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  padding: 10px 16px;
  border-radius: 10px;
  margin-bottom: 20px;
  text-align: left;
  font-weight: 500;
}

.receipt-uploaded-note svg {
  flex-shrink: 0;
  color: #10b981;
}

/* ─── Footer Note ─── */

.footer-note {
  font-size: 13px;
  color: var(--gray-400);
  line-height: 1.5;
}

/* ─── Responsive ─── */

@media (max-width: 576px) {
  .success-card {
    padding: 32px 24px;
  }

  .success-title {
    font-size: 22px;
  }

  .checkmark-circle,
  .checkmark-icon {
    width: 64px;
    height: 64px;
  }
}
</style>
