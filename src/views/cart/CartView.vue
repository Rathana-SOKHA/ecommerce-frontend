<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { useCartStore } from "../../stores/cart";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const router = useRouter();
const storageUrl = import.meta.env.VITE_STORAGE_URL;
const cart = useCartStore();
const loading = ref(false);

const cartTotal = computed(() => {
  return cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
});

const totalItems = computed(() => {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
});

const shippingCost = computed(() => {
  return cartTotal.value > 50 ? 0 : 5;
});

const totalAmount = computed(() => {
  return cartTotal.value + shippingCost.value;
});

const handleQuantityChange = async (itemId, newQuantity) => {
  if (newQuantity < 1) return;
  try {
    await cart.updateCart(itemId, newQuantity);
  } catch (error) {
    console.error("Failed to update cart:", error);
    window.showToast?.(t('cart.failedUpdate'), "error");
  }
};

const handleRemove = async (itemId) => {
  try {
    await cart.removeFromCart(itemId);
    window.showToast?.(t('cart.itemRemoved'), "success");
  } catch (error) {
    console.error("Failed to remove item:", error);
    window.showToast?.(t('cart.failedRemove'), "error");
  }
};

const handleCheckout = () => {
  router.push("/checkout");
};

const imageLoaded = ref({});
const onImageLoad = (id) => {
  imageLoaded.value[id] = true;
};

const handleImageError = (id, e) => {
  e.target.src = PLACEHOLDER_IMAGE;
  imageLoaded.value[id] = true;
};

onMounted(async () => {
  loading.value = true;
  try {
    await cart.fetchCart();
  } catch (error) {
    console.error("Failed to fetch cart:", error);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">{{ t('cart.title') }}</h1>
          <p class="page-subtitle">
            {{ t('cart.itemsInCart', { count: totalItems, items: totalItems === 1 ? t('cart.item') : t('cart.items') }) }}
          </p>
        </div>
        <RouterLink
          v-if="cart.items.length > 0"
          to="/products"
          class="continue-link"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          {{ t('cart.continueShopping') }}
        </RouterLink>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('cart.loadingCart') }}</p>
      </div>

      <!-- Empty -->
      <div v-else-if="cart.items.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </div>
        <h3>{{ t('cart.emptyTitle') }}</h3>
        <p class="empty-sub">{{ t('cart.emptyDesc') }}</p>
        <RouterLink to="/products" class="btn-primary-action">
          {{ t('cart.startShopping') }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>

      <!-- Cart content -->
      <div v-else class="cart-layout">
        <div class="cart-items">
          <div v-for="item in cart.items" :key="item.id" class="cart-card">
            <!-- Image -->
            <RouterLink
              :to="`/products/${item.product.id}`"
              class="card-image"
            >
              <div class="image-wrapper">
                <div
                  class="image-shimmer"
                  v-if="!imageLoaded[item.product.id]"
                ></div>
                <img
                  :src="`${storageUrl}/${item.product.image}`"
                  :alt="item.product.name"
                  class="product-image"
                  :class="{ loaded: imageLoaded[item.product.id] }"
                  loading="lazy"
                  @load="onImageLoad(item.product.id)"
                  @error="(e) => handleImageError(item.product.id, e)"
                />

                <!-- Hover overlay -->
                <div class="image-overlay">
                  <span class="view-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    {{ t('cart.imageView') }}
                  </span>
                </div>

                <!-- Category badge -->
                <span class="category-badge" v-if="item.product.category?.name">
                  {{ item.product.category.name }}
                </span>

                <!-- Floating remove button -->
                <button
                  class="remove-btn-floating"
                  @click.prevent="handleRemove(item.id)"
                  :title="t('cart.removeItem')"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </RouterLink>

            <!-- Info -->
            <div class="card-info">
              <RouterLink
                :to="`/products/${item.product.id}`"
                class="product-name"
              >
                {{ item.product.name }}
              </RouterLink>

              <span class="unit-price">${{ Number(item.product.price).toFixed(2) }} {{ t('cart.each') }}</span>

              <div class="quantity-block">
                <label class="qty-label">{{ t('cart.quantity') }}</label>
                <div class="qty-controls">
                  <button
                    class="qty-btn"
                    @click="handleQuantityChange(item.id, item.quantity - 1)"
                    :disabled="item.quantity <= 1"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M5 12h14" />
                    </svg>
                  </button>

                  <div class="qty-value-wrapper">
                    <span class="qty-value">{{ item.quantity }}</span>
                  </div>

                  <button
                    class="qty-btn"
                    @click="handleQuantityChange(item.id, item.quantity + 1)"
                    :disabled="item.quantity >= (item.product.stock || 99)"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Item total -->
              <div class="item-subtotal">
                <span class="subtotal-label">{{ t('cart.subtotal') }}</span>
                <span class="subtotal-value">${{ (item.product.price * item.quantity).toFixed(2) }}</span>
              </div>

              <!-- Stock indicator -->
              <div
                v-if="item.product.stock > 0 && item.product.stock <= 5"
                class="stock-warning"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" />
                </svg>
                {{ t('cart.onlyLeft', { count: item.product.stock }) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div class="summary">
          <h2 class="summary-title">{{ t('cart.orderSummary') }}</h2>

          <div class="summary-items-preview" v-if="cart.items.length > 0">
            <div
              v-for="item in cart.items.slice(0, 4)"
              :key="item.id"
              class="summary-mini-item"
            >
              <img
                :src="`${storageUrl}/${item.product.image}`"
                :alt="item.product.name"
                class="mini-thumb"
                @error="(e) => { e.target.src = PLACEHOLDER_IMAGE }"
              />
              <div class="mini-info">
                <span class="mini-name">{{ item.product.name }}</span>
                <span class="mini-qty">x{{ item.quantity }}</span>
              </div>
              <span class="mini-price">${{ (item.product.price * item.quantity).toFixed(2) }}</span>
            </div>
            <div v-if="cart.items.length > 4" class="more-items">
              {{ t('cart.moreItems', { count: cart.items.length - 4 }) }}
            </div>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row">
            <span class="row-label">
              {{ t('cart.subtotal') }}
              <span class="row-count">({{ totalItems }} {{ t('cart.items') }})</span>
            </span>
            <span class="row-value">${{ cartTotal.toFixed(2) }}</span>
          </div>

          <div class="summary-row">
            <span class="row-label">{{ t('cart.shipping') }}</span>
            <span class="row-value shipping" :class="{ free: shippingCost === 0 }">
              <span v-if="shippingCost === 0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {{ t('cart.free') }}
              </span>
              <span v-else>${{ shippingCost.toFixed(2) }}</span>
            </span>
          </div>

          <div
            v-if="shippingCost > 0"
            class="free-shipping-hint"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            {{ t('cart.freeShippingHint', { amount: (50 - cartTotal).toFixed(2) }) }}
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row total-row">
            <span class="total-label">{{ t('cart.total') }}</span>
            <span class="total-value">${{ totalAmount.toFixed(2) }}</span>
          </div>

          <button class="checkout-btn" @click="handleCheckout">
            {{ t('cart.proceedToCheckout') }}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>

          <RouterLink to="/products" class="back-link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            {{ t('cart.continueShopping') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.page {
  width: 100%;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 28px;
  gap: 16px;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.5px;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--gray-500);
}

.continue-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--teal-600);
  padding: 8px 16px;
  border-radius: 10px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.continue-link:hover {
  background: var(--teal-50);
  color: var(--teal-700);
}

/* Loading */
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
  to { transform: rotate(360deg); }
}

