<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { useCartStore } from "../../stores/cart";
import { useAuthStore } from "../../stores/auth";
import { checkout } from "../../api/checkout";
import { checkPaymentStatus } from "../../api/payment";
import { createLocalOrder } from "../../utils/localOrders";
import { useI18n } from "vue-i18n";
import qrCodeImage from "../../assets/qr.png";

const { t } = useI18n();
const router = useRouter();
const cart = useCartStore();
const auth = useAuthStore();

const loading = ref(false);
const processing = ref(false);
const error = ref(null);
const loadError = ref(null);

const showQrModal = ref(false);
const qrCodeUrl = ref('');
const qrPaymentRef = ref('');
const pollingPayment = ref(false);
const paymentConfirmed = ref(false);
let pollInterval = null;

const formData = ref({
  full_name: auth.user?.name || '',
  phone: '',
  address: '',
  city: '',
  payment_method: 'cod',
});

const cartTotal = computed(() => {
  return cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
});

const shippingCost = computed(() => {
  return cartTotal.value > 50 ? 0 : 5;
});

const totalAmount = computed(() => {
  return cartTotal.value + shippingCost.value;
});

const totalItems = computed(() => {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
});

const requiredFields = [
  "full_name",
  "phone",
  "address",
  "city",
];

const validateForm = () => {
  const missingField = requiredFields.find((field) => !String(formData.value[field]).trim());
  if (missingField) {
    error.value = t('checkout.validationError');
    window.showToast?.(error.value, "warning");
    return false;
  }

  return true;
};

