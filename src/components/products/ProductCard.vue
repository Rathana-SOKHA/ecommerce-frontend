<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useWishlistStore } from "../../stores/wishlist";
import { useCartStore } from "../../stores/cart";
import { useAuthStore } from "../../stores/auth";
import CartPopup from "../common/CartPopup.vue";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";

const wishlist = useWishlistStore();
const cart = useCartStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const { t } = useI18n();
const storageUrl = import.meta.env.VITE_STORAGE_URL;
const addingToCart = ref(false);
const addingToWishlist = ref(false);
const cartPopup = ref(null);

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

const imageUrl = (image) => {
  return `${storageUrl}/${image}`;
};

const inStock = computed(() => Number(props.product.stock) > 0);
const price = computed(() => Number(props.product.price || 0).toFixed(2));
const isWishlisted = computed(() => (wishlist.items || []).some((item) => item.id === props.product.id || item.product_id === props.product.id));

const requireLogin = (message) => {
  window.showToast(message || t('productCard.loginRequired'), "warning");
  router.push({
    path: "/login",
    query: {
      redirect: route.fullPath,
    },
  });
};

const handleAddToCart = async () => {
  if (!auth.isLoggedIn) {
    requireLogin(t('productCard.loginRequired'));
    return;
  }
  if (!inStock.value || addingToCart.value) return;
  addingToCart.value = true;
  try {
    await cart.addToCart(props.product.id, 1);
    cartPopup.value?.show(t('productCard.addedToCart'), t('productCard.addedToCartMsg', { name: props.product.name }));
  } catch (error) {
    console.error('Failed to add to cart:', error);
    cartPopup.value?.show(t('productCard.failed'), t('productCard.failedCart'), 'error');
  } finally {
    addingToCart.value = false;
  }
};

const handleAddToWishlist = async () => {
  if (!auth.isLoggedIn) {
    requireLogin(t('productCard.loginRequiredWishlist'));
    return;
  }
  if (addingToWishlist.value) return;
  addingToWishlist.value = true;
  try {
    await wishlist.addToWishlist(props.product.id);
    cartPopup.value?.show(t('productCard.addedToWishlist'), t('productCard.addedToWishlistMsg', { name: props.product.name }));
  } catch (error) {
    console.error('Failed to add to wishlist:', error);
    cartPopup.value?.show(t('productCard.failed'), t('productCard.failedWishlist'), 'error');
  } finally {
    addingToWishlist.value = false;
  }
};

const imageLoaded = ref(false);
const onImageLoad = () => {
  imageLoaded.value = true;
};

const handleImageError = (e) => {
  e.target.src = PLACEHOLDER_IMAGE;
  imageLoaded.value = true;
};
</script>

<template>
  <article class="product-card" :class="{ 'out-of-stock': !inStock }">
    <!-- Image Section -->
    <RouterLink :to="`/products/${product.id}`" class="image-wrapper" :aria-label="product.name">
      <div class="image-container">
        <div class="image-bg" :class="{ loaded: imageLoaded }">
          <img
            :src="imageUrl(product.image)"
            :alt="product.name"
            class="product-image"
            :class="{ loaded: imageLoaded }"
            loading="lazy"
            @load="onImageLoad"
            @error="handleImageError"
          />
        </div>
        <div class="image-shimmer" v-if="!imageLoaded"></div>

        <!-- Hover overlay -->
        <div class="image-overlay">
          <span class="quick-view-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            {{ t('productCard.quickView') }}
          </span>
        </div>

        <!-- Category badge -->
        <span class="badge category-badge" v-if="product.category?.name">
          {{ product.category.name }}
        </span>

        <!-- Out of stock overlay -->
        <div class="out-of-stock-overlay" v-if="!inStock">
          <span class="out-of-stock-text">{{ t('productCard.outOfStock') }}</span>
        </div>

        <!-- Wishlist button -->
        <button
          class="wishlist-btn"
          type="button"
          title="Add to wishlist"
          aria-label="Add to wishlist"
          @click.prevent="handleAddToWishlist"
          :disabled="addingToWishlist"
          :class="{ active: isWishlisted }"
        >
          <span v-if="addingToWishlist" class="mini-spinner"></span>
          <svg
            v-else
            width="18"
            height="18"
            viewBox="0 0 24 24"
            :fill="isWishlisted ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8Z" />
          </svg>
        </button>
      </div>
    </RouterLink>

    <!-- Card Info Section -->
    <div class="card-body">
      <!-- Product Name -->
      <RouterLink :to="`/products/${product.id}`" class="product-name">
        {{ product.name }}
      </RouterLink>

      <!-- Rating placeholder (could be real data) -->
      <div class="rating-row" v-if="product.rating">
        <div class="stars">
          <svg v-for="i in 5" :key="i" width="14" height="14" viewBox="0 0 24 24" :fill="i <= Math.round(product.rating) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
        <span class="rating-count" v-if="product.reviews_count">({{ product.reviews_count }})</span>
      </div>

      <!-- Price & Stock -->
      <div class="price-stock-row">
        <span class="price">${{ price }}</span>
        <span class="stock" :class="{ low: inStock && product.stock <= 5 }" v-if="inStock">
          <span class="stock-dot"></span>
          {{ t('productCard.inStock', { count: product.stock }) }}
        </span>
      </div>

      <!-- Add to Cart Button -->
      <button
        class="add-to-cart-btn"
        type="button"
        @click="handleAddToCart"
        :disabled="!inStock || addingToCart"
      >
        <svg v-if="!addingToCart" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
        </svg>
        <span v-if="addingToCart" class="mini-spinner light"></span>
        <span>{{ addingToCart ? t('productCard.adding') : t('productCard.addToCart') }}</span>
      </button>
    </div>


    <CartPopup ref="cartPopup" />
  </article>