/* Empty */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 64px 32px;
  color: var(--gray-500);
  text-align: center;
  background: white;
  border-radius: 20px;
  border: 1px solid var(--gray-200);
}

.empty-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--teal-600);
  margin-bottom: 4px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 700;
  color: var(--gray-800);
}

.empty-sub {
  font-size: 14px;
  color: var(--gray-400);
}

.btn-primary-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-weight: 700;
  font-size: 14px;
  border: none;
  text-decoration: none;
  transition: all 0.25s ease;
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.2);
}

.btn-primary-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(13, 148, 136, 0.3);
}

/* Cart layout */
.cart-layout {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 28px;
  align-items: start;
}

/* Cart items */
.cart-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cart-card {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  transition: all 0.3s ease;
  animation: cardFadeIn 0.35s ease both;
}

.cart-card:nth-child(2) { animation-delay: 0.04s; }
.cart-card:nth-child(3) { animation-delay: 0.08s; }
.cart-card:nth-child(4) { animation-delay: 0.12s; }
.cart-card:nth-child(5) { animation-delay: 0.16s; }

@keyframes cardFadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.cart-card:hover {
  border-color: var(--teal-200);
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
}

/* Card image */
.card-image {
  flex-shrink: 0;
  text-decoration: none;
  color: inherit;
}

.image-wrapper {
  position: relative;
  width: 130px;
  height: 130px;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, var(--gray-50), #f0f4f8);
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.02);
  transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.product-image.loaded {
  opacity: 1;
  transform: scale(1);
}

.cart-card:hover .product-image.loaded {
  transform: scale(1.06);
}

/* Shimmer */
.image-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
  z-index: 1;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Hover overlay */
.image-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15,23,42,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 2;
}

.cart-card:hover .image-overlay {
  opacity: 1;
}

.view-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-800);
  transform: translateY(8px);
  transition: transform 0.3s ease;
  box-shadow: 0 4px 12px rgba(15,23,42,0.12);
}