const handlePlaceOrder = async () => {
  if (cart.items.length === 0) {
    router.push('/cart');
    return;
  }

  if (!validateForm()) return;

  processing.value = true;
  error.value = null;

  try {
    const payload = {
      ...formData.value,
      email: auth.user?.email,
      shipping_address: {
        full_name: formData.value.full_name,
        phone: formData.value.phone,
        address: formData.value.address,
        city: formData.value.city,
      },
      subtotal: cartTotal.value,
      shipping_cost: shippingCost.value,
      total_amount: totalAmount.value,
    };

    let order, isLocalOrder = false;
    try {
      const response = await checkout(payload);
      order = response.data.data || response.data.order || response.data;
    } catch (err) {
      // Backend unavailable (network error, 404, 500+) — save locally
      if (!err.response || err.response.status === 404 || err.response.status >= 500) {
        console.log('Backend not available — creating local order');
        order = createLocalOrder(formData.value, cart.items, totalAmount.value);
        isLocalOrder = true;
      } else {
        throw err; // Real backend error (e.g. 400, 401, 422)
      }
    }

    // Also save locally so orders appear even if the /orders API endpoint is missing or returns 404
    if (order && !isLocalOrder) {
      const orderId = order?.id || order?._id;
      try {
        createLocalOrder(formData.value, cart.items, totalAmount.value, orderId);
      } catch {
        // Silently ignore
      }
    }

    // Refresh cart silently — don't block success if backend is temporarily down
    try {
      await cart.fetchCart();
    } catch {
      // Cart can be refreshed on next page load
    }

    const orderId = order?.id || order?._id;

    // QR payment flow: show QR code for scanning
    if (formData.value.payment_method === 'qr') {
      qrPaymentRef.value = orderId || '';
      qrCodeUrl.value = qrCodeImage;
      showQrModal.value = true;
      startPolling();
      return;
    }

    // COD flow: go straight to success
    if (orderId) {
      router.push(`/order-success?orderId=${orderId}&method=cod`);
    } else {
      router.push("/order-success?method=cod");
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to place order';
    window.showToast?.(error.value, "error");
  } finally {
    processing.value = false;
  }
};

const startPolling = () => {
  stopPolling();
  pollInterval = setInterval(async () => {
    if (!qrPaymentRef.value || paymentConfirmed.value) return;
    try {
      const res = await checkPaymentStatus(qrPaymentRef.value);
      const status = res.data?.status || res.data?.payment_status || '';
      if (status === 'paid' || status === 'completed' || status === 'confirmed') {
        paymentConfirmed.value = true;
        stopPolling();
        showQrModal.value = false;
        window.showToast?.(t('checkout.qrPaymentConfirmed'), 'success');
        router.push(`/order-success?orderId=${qrPaymentRef.value}&method=qr&paid=1`);
      }
    } catch (err) {
      // Silently retry on next interval
    }
  }, 5000);
};

const stopPolling = () => {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
};

const handleQrPaid = async () => {
  pollingPayment.value = true;
  try {
    if (qrPaymentRef.value) {
      await checkPaymentStatus(qrPaymentRef.value);
    }
    stopPolling();
    showQrModal.value = false;
    router.push(`/order-success?orderId=${qrPaymentRef.value}&method=qr`);
  } catch (err) {
    window.showToast?.(err.response?.data?.message || t('checkout.qrConfirmFailed'), "error");
  } finally {
    pollingPayment.value = false;
  }
};

const handleQrLater = () => {
  stopPolling();
  showQrModal.value = false;
  router.push(`/order-success?orderId=${qrPaymentRef.value}&method=qr`);
};

onUnmounted(() => {
  stopPolling();
});

onMounted(async () => {
  loading.value = true;
  let cartFetchFailed = false;
  try {
    if (!auth.user) {
      await auth.fetchProfile();
      formData.value.full_name = auth.user?.name || '';
    }

    try {
      await cart.fetchCart();
    } catch {
      // Cart API may be unavailable — allow checkout anyway
      cartFetchFailed = true;
    }
    
    // Only redirect to cart if we successfully determined the cart is empty
    // If fetchCart failed, items may still be in the local Pinia store from prior actions
    if (!cartFetchFailed && cart.items.length === 0) {
      router.push('/cart');
    }
  } catch (err) {
    loadError.value = err.message || 'Failed to load';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">{{ t('checkout.title') }}</h1>
        <p class="page-subtitle">{{ t('checkout.subtitle') }}</p>
      </div>

      <!-- LOADING STATE -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('checkout.loadingCheckout') }}</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="loadError" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ loadError }}</p>
        <button @click="router.push('/cart')" class="btn btn-primary">{{ t('checkout.backToCartBtn') }}</button>
      </div>

      <!-- CHECKOUT FORM -->
      <form v-else class="checkout-grid" @submit.prevent="handlePlaceOrder">
        <div class="checkout-form">
          <div v-if="error" class="checkout-error">
            {{ error }}
          </div>

          <section class="form-section">
            <h2 class="section-title">{{ t('checkout.deliveryDetails') }}</h2>
            <p class="form-hint">{{ t('checkout.formHint') }}</p>
            
            <div class="form-grid">
              <div class="form-group">
                <label for="full_name">{{ t('checkout.fullName') }}</label>
                <input
                  id="full_name"
                  v-model="formData.full_name"
                  type="text"
                  :placeholder="t('checkout.namePlaceholder')"
                  required
                />
              </div>

              <div class="form-group">
                <label for="phone">{{ t('checkout.phoneNumber') }}</label>
                <input
                  id="phone"
                  v-model="formData.phone"
                  type="tel"
                  :placeholder="t('checkout.phonePlaceholder')"
                  required
                />
              </div>

              <div class="form-group full-width">
                <label for="address">{{ t('checkout.deliveryAddress') }}</label>
                <input
                  id="address"
                  v-model="formData.address"
                  type="text"
                  :placeholder="t('checkout.addressPlaceholder')"
                  required
                />
              </div>

              <div class="form-group">
                <label for="city">{{ t('checkout.cityProvince') }}</label>
                <input
                  id="city"
                  v-model="formData.city"
                  type="text"
                  :placeholder="t('checkout.cityPlaceholder')"
                  required
                />
              </div>

              <div class="form-group email-display">
                <label>{{ t('checkout.email') }}</label>
                <div class="email-readonly">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span>{{ auth.user?.email || t('checkout.email') }}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="form-section">
            <h2 class="section-title">{{ t('checkout.paymentMethod') }}</h2>
            
            <div class="payment-options">
              <label class="payment-option" :class="{ active: formData.payment_method === 'cod' }">
                <input type="radio" v-model="formData.payment_method" value="cod" />
                <div class="option-content">
                  <span class="option-title">{{ t('checkout.cod') }}</span>
                  <span class="option-desc">{{ t('checkout.codDesc') }}</span>
                </div>
              </label>

              <label class="payment-option" :class="{ active: formData.payment_method === 'qr' }">
                <input type="radio" v-model="formData.payment_method" value="qr" />
                <div class="option-content">
                  <span class="option-title">{{ t('checkout.qr') }}</span>
                  <span class="option-desc">{{ t('checkout.qrDesc') }}</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        <!-- ORDER SUMMARY -->
        <div class="order-summary">
          <h2 class="summary-title">{{ t('checkout.orderSummary') }}</h2>

          <div class="summary-items">
            <div v-for="item in cart.items" :key="item.id" class="summary-item">
              <div class="item-info">
                <span class="item-name">{{ item.product.name }}</span>
                <span class="item-qty">x{{ item.quantity }}</span>
              </div>
              <span class="item-price">${{ (item.product.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row">
            <span>{{ t('checkout.subtotal', { count: totalItems }) }}</span>
            <span>${{ cartTotal.toFixed(2) }}</span>
          </div>

          <div class="summary-row">
            <span>{{ t('checkout.shipping') }}</span>
            <span>{{ shippingCost === 0 ? t('checkout.free') : `$${shippingCost.toFixed(2)}` }}</span>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row total">
            <span>{{ t('checkout.total') }}</span>
            <span class="total-price">${{ totalAmount.toFixed(2) }}</span>
          </div>

          <button 
            type="submit"
            class="place-order-btn" 
            :disabled="processing"
          >
            <span v-if="processing">{{ t('checkout.processing') }}</span>
            <span v-else>{{ t('checkout.placeOrder') }}</span>
          </button>

          <RouterLink to="/cart" class="back-to-cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            {{ t('checkout.backToCartBtn') }}
          </RouterLink>
        </div>
      </form>

      <!-- QR PAYMENT MODAL -->
      <Teleport to="body">
        <Transition name="popup">
          <div v-if="showQrModal" class="qr-overlay" @click.self="handleQrLater">
            <div class="qr-modal">
              <div class="qr-modal-header">
                <h3 class="qr-modal-title">{{ t('checkout.qrScanTitle') }}</h3>
                <p class="qr-modal-subtitle">{{ t('checkout.qrScanDesc') }}</p>
              </div>

              <div class="qr-code-area">
                <div class="qr-image-wrapper">
                  <img :src="qrCodeUrl" alt="Payment QR Code" class="qr-image" />
                </div>
                <p class="qr-amount-label">{{ t('checkout.qrAmount') }}</p>
                <p class="qr-amount">${{ totalAmount.toFixed(2) }}</p>
                <p v-if="qrPaymentRef" class="qr-ref">{{ t('checkout.qrRef') }}: {{ qrPaymentRef }}</p>
              </div>

              <div class="qr-instructions">
                <div class="instruction-step">
                  <span class="step-number">1</span>
                  <span class="step-text">{{ t('checkout.qrStep1') }}</span>
                </div>
                <div class="instruction-step">
                  <span class="step-number">2</span>
                  <span class="step-text">{{ t('checkout.qrStep2') }}</span>
                </div>
                <div class="instruction-step">
                  <span class="step-number">3</span>
                  <span class="step-text">{{ t('checkout.qrStep3') }}</span>
                </div>
              </div>

              <div class="qr-poll-status" v-if="!paymentConfirmed">
                <div class="poll-dot"></div>
                <span>{{ t('checkout.qrPollingStatus') }}</span>
              </div>
              <div class="qr-poll-status confirmed" v-else>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{{ t('checkout.qrPaymentConfirmed') }}</span>
              </div>

              <div class="qr-actions">
                <button class="btn btn-primary qr-paid-btn" :disabled="pollingPayment || paymentConfirmed" @click="handleQrPaid">
                  <svg v-if="!pollingPayment" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span v-if="pollingPayment">{{ t('checkout.qrVerifying') }}</span>
                  <span v-else>{{ t('checkout.qrConfirmPaid') }}</span>
                </button>
                <button class="btn btn-ghost" @click="handleQrLater">
                  {{ t('checkout.qrPayLater') }}
                </button>
              </div>

              <p class="qr-footer-note">
                {{ t('checkout.qrFooterNote') }}
              </p>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>
  </MainLayout>
</template>

<style scoped>
.page {
  width: 100%;
  animation: fadeInPage 0.35s ease;
}

@keyframes fadeInPage {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--gray-500);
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

.checkout-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 32px;
}

.checkout-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.checkout-error {
  background: #fef2f2;
  color: #dc2626;
  padding: 12px 16px;
  border: 1px solid #fecaca;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
}

.form-section {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  transition: box-shadow 0.3s ease;
}

.form-section:hover {
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 6px;
}

.form-hint {
  font-size: 13px;
  color: var(--gray-500);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full-width {
  grid-column: 1 / -1;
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

.email-display {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.email-readonly {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  color: var(--gray-600);
  font-size: 14px;
  font-weight: 500;
}

.email-readonly svg {
  color: var(--teal-500);
  flex-shrink: 0;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-option:hover {
  border-color: var(--teal-300);
}

.payment-option.active {
  border-color: var(--teal-600);
  background: var(--teal-50);
}

.payment-option input[type="radio"] {
  margin-top: 4px;
  accent-color: var(--teal-600);
}

.option-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.option-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
}

.option-desc {
  font-size: 13px;
  color: var(--gray-500);
}

.order-summary {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  height: fit-content;
  position: sticky;
  top: 96px;
  transition: box-shadow 0.3s ease;
}

.order-summary:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.summary-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
  max-height: 300px;
  overflow-y: auto;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.item-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--gray-800);
  line-height: 1.4;
}

.item-qty {
  font-size: 12px;
  color: var(--gray-500);
}

.item-price {
  font-size: 14px;
  font-weight: 600;
  color: var(--gray-800);
}

.summary-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 16px 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: var(--gray-600);
}

.summary-row.total {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
  margin-top: 8px;
}

.total-price {
  font-size: 20px;
  font-weight: 800;
  color: var(--emerald-600);
}

.place-order-btn {
  width: 100%;
  padding: 16px 20px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  margin-top: 20px;
  box-shadow: 0 10px 18px rgba(5, 150, 105, 0.18);
}

.place-order-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.22), transparent);
  transform: translateX(-120%);
  transition: transform 0.42s ease;
}