</template>

<style scoped>
/* ─── Card Container ─── */
.product-card {
  background: #fff;
  border-radius: 14px;
  border: 1px solid var(--gray-200);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
              box-shadow 0.3s ease,
              border-color 0.3s ease;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.product-card:hover {
  transform: translateY(-6px);
  border-color: var(--teal-200);
  box-shadow:
    0 8px 25px rgba(15, 23, 42, 0.07),
    0 2px 8px rgba(15, 23, 42, 0.04);
}

/* ─── Image Section ─── */
.image-wrapper {
  display: block;
  text-decoration: none;
  color: inherit;
}

.image-container {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, var(--gray-50) 0%, #f0f4f8 100%);
  height: 100%;
}

.image-bg {
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  /* padding: 20px; */
  opacity: 0;
  transform: scale(0.95);
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.image-bg.loaded {
  opacity: 1;
  transform: scale(1);
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.06));
}

.product-card:hover .product-image {
  transform: scale(1.12);
}

/* Shimmer placeholder */
.image-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.5) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ─── Hover Overlay ─── */
.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(15, 23, 42, 0.5) 0%,
    rgba(15, 23, 42, 0.1) 50%,
    transparent 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.product-card:hover .image-overlay {
  opacity: 1;
}

.quick-view-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  color: var(--gray-800);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  transform: translateY(10px);
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
              background 0.2s ease,
              color 0.2s ease;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
}

.product-card:hover .quick-view-btn {
  transform: translateY(0);
}

.quick-view-btn:hover {
  background: white;
  color: var(--teal-700);
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.15);
}

/* ─── Badges ─── */
.badge {
  position: absolute;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  pointer-events: none;
  z-index: 2;
}

.category-badge {
  top: 10px;
  left: 10px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(4px);
  color: var(--teal-700);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

/* ─── Out of Stock ─── */
.out-of-stock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.out-of-stock-text {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: #dc2626;
  background: rgba(255, 255, 255, 0.9);
  padding: 8px 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.15);
}

.product-card.out-of-stock .product-image {
  opacity: 0.5;
  filter: grayscale(0.5);
}

/* ─── Wishlist Button ─── */
.wishlist-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(4px);
  color: var(--gray-500);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;
  transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
}

.wishlist-btn:hover:not(:disabled) {
  background: #fef2f2;
  color: #e11d48;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.2);
}

.wishlist-btn.active {
  color: #e11d48;
}

.wishlist-btn:disabled {
  cursor: wait;
}

/* ─── Card Body ─── */
.card-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

/* ─── Product Name ─── */
.product-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-decoration: none;
  transition: color 0.2s ease;
}

.product-name:hover {
  color: var(--teal-700);
}

/* ─── Rating ─── */
.rating-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stars {
  display: flex;
  gap: 1px;
  color: #f59e0b;
}

.rating-count {
  font-size: 12px;
  color: var(--gray-400);
  margin-left: 2px;
}

/* ─── Price & Stock ─── */
.price-stock-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.price {
  font-size: 20px;
  font-weight: 800;
  color: var(--gray-900);
  line-height: 1;
  letter-spacing: -0.3px;
}

.stock {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--emerald-600);
  background: #ecfdf5;
  padding: 3px 10px;
  border-radius: 20px;
  white-space: nowrap;
}

.stock.low {
  color: #d97706;
  background: #fffbeb;
}

.stock-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

/* ─── Add to Cart Button ─── */
.add-to-cart-btn {
  width: 100%;
  padding: 11px 14px;
  border-radius: 10px;
  border: none;
  background: var(--gray-900);
  color: white;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
  margin-top: 4px;
}

.add-to-cart-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--teal-600), var(--teal-700));
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.3);
}

.add-to-cart-btn:active:not(:disabled) {
  transform: translateY(0);
}

.add-to-cart-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ─── Spinner ─── */
.mini-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid var(--teal-100);
  border-top-color: var(--teal-700);
  border-radius: 50%;
  animation: spin 0.65s linear infinite;
}

.mini-spinner.light {
  border-color: rgba(255, 255, 255, 0.35);
  border-top-color: white;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ─── Responsive ─── */
@media (max-width: 576px) {
  .image-bg {
    padding: 16px;
  }

  .card-body {
    padding: 12px 14px 14px;
    gap: 6px;
  }

  .product-name {
    font-size: 14px;
  }

  .price {
    font-size: 18px;
  }
}
</style>
