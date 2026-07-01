<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useWishlistStore } from "../../stores/wishlist";
import { useCartStore } from "../../stores/cart";
import { useAuthStore } from "../../stores/auth";
import MainLayout from "../../layouts/MainLayout.vue";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const router = useRouter();
const wishlist = useWishlistStore();
const cart = useCartStore();
const auth = useAuthStore();

const loading = ref(false);
const addingCartIds = reactive(new Set());
const storageUrl = import.meta.env.VITE_STORAGE_URL;

onMounted(async () => {
  loading.value = true;
  try {
    await wishlist.fetchWishlist();
  } finally {
    loading.value = false;
  }
});

const wishlistItems = computed(() => wishlist.items);

const handleRemove = async (productId) => {
  try {
    await wishlist.removeFromWishlist(productId);
    window.showToast?.(t('wishlist.removedFromWishlist'), "success");
  } catch (error) {
    console.error("Failed to remove from wishlist:", error);
    window.showToast?.(t('wishlist.failedRemove'), "error");
  }
};

const handleAddToCart = async (productId) => {
  if (!auth.isLoggedIn) {
    window.showToast?.(t('wishlist.pleaseLogin'), "warning");
    router.push({ path: "/login", query: { redirect: "/wishlist" } });
    return;
  }

  addingCartIds.add(productId);
  try {
    await cart.addToCart(productId, 1);
    window.showToast?.(t('wishlist.addedToCart'), "success");
  } catch (error) {
    console.error("Failed to add to cart:", error);
    window.showToast?.(t('wishlist.failedAddToCart'), "error");
  } finally {
    addingCartIds.delete(productId);
  }
};

const imageLoaded = ref({});
const onImageLoad = (id) => {
  imageLoaded.value[id] = true;
};

const handleImageError = (id, e) => {
  e.target.src = PLACEHOLDER_IMAGE;
  imageLoaded.value[id] = true;
};
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">{{ t('wishlist.title') }}</h1>
          <p class="page-subtitle">
            {{ t('wishlist.saved', { count: wishlistItems.length, items: wishlistItems.length === 1 ? t('wishlist.item') : t('wishlist.items') }) }}
          </p>
        </div>
        <RouterLink
          v-if="wishlistItems.length > 0"
          to="/products"
          class="browse-link"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {{ t('wishlist.browseMore') }}
        </RouterLink>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>{{ t('wishlist.loadingWishlist') }}</p>
      </div>

      <!-- Empty -->
      <div v-else-if="wishlistItems.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.62a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </div>
        <h3>{{ t('wishlist.emptyTitle') }}</h3>
        <p class="empty-sub">{{ t('wishlist.emptyDesc') }}</p>
        <RouterLink to="/products" class="btn-primary-action">
          {{ t('wishlist.discoverFruits') }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>

      <!-- Grid -->
      <div v-else class="wishlist-grid">
        <div
          v-for="item in wishlistItems"
          :key="item.id"
          class="wishlist-card"
        >
          <!-- Image -->
          <RouterLink
            :to="`/products/${item.product?.id}`"
            class="card-image"
          >
            <div class="image-wrapper">
              <div
                class="image-shimmer"
                v-if="!imageLoaded[item.product?.id]"
              ></div>
              <img
                :src="`${storageUrl}/${item.product?.image}`"
                :alt="item.product?.name"
                class="product-image"
                :class="{ loaded: imageLoaded[item.product?.id] }"
                loading="lazy"
                @load="onImageLoad(item.product?.id)"
                @error="(e) => handleImageError(item.product?.id, e)"
              />

              <!-- Hover overlay -->
              <div class="image-overlay">
                <span class="quick-view-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  {{ t('wishlist.viewDetails') }}
                </span>
              </div>

              <!-- Stock badge -->
              <span
                class="stock-badge"
                :class="(item.product?.stock || 0) > 0 ? 'in-stock' : 'out-stock'"
              >
                <span class="badge-dot"></span>
                {{ (item.product?.stock || 0) > 0 ? t('wishlist.inStock') : t('wishlist.outOfStock') }}
              </span>

              <!-- Remove button (floating) -->
              <button
                class="remove-btn-floating"
                @click.prevent="handleRemove(item.product?.id)"
                :title="t('wishlist.removeFromWishlist')"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </RouterLink>

          <!-- Card body -->
          <div class="card-body">
            <RouterLink
              :to="`/products/${item.product?.id}`"
              class="product-name"
            >
              {{ item.product?.name }}
            </RouterLink>

            <span class="category-label">{{ item.product?.category?.name }}</span>

            <div class="price-row">
              <span class="price">${{ Number(item.product?.price || 0).toFixed(2) }}</span>
              <span
                v-if="(item.product?.stock || 0) > 0 && (item.product?.stock || 0) <= 5"
                class="low-stock"
              >
                {{ t('wishlist.onlyLeft', { count: item.product?.stock }) }}
              </span>
            </div>

            <div class="card-actions">
              <button
                class="add-cart-btn"
                :disabled="
                  !(item.product?.stock > 0) || addingCartIds.has(item.product?.id)
                "
                @click="handleAddToCart(item.product?.id)"
              >
                <svg
                  v-if="!addingCartIds.has(item.product?.id)"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span v-else class="mini-spinner light"></span>
                <span>{{
                  addingCartIds.has(item.product?.id)
                    ? "Adding..."
                    : t('wishlist.addToCart')
                }}</span>
              </button>

              <button
                class="view-btn"
                @click="router.push(`/products/${item.product?.id}`)"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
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
  font-size: 26px;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.5px;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--gray-500);
}

