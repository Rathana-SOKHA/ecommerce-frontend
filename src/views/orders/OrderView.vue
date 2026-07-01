<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { getOrders } from "../../api/order";
import { getLocalOrders } from "../../utils/localOrders";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const router = useRouter();
const storageUrl = import.meta.env.VITE_STORAGE_URL;

const orders = ref([]);
const loading = ref(false);
const error = ref(null);

const isQrPayment = (order) => {
  return order?.payment_method?.toLowerCase() === 'qr';
};

const getPaymentBadge = (order) => {
  if (isQrPayment(order)) {
    return { label: 'QR', color: '#8b5cf6' };
  }
  return { label: 'COD', color: '#6b7280' };
};

const fetchOrders = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await getOrders();
    // Vite dev server returns HTML (200) for unknown GET routes — treat as failure
    if (typeof response.data === 'string') {
      throw new Error();
    }
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data?.orders ?? [];
    orders.value = Array.isArray(raw) ? raw : [];
  } catch (err) {
    console.error(err);
    // Backend unavailable — fall back to local orders
    const localOrders = getLocalOrders();
    if (localOrders.length > 0) {
      orders.value = localOrders;
    } else {
      error.value = err.response?.data?.message || err.message || t('orders.loadFailed');
      console.log('Fallback: no local orders found');
    }
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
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

const viewOrderDetail = (orderId) => {
  router.push(`/orders/${orderId}`);
};

onMounted(fetchOrders);
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">{{ t('orders.title') }}</h1>
        <p class="page-subtitle">{{ orders.length === 1 ? t('orders.ordersCount', { count: orders.length }) : t('orders.ordersCountPlural', { count: orders.length }) }}</p>
      </div>

      <!-- LOADING STATE -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('orders.loadingOrders') }}</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="error" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ error }}</p>
        <button @click="fetchOrders" class="btn btn-primary">{{ t('orders.retry') }}</button>
      </div>

      <!-- EMPTY STATE -->
      <div v-else-if="orders.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <h3>{{ t('orders.emptyTitle') }}</h3>
        <p class="empty-sub">{{ t('orders.emptyDesc') }}</p>
        <RouterLink to="/products" class="btn btn-primary">{{ t('orders.browseProducts') }}</RouterLink>
      </div>

          <!-- ORDERS LIST -->
      <div v-if="orders && Array.isArray(orders) && orders.length > 0" class="orders-list">
        <div v-for="(order, index) in orders" :key="order?.id || index" class="order-card">
          <div class="order-header">
            <div class="order-info">
              <span class="order-number">{{ t('orders.orderNumber', { id: order.id || order._id }) }}</span>
              <span class="order-date">{{ order.created_at ? formatDate(order.created_at) : formatDate(new Date()) }}</span>
            </div>
            <div class="order-badges">
              <span 
                class="payment-badge"
                :style="{ backgroundColor: getPaymentBadge(order)?.color || '#6b7280' }"
              >
                {{ getPaymentBadge(order)?.label }}
              </span>
              <span 
                class="order-status" 
                :style="{ backgroundColor: getStatusColor(order.status) }"
              >
                {{ order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : '-' }}
              </span>
            </div>
          </div>

          <div class="order-items-preview">
            <div 
              v-for="(item, index) in (order.items || []).slice(0, 3)" 
              :key="index" 
              class="item-preview"
            >
              <img 
                :src="`${storageUrl}/${item.product?.image}`" 
                :alt="item.product?.name || 'Product'"
                class="item-image"
                @error="(e) => { e.target.src = PLACEHOLDER_IMAGE }"
              />
              <div class="item-details">
                <span class="item-name">{{ item.product?.name || 'Product' }}</span>
                <span class="item-qty">x{{ item.quantity || 0 }}</span>
              </div>
            </div>
            <div v-if="(order.items || []).length > 3" class="more-items">
              {{ t('orders.moreItems', { count: (order.items || []).length - 3 }) }}
            </div>
          </div>

          <div class="order-footer">
            <div class="order-total">
              <span>{{ t('orders.total') }}</span>
              <span class="total-amount">${{ order.total_amount || 0 }}</span>
            </div>
            <button 
              @click="viewOrderDetail(order.id || order._id)" 
              class="btn btn-outline btn-sm"
            >
              {{ t('orders.viewDetails') }}
            </button>
          </div>
        </div>
      </div>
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

.empty-state {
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

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--gray-800);
}

.empty-sub {
  font-size: 14px;
  color: var(--gray-400);
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.25s ease;
  animation: fadeIn 0.3s ease both;
}

.order-card:nth-child(2) { animation-delay: 0.04s; }
.order-card:nth-child(3) { animation-delay: 0.08s; }
.order-card:nth-child(4) { animation-delay: 0.12s; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.order-card:hover {
  border-color: var(--teal-300);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.06);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-number {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
}

.order-date {
  font-size: 13px;
  color: var(--gray-500);
}

.order-badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.payment-badge {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: white;
  letter-spacing: 0.3px;
}

.order-status {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.order-items-preview {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}

.item-preview {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-image {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--gray-200);
}

.item-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.item-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--gray-800);
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-qty {
  font-size: 11px;
  color: var(--gray-500);
}

.more-items {
  font-size: 12px;
  color: var(--gray-500);
  font-weight: 500;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--gray-100);
}

.order-total {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 14px;
  color: var(--gray-600);
}

.total-amount {
  font-size: 18px;
  font-weight: 700;
  color: var(--emerald-600);
}

.btn-sm {
  padding: 8px 16px;
  font-size: 13px;
}

@media (max-width: 576px) {
  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .order-items-preview {
    flex-wrap: wrap;
  }

  .order-footer {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .btn-sm {
    width: 100%;
    justify-content: center;
  }
}
</style>