.place-order-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(13, 148, 136, 0.26);
}

.place-order-btn:hover:not(:disabled)::before {
  transform: translateX(120%);
}

.place-order-btn:active:not(:disabled) {
  transform: translateY(0);
}

.place-order-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.back-to-cart {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  font-size: 14px;
  color: var(--teal-600);
  font-weight: 500;
  transition: color 0.2s;
}

.back-to-cart:hover {
  color: var(--teal-700);
}

/* ─── QR Payment Modal ─── */

.qr-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.qr-modal {
  background: white;
  border-radius: 20px;
  padding: 36px 32px;
  max-width: 440px;
  width: 100%;
  text-align: center;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.2);
  animation: qrModalIn 0.35s ease both;
}

@keyframes qrModalIn {
  from { opacity: 0; transform: scale(0.92) translateY(20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.qr-modal-header {
  margin-bottom: 24px;
}

.qr-modal-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 6px;
}

.qr-modal-subtitle {
  font-size: 14px;
  color: var(--gray-500);
}

.qr-code-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
  padding: 24px;
  background: white;
  border: 2px dashed var(--gray-200);
  border-radius: 16px;
}

.qr-image-wrapper {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.qr-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qr-placeholder {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-50);
  border-radius: 12px;
  color: var(--gray-300);
}

.qr-amount-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 8px;
}

