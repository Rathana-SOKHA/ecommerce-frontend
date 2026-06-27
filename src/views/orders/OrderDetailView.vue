<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { getOrderById } from "../../api/order";

const route = useRoute();
const router = useRouter();
const storageUrl = import.meta.env.VITE_STORAGE_URL;

const order = ref(null);
const loading = ref(false);
const error = ref(null);

const fetchOrder = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await getOrderById(route.params.id);
    order.value = response.data?.data || response.data?.order || response.data;
  } catch (err) {
    error.value = err.response?.data?.message || err.message || "Failed to load order";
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
          Back to Orders
        </button>
        <h1 class="page-title">Order Details</h1>
      </div>

      <!-- LOADING STATE -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading order details...</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="error" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ error }}</p>
        <button @click="fetchOrder" class="btn btn-primary">Retry</button>
      </div>

      <!-- ORDER DETAILS -->
      <div v-else-if="order" class="order-details">
        <div class="order-info-card">
          <div class="info-row">
            <span class="label">Order ID</span>
            <span class="value">#{{ order.id }}</span>
          </div>
          <div class="info-row">
            <span class="label">Order Date</span>
            <span class="value">{{ formatDate(order.created_at) }}</span>
          </div>
          <div class="info-row">
            <span class="label">Status</span>
            <span 
              class="status-badge" 
              :style="{ backgroundColor: getStatusColor(order.status) }"
            >
              {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
            </span>
          </div>
        </div>

        <div class="order-section">
          <h2 class="section-title">Shipping Information</h2>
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
          <h2 class="section-title">Order Items</h2>
          <div class="order-items">
            <div v-for="(item, index) in (order.items || [])" :key="index" class="order-item">
              <img 
                :src="`${storageUrl}/${item.product?.image}`" 
                :alt="item.product?.name || 'Product'"
                class="item-image"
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
            <span>Subtotal</span>
            <span>${{ order.subtotal }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>{{ order.shipping_cost === 0 ? 'Free' : `$${order.shipping_cost}` }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total">
            <span>Total</span>
            <span class="total-amount">${{ order.total_amount }}</span>
          </div>
        </div>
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
  grid-template-columns: repeat(3, 1fr);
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
