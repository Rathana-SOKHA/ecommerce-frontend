<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { getOrder } from "../../api/order";
import { getLocalOrderById } from "../../utils/localOrders";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const storageUrl = import.meta.env.VITE_STORAGE_URL;

const order = ref(null);
const loading = ref(false);
const error = ref(null);

const isQrPayment = computed(() => {
  return order.value?.payment_method?.toLowerCase() === 'qr';
});

const hasReceipt = computed(() => {
  return !!order.value?.receipt?.data;
});

const receiptImageUrl = computed(() => {
  return order.value?.receipt?.data || '';
});

const paymentStatusLabel = computed(() => {
  if (!order.value) return '';
  const status = order.value?.payment_status || '';
  if (status === 'paid' || status === 'completed' || status === 'confirmed') {
    return t('orderDetail.paymentPaid');
  }
  if (status === 'receipt_uploaded') {
    return t('orderDetail.receiptUploaded');
  }
  if (status === 'pending' || status === 'unpaid') {
    return t('orderDetail.paymentPending');
  }
  return t('orderDetail.paymentPending');
});

const paymentMethodLabel = computed(() => {
  if (isQrPayment.value) return t('orderDetail.paymentMethodQr');
  return t('orderDetail.paymentMethodCod');
});

const showReceiptModal = ref(false);