.cart-card:hover .view-label {
  transform: translateY(0);
}

/* Category badge */
.category-badge {
  position: absolute;
  bottom: 8px;
  left: 8px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(4px);
  color: var(--teal-700);
  z-index: 3;
  box-shadow: 0 2px 6px rgba(15,23,42,0.06);
}

/* Floating remove */
.remove-btn-floating {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: rgba(0,0,0,0.4);
  backdrop-filter: blur(8px);
  color: rgba(255,255,255,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 4;
  opacity: 0;
  transition: all 0.25s ease;
}

.cart-card:hover .remove-btn-floating {
  opacity: 1;
}

.remove-btn-floating:hover {
  background: #dc2626;
  color: white;
  transform: scale(1.15);
}

/* Card info */
.card-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--gray-800);
  line-height: 1.4;
  text-decoration: none;
  transition: color 0.2s ease;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-name:hover {
  color: var(--teal-700);
}

.unit-price {
  font-size: 13px;
  color: var(--gray-500);
  font-weight: 500;
}

/* Quantity */
.quantity-block {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 2px;
}

.qty-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-500);
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.qty-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 10px;
  padding: 3px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--gray-600);
}

.qty-btn:hover:not(:disabled) {
  background: var(--teal-50);
  border-color: var(--teal-300);
  color: var(--teal-600);
}

.qty-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-value-wrapper {
  min-width: 32px;
  text-align: center;
}

.qty-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--gray-800);
}

/* Item subtotal */
.item-subtotal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  margin-top: 4px;
  border-top: 1px solid var(--gray-100);
}

.subtotal-label {
  font-size: 13px;
  color: var(--gray-500);
  font-weight: 500;
}

.subtotal-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--emerald-600);
}

/* Stock warning */
.stock-warning {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #d97706;
  background: #fffbeb;
  padding: 5px 10px;
  border-radius: 8px;
  width: fit-content;
}

.stock-warning svg {
  flex-shrink: 0;
}

/* Summary */
.summary {
  background: white;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  padding: 24px;
  height: fit-content;
  position: sticky;
  top: 96px;
  transition: box-shadow 0.3s ease;
}

.summary:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.summary-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
  margin-bottom: 16px;
}

/* Mini items preview */
.summary-items-preview {
  margin-bottom: 16px;
}

.summary-mini-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.mini-thumb {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid var(--gray-100);
  flex-shrink: 0;
}

.mini-info {
  flex: 1;
  min-width: 0;
}

.mini-name {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--gray-700);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-qty {
  font-size: 11px;
  color: var(--gray-400);
}

.mini-price {
  font-size: 13px;
  font-weight: 600;
  color: var(--gray-800);
  flex-shrink: 0;
}

.more-items {
  font-size: 12px;
  font-weight: 500;
  color: var(--teal-600);
  padding: 6px 0 0;
  text-align: center;
}

/* Summary rows */
.summary-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 14px 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.row-label {
  font-size: 14px;
  color: var(--gray-600);
}

.row-count {
  font-size: 12px;
  color: var(--gray-400);
  font-weight: 400;
}

.row-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--gray-800);
}

.row-value.shipping.free {
  color: var(--emerald-600);
}

.row-value.shipping svg {
  vertical-align: middle;
  margin-right: 2px;
}

/* Free shipping hint */
.free-shipping-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #d97706;
  background: #fffbeb;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.free-shipping-hint svg {
  flex-shrink: 0;
}

/* Total row */
.total-row {
  margin-bottom: 0;
}

.total-label {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
}

.total-value {
  font-size: 22px;
  font-weight: 800;
  color: var(--emerald-600);
  letter-spacing: -0.3px;
}

/* Checkout button */
.checkout-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 20px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 20px;
  transition: all 0.25s ease;
  box-shadow: 0 10px 18px rgba(5, 150, 105, 0.18);
  position: relative;
  overflow: hidden;
}

.checkout-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
  transform: translateX(-120%);
  transition: transform 0.42s ease;
}

.checkout-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(13, 148, 136, 0.26);
}

.checkout-btn:hover::before {
  transform: translateX(120%);
}

.checkout-btn:active {
  transform: translateY(0);
}

/* Back link */
.back-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 14px;
  font-size: 14px;
  font-weight: 500;
  color: var(--teal-600);
  text-decoration: none;
  transition: color 0.2s;
}

.back-link:hover {
  color: var(--teal-700);
}

/* Responsive */
@media (max-width: 992px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .summary {
    position: static;
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 24px;
  }
}

@media (max-width: 576px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .cart-card {
    flex-direction: column;
    padding: 14px;
    gap: 14px;
  }

  .image-wrapper {
    width: 100%;
    height: 180px;
  }

  .card-info {
    width: 100%;
  }
}
</style>