.qr-amount {
  font-size: 28px;
  font-weight: 800;
  color: var(--emerald-600);
}

.qr-ref {
  font-size: 12px;
  color: var(--gray-400);
  font-weight: 500;
}

.qr-poll-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--gray-500);
  margin-bottom: 16px;
  font-weight: 500;
}

.qr-poll-status.confirmed {
  color: var(--emerald-600);
}

.qr-poll-status.confirmed svg {
  color: var(--emerald-500);
}

.poll-dot {
  width: 8px;
  height: 8px;
  background: var(--teal-500);
  border-radius: 50%;
  animation: pollPulse 1.4s ease-in-out infinite;
}

@keyframes pollPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.75); }
}

.qr-instructions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
  text-align: left;
}

.instruction-step {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: var(--gray-50);
  border-radius: 10px;
}

.step-number {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--teal-100);
  color: var(--teal-700);
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.step-text {
  font-size: 13px;
  color: var(--gray-700);
  font-weight: 500;
  line-height: 1.4;
}

.qr-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qr-paid-btn {
  width: 100%;
  padding: 14px 20px;
  font-size: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.qr-paid-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.qr-footer-note {
  font-size: 12px;
  color: var(--gray-400);
  margin-top: 16px;
  line-height: 1.5;
}

/* Popup transitions */
.popup-enter-active,
.popup-leave-active {
  transition: opacity 0.2s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
}

@media (max-width: 992px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: static;
  }
}

@media (max-width: 576px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: auto;
  }
}
</style>