const fetchOrder = async () => {
  loading.value = true;
  error.value = null;
  try {
    try {
      const response = await getOrder(route.params.id);
      // Vite dev server returns HTML (200) for unknown GET routes — treat as failure
      if (typeof response.data === 'string') {
        throw new Error();
      }
      order.value = response.data?.data?.data || response.data?.data || response.data?.order || response.data;
    } catch (apiErr) {
      // Backend unavailable — try local storage
      if (!apiErr.response || apiErr.response.status === 404 || apiErr.response.status >= 500) {
        const localOrder = getLocalOrderById(route.params.id);
        if (localOrder) {
          order.value = localOrder;
        } else {
          throw new Error(t('orderDetail.loadFailed'));
        }
      } else {
        throw apiErr;
      }
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || t('orderDetail.loadFailed');
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getStatusColor = (status) => {
  const colors = {
    'pending': '#f59e0b',
    'processing': '#3b82f6',
    'shipped': '#8b5cf6',
    'delivered': '#10b981',
    'cancelled': '#ef4444'
  };
  return colors[status] || '#6b7280';
};

const getPaymentStatusColor = (status) => {
  if (!status) return '#f59e0b';
  if (['paid', 'completed', 'confirmed'].includes(status)) return '#10b981';
  if (status === 'receipt_uploaded') return '#3b82f6';
  return '#f59e0b';
};

onMounted(fetchOrder);
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <button @click="router.push('/orders')" class="back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          {{ t('orderDetail.backToOrders') }}
        </button>
        <h1 class="page-title">{{ t('orderDetail.title') }}</h1>
      </div>

      <!-- LOADING STATE -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('orderDetail.loading') }}</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="error" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ error }}</p>
        <button @click="fetchOrder" class="btn btn-primary">{{ t('orderDetail.retry') }}</button>
      </div>

      <!-- ORDER DETAILS -->
      <div v-else-if="order" class="order-details">
        <div class="order-info-card">
          <div class="info-row">
            <span class="label">{{ t('orderDetail.orderId') }}</span>
            <span class="value">#{{ order.id }}</span>
          </div>
          <div class="info-row">
            <span class="label">{{ t('orderDetail.orderDate') }}</span>
            <span class="value">{{ formatDate(order.created_at) }}</span>
          </div>
          <div class="info-row">
            <span class="label">{{ t('orderDetail.status') }}</span>
            <span 
              class="status-badge" 
              :style="{ backgroundColor: getStatusColor(order.status) }"
            >
              {{ order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : '-' }}
            </span>
          </div>
          <div class="info-row">
            <span class="label">{{ t('orderDetail.paymentMethod') }}</span>
            <span class="value payment-method-value">
              <svg v-if="isQrPayment" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <path d="M3 10h7M3 17h7" />
                <path d="M10 3v7M17 3v7M10 14v7M17 14v7" />
              </svg>
              {{ paymentMethodLabel }}
            </span>
          </div>
          <div v-if="isQrPayment" class="info-row">
            <span class="label">{{ t('orderDetail.paymentStatus') }}</span>
            <span 
              class="status-badge" 
              :style="{ backgroundColor: getPaymentStatusColor(order.payment_status) }"
            >
              {{ paymentStatusLabel }}
            </span>
          </div>
        </div>

        <div class="order-section">
          <h2 class="section-title">{{ t('orderDetail.shippingInfo') }}</h2>
          <div class="shipping-info">
            <p class="shipping-name">{{ order.shipping_address?.full_name }}</p>
            <p class="shipping-address">{{ order.shipping_address?.address }}</p>
            <p class="shipping-city">
              {{ order.shipping_address?.city }}, {{ order.shipping_address?.state }} {{ order.shipping_address?.zip_code }}
            </p>
            <p class="shipping-phone">{{ order.shipping_address?.phone }}</p>
          </div>
        </div>

        <div class="order-section">
          <h2 class="section-title">{{ t('orderDetail.orderItems') }}</h2>
          <div class="order-items">
            <div v-for="(item, index) in (order.items || [])" :key="index" class="order-item">
              <img 
                :src="`${storageUrl}/${item.product?.image}`" 
                :alt="item.product?.name || 'Product'"
                class="item-image"
                @error="(e) => { e.target.src = PLACEHOLDER_IMAGE }"
              />
              <div class="item-details">
                <h3 class="item-name">{{ item.product?.name || 'Product' }}</h3>
                <p class="item-price">${{ (item.product?.price || 0) }} x {{ item.quantity || 0 }}</p>
              </div>
              <span class="item-total">${{ ((item.product?.price || 0) * (item.quantity || 0)).toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <div class="order-summary">
          <div class="summary-row">
            <span>{{ t('orderDetail.subtotal') }}</span>
            <span>${{ order.subtotal }}</span>
          </div>
          <div class="summary-row">
            <span>{{ t('orderDetail.shipping') }}</span>
            <span>{{ order.shipping_cost === 0 ? t('orderDetail.free') : `$${order.shipping_cost}` }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total">
            <span>{{ t('orderDetail.total') }}</span>
            <span class="total-amount">${{ order.total_amount }}</span>
          </div>
        </div>
        <!-- Receipt Section for QR Payments -->
        <div v-if="isQrPayment && hasReceipt" class="order-section">
          <h2 class="section-title">{{ t('orderDetail.paymentReceipt') }}</h2>
          <div class="receipt-display">
            <div class="receipt-thumbnail" @click="showReceiptModal = true">
              <img :src="receiptImageUrl" alt="Payment Receipt" class="receipt-img" />
              <div class="receipt-overlay">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  <line x1="11" y1="8" x2="11" y2="14" />
                  <line x1="8" y1="11" x2="14" y2="11" />
                </svg>
                <span>{{ t('orderDetail.receiptClickToView') }}</span>
              </div>
            </div>
            <p class="receipt-info">
              {{ t('orderDetail.receiptUploadedAt') }}:
              {{ formatDate(order.receipt?.uploadedAt) }}
            </p>
          </div>
        </div>

        <!-- Receipt Full Preview Modal -->
        <Teleport to="body">
          <Transition name="popup">
            <div v-if="showReceiptModal" class="receipt-modal-overlay" @click.self="showReceiptModal = false">
              <div class="receipt-modal-content">
                <button class="receipt-modal-close" @click="showReceiptModal = false">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <img :src="receiptImageUrl" alt="Payment Receipt Full" class="receipt-modal-img" />
              </div>
            </div>
          </Transition>
        </Teleport>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.page {
  width: 100%;
  max-width: 1000px;
  animation: fadeInPage 0.35s ease;
}

@keyframes fadeInPage {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 32px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--gray-100);
  color: var(--gray-700);
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 16px;
}

.back-btn:hover {
  background: var(--gray-200);
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--gray-900);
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

.order-details {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.order-info-card {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  transition: box-shadow 0.3s ease;
}

.order-info-card:hover {
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  font-weight: 500;
  color: var(--gray-800);
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: fit-content;
}

.order-section {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.shipping-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shipping-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--gray-800);
}

.shipping-address,
.shipping-city,
.shipping-phone {
  font-size: 14px;
  color: var(--gray-600);
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ─── Receipt Styles ─── */

.receipt-display {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.receipt-thumbnail {
  position: relative;
  width: 200px;
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid var(--gray-200);
  transition: box-shadow 0.2s ease;
}

.receipt-thumbnail:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.receipt-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.receipt-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: rgba(0, 0, 0, 0.45);
  color: white;
  font-size: 12px;
  font-weight: 500;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.receipt-thumbnail:hover .receipt-overlay {
  opacity: 1;
}

.receipt-info {
  font-size: 12px;
  color: var(--gray-500);
  font-weight: 500;
}

/* ─── Receipt Modal ─── */

.receipt-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 24px;
}

.receipt-modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.3);
  animation: receiptModalIn 0.3s ease both;
}

@keyframes receiptModalIn {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}

.receipt-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: var(--gray-700);
  transition: all 0.15s ease;
  z-index: 1;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.receipt-modal-close:hover {
  background: white;
  transform: scale(1.1);
}

.receipt-modal-img {
  max-width: 100%;
  max-height: 85vh;
  display: block;
  object-fit: contain;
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

.order-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: var(--gray-50);
  border-radius: 12px;
  align-items: center;
}

.item-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--gray-200);
}

.item-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
}

.item-price {
  font-size: 14px;
  color: var(--gray-600);
  margin: 0;
}

.item-total {
  font-size: 16px;
  font-weight: 700;
  color: var(--emerald-600);
}

.order-summary {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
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

.summary-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 16px 0;
}

.total-amount {
  font-size: 20px;
  font-weight: 800;
  color: var(--emerald-600);
}

@media (max-width: 768px) {
  .order-info-card {
    grid-template-columns: 1fr;
  }

  .order-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .item-image {
    width: 100%;
    height: 200px;
  }
}
</style>