.browse-link {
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

.browse-link:hover {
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

/* Empty state */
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
  background: linear-gradient(135deg, #fef2f2, #fce7f3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #e11d48;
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
  max-width: 360px;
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

/* Grid */
.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* Card */
.wishlist-card {
  background: white;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  overflow: hidden;
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  animation: cardFadeIn 0.4s ease both;
}

.wishlist-card:nth-child(2) { animation-delay: 0.05s; }
.wishlist-card:nth-child(3) { animation-delay: 0.10s; }
.wishlist-card:nth-child(4) { animation-delay: 0.15s; }
.wishlist-card:nth-child(5) { animation-delay: 0.20s; }
.wishlist-card:nth-child(6) { animation-delay: 0.25s; }

@keyframes cardFadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.wishlist-card:hover {
  transform: translateY(-6px);
  border-color: var(--teal-200);
  box-shadow:
    0 12px 32px rgba(15, 23, 42, 0.08),
    0 2px 8px rgba(15, 23, 42, 0.04);
}

/* Image */
.card-image {
  display: block;
  text-decoration: none;
  color: inherit;
}

.image-wrapper {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, var(--gray-50), #f0f4f8);
  aspect-ratio: 4 / 3;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.02);
  transition: opacity 0.4s ease, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.product-image.loaded {
  opacity: 1;
  transform: scale(1);
}

.wishlist-card:hover .product-image.loaded {
  transform: scale(1.08);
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
  background: linear-gradient(to top, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.1) 50%, transparent 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 2;
}

.wishlist-card:hover .image-overlay {
  opacity: 1;
}

.quick-view-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(8px);
  color: var(--gray-800);
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  transform: translateY(10px);
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 12px rgba(15,23,42,0.12);
}

.wishlist-card:hover .quick-view-btn {
  transform: translateY(0);
}

.quick-view-btn:hover {
  background: white;
  color: var(--teal-700);
}

/* Stock badge */
.stock-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
  z-index: 3;
}

.stock-badge.in-stock {
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(4px);
  color: var(--emerald-600);
  box-shadow: 0 2px 8px rgba(15,23,42,0.06);
}

.stock-badge.out-stock {
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(4px);
  color: #dc2626;
  box-shadow: 0 2px 8px rgba(15,23,42,0.06);
}

.badge-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

/* Floating remove button */
.remove-btn-floating {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(0,0,0,0.45);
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

.wishlist-card:hover .remove-btn-floating {
  opacity: 1;
}

.remove-btn-floating:hover {
  background: #dc2626;
  color: white;
  transform: scale(1.1);
}

/* Card body */
.card-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
  line-height: 1.4;
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.2s ease;
}

.product-name:hover {
  color: var(--teal-700);
}

.category-label {
  font-size: 12px;
  color: var(--gray-400);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
}

.price {
  font-size: 20px;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.3px;
}

.low-stock {
  font-size: 11px;
  font-weight: 600;
  color: #d97706;
  background: #fffbeb;
  padding: 3px 8px;
  border-radius: 6px;
}

/* Card actions */
.card-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.add-cart-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 14px;
  border-radius: 10px;
  border: none;
  background: var(--gray-900);
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.add-cart-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.25);
}

.add-cart-btn:active:not(:disabled) {
  transform: translateY(0);
}

.add-cart-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.view-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1.5px solid var(--gray-200);
  background: white;
  color: var(--gray-500);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.view-btn:hover {
  border-color: var(--teal-300);
  color: var(--teal-600);
  background: var(--teal-50);
}

/* Mini spinner */
.mini-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.65s linear infinite;
}

/* Responsive */
@media (max-width: 1200px) {
  .wishlist-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 992px) {
  .wishlist-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

@media (max-width: 576px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .wishlist-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .card-body {
    padding: 14px;
  }

  .price {
    font-size: 18px;
  }
}
</style>
