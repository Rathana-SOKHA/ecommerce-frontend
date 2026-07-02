<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useCartStore } from "../../stores/cart";
import { useWishlistStore } from "../../stores/wishlist";
import { useAuthStore } from "../../stores/auth";

import MainLayout from "../../layouts/MainLayout.vue";
import ProductCard from "../../components/products/ProductCard.vue";
import CartPopup from "../../components/common/CartPopup.vue";
import { PLACEHOLDER_IMAGE } from "../../utils/constants";
import { useI18n } from "vue-i18n";
import { getProductById, getProducts } from "../../api/product";
import { getProductReviews, createReview } from "../../api/review";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const wishlist = useWishlistStore();
const auth = useAuthStore();

const product = ref(null);
const relatedProducts = ref([]);
const reviews = ref([]);
const loading = ref(false);
const loadingRelated = ref(false);
const loadingReviews = ref(false);
const error = ref(null);
const storageUrl = import.meta.env.VITE_STORAGE_URL;
const quantity = ref(1);
const addingToCart = ref(false);
const addingToWishlist = ref(false);

const showReviewForm = ref(false);
const reviewForm = ref({
  rating: 5,
  comment: ''
});
const submittingReview = ref(false);
const reviewError = ref("");
const popup = ref(null);

const imageLoaded = ref(false);
const imageZoomed = ref(false);

const handleImageError = (e) => {
  e.target.src = PLACEHOLDER_IMAGE;
  imageLoaded.value = true;
};
let cancelled = false;

const fetchProduct = async () => {
  try {
    loading.value = true;
    error.value = null;
    imageZoomed.value = false;
    imageLoaded.value = false;
    const response = await getProductById(route.params.id);
    if (cancelled) return;
    product.value = response.data.data;
  } catch (err) {
    if (cancelled) return;
    error.value = err.message || t('productDetail.failed');
    console.error(err);
  } finally {
    if (!cancelled) loading.value = false;
  }
};

const fetchRelated = async () => {
  if (!product.value?.category_id) return;
  loadingRelated.value = true;
  try {
    const response = await getProducts({ category_id: product.value.category_id, limit: 5 });
    if (cancelled) return;
    relatedProducts.value = (response.data.data || [])
      .filter((p) => p.id !== product.value.id)
      .slice(0, 4);
  } finally {
    if (!cancelled) loadingRelated.value = false;
  }
};

const fetchReviews = async () => {
  if (!product.value?.id) return;
  loadingReviews.value = true;
  try {
    const response = await getProductReviews(product.value.id);
    if (cancelled) return;
    // Unwrap nested response: { data: { data: [reviews] } } or { data: [reviews] } or [reviews]
    let data = response.data?.data?.data || response.data?.data || response.data;
    if (!Array.isArray(data) && data?.reviews) data = data.reviews;
    if (!Array.isArray(data) && data?.data) data = data.data;
    reviews.value = Array.isArray(data) ? data : [];
  } catch (err) {
    if (cancelled) return;
    console.error('Failed to load reviews:', err);
    // Don't clear existing reviews on error — keep showing what we have
  } finally {
    if (!cancelled) loadingReviews.value = false;
  }
};

const handleAddToCart = async () => {
  if (!auth.isLoggedIn) {
    popup.value?.show(t('productDetail.loginRequired'), t('productDetail.loginToAddCart'), 'error');
    router.push({
      path: "/login",
      query: { redirect: route.fullPath },
    });
    return;
  }
  if (!product.value || product.value.stock === 0 || addingToCart.value) return;
  addingToCart.value = true;
  try {
    await cart.addToCart(product.value.id, quantity.value);
    quantity.value = 1;
    popup.value?.show(t('productDetail.addedToCart'), t('productDetail.addedToCartMsg', { name: product.value.name }));
  } catch (error) {
    console.error('Failed to add to cart:', error);
    popup.value?.show(t('productDetail.failed'), t('productDetail.failedCart'), 'error');
  } finally {
    addingToCart.value = false;
  }
};

const handleAddToWishlist = async () => {
  if (!auth.isLoggedIn) {
    popup.value?.show(t('productDetail.loginRequired'), t('productDetail.loginToAddWishlist'), 'error');
    router.push({
      path: "/login",
      query: { redirect: route.fullPath },
    });
    return;
  }
  if (!product.value || addingToWishlist.value) return;
  addingToWishlist.value = true;
  try {
    await wishlist.addToWishlist(product.value.id);
    popup.value?.show(t('productDetail.savedToWishlist'), t('productDetail.addedToWishlistMsg', { name: product.value.name }));
  } catch (error) {
    console.error('Failed to add to wishlist:', error);
    popup.value?.show(t('productDetail.failed'), t('productDetail.failedWishlist'), 'error');
  } finally {
    addingToWishlist.value = false;
  }
};

const decreaseQuantity = () => {
  if (quantity.value > 1) quantity.value--;
};

const increaseQuantity = () => {
  if (product.value && quantity.value < product.value.stock) quantity.value++;
};

const handleSubmitReview = async () => {
  if (!auth.isLoggedIn) {
    popup.value?.show(t('productDetail.loginRequired'), t('productDetail.loginToReview'), 'error');
    return;
  }

  if (!reviewForm.value.comment.trim()) {
    reviewError.value = t('productDetail.reviewErrorComment');
    return;
  }

  if (reviewForm.value.comment.trim().length < 10) {
    reviewError.value = t('productDetail.reviewErrorLength');
    return;
  }

  reviewError.value = '';
  submittingReview.value = true;
  try {
    const response = await createReview(product.value.id, {
      ...reviewForm.value,
      product_id: product.value.id
    });

    // Optimistically add the new review to the local list so it appears immediately
    const newReview = response.data?.data?.data || response.data?.data || response.data || {
      id: 'temp-' + Date.now(),
      rating: reviewForm.value.rating,
      comment: reviewForm.value.comment.trim(),
      user: auth.user ? { name: auth.user.name } : { name: t('productDetail.anonymous') },
      created_at: new Date().toISOString()
    };
    reviews.value.unshift(newReview);

    reviewForm.value = { rating: 5, comment: '' };
    showReviewForm.value = false;

    // Try to fetch fresh reviews from the backend in the background
    fetchReviews();

    popup.value?.show(t('productDetail.reviewSubmitted'), t('productDetail.reviewSuccess'));
  } catch (error) {
    const msg = error.response?.data?.message || t('productDetail.failedReview');
    popup.value?.show('Failed', msg, 'error');
    console.error(error);
  } finally {
    submittingReview.value = false;
  }
};

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0;
  const sum = reviews.value.reduce((acc, review) => acc + review.rating, 0);
  return (sum / reviews.value.length).toFixed(1);
});

const ratingDistribution = computed(() => {
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.value.forEach((r) => { if (dist[r.rating] !== undefined) dist[r.rating]++; });
  return dist;
});

const isWishlisted = computed(() =>
  (wishlist.items || []).some((item) => item.id === product.value?.id || item.product_id === product.value?.id)
);

onMounted(async () => {
  await fetchProduct();
  await fetchRelated();
  await fetchReviews();
});

onUnmounted(() => {
  cancelled = true;
});
</script>

<template>
  <MainLayout>
    <!-- Loading: Skeleton -->
    <div v-if="loading" class="skeleton-page">
      <div class="skeleton-breadcrumb"><span></span><span></span><span></span></div>
      <div class="skeleton-layout">
        <div class="skeleton-image-block">
          <div class="skeleton-image"></div>
        </div>
        <div class="skeleton-info">
          <div class="s-category"></div>
          <div class="s-title"></div>
          <div class="s-price"></div>
          <div class="s-desc"></div>
          <div class="s-desc short"></div>
          <div class="s-meta"></div>
          <div class="s-actions"><span></span><span></span></div>
        </div>
      </div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="error-state">
      <div class="error-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
        </svg>
      </div>
      <p>{{ error }}</p>
      <RouterLink to="/products" class="btn-primary-action">
        {{ t('productDetail.browseProducts') }}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </RouterLink>
    </div>

    <!-- Product Detail -->
    <div v-else-if="product" class="product-detail">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <RouterLink to="/">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>            {{ t('productDetail.home') }}
        </RouterLink>
        <svg class="sep" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m9 18 6-6-6-6" />
        </svg>
        <RouterLink to="/products">{{ t('productDetail.products') }}</RouterLink>
        <svg class="sep" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m9 18 6-6-6-6" />
        </svg>
        <span class="current">{{ product.name }}</span>
      </nav>

      <!-- Main Layout -->
      <div v-scroll-reveal class="product-layout">
        <!-- Image -->
        <div class="image-section">
          <div
            class="image-card"
            :class="{ zoomed: imageZoomed }"
            @click="imageZoomed = !imageZoomed"
          >
            <div class="image-shimmer" v-if="!imageLoaded"></div>
            <img
              :src="`${storageUrl}/${product.image}`"
              :alt="product.name"
              class="product-image"
              :class="{ loaded: imageLoaded }"
              @load="imageLoaded = true"
              @error="handleImageError"
            />

            <!-- Zoom hint -->
            <div class="zoom-hint" v-if="imageLoaded">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /><path d="M11 8v6M8 11h6" />
              </svg>
              <span>{{ imageZoomed ? t('productDetail.clickToClose') : t('productDetail.clickToZoom') }}</span>
            </div>

            <!-- Stock badge -->
            <span class="stock-badge" :class="product.stock > 0 ? 'in-stock' : 'out-stock'">
              <span class="badge-dot"></span>
              {{ product.stock > 0 ? t('productDetail.inStock') : t('productDetail.outOfStock') }}
            </span>

            <!-- Wishlist button (floating on image) -->
            <button
              class="wishlist-btn"
              @click.stop="handleAddToWishlist"
              :disabled="addingToWishlist"
              :class="{ active: isWishlisted }"
              title="Add to wishlist"
            >
              <span v-if="addingToWishlist" class="mini-spinner"></span>
              <svg v-else width="20" height="20" viewBox="0 0 24 24"
                :fill="isWishlisted ? 'currentColor' : 'none'"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.62a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>

          <!-- Image thumbnails -->
          <div class="image-thumbs" v-if="imageLoaded">
            <div class="thumb active">
              <img :src="`${storageUrl}/${product.image}`" :alt="product.name" @error="handleImageError" />
            </div>
            <div class="thumb thumb-more">
              <div class="thumb-overlay">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                </svg>
                <span>+3</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Info -->
        <div class="info-section">
          <div class="info-top">
            <span class="category-badge">{{ product.category?.name }}</span>
          </div>

          <h1 class="product-name">{{ product.name }}</h1>

          <!-- Price & stock row -->
          <div class="price-row">
            <div class="price-main">
              <span class="price">${{ Number(product.price).toFixed(2) }}</span>
              <span class="price-unit">{{ t('productDetail.perPiece') }}</span>
            </div>
            <div class="stock-status" :class="product.stock > 0 ? 'available' : 'unavailable'">
              <span class="status-dot"></span>
              <span v-if="product.stock > 0 && product.stock <= 5" class="status-text low">
                {{ t('productDetail.onlyLeft', { count: product.stock }) }}
              </span>
              <span v-else-if="product.stock > 0" class="status-text">In Stock</span>
              <span v-else class="status-text">Out of Stock</span>
            </div>
          </div>

          <!-- Quick highlights -->
          <div class="highlights">
            <div class="highlight-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ t('productDetail.farmFreshQuality') }}</span>
            </div>
            <div class="highlight-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ t('productDetail.freeShippingOver') }}</span>
            </div>
            <div class="highlight-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{{ t('productDetail.satisfactionGuarantee') }}</span>
            </div>
          </div>

          <!-- Description -->
          <p class="description">{{ product.description }}</p>

          <!-- Quantity + Add to Cart row -->
          <div class="buy-row">
            <div class="quantity-selector">
              <button class="qty-btn" @click="decreaseQuantity" :disabled="quantity <= 1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14" />
                </svg>
              </button>
              <div class="qty-value-wrapper">
                <span class="qty-value">{{ quantity }}</span>
              </div>
              <button class="qty-btn" @click="increaseQuantity" :disabled="quantity >= product.stock">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </div>

            <button
              class="add-cart-btn"
              :disabled="product.stock === 0 || addingToCart"
              @click="handleAddToCart"
            >
              <svg v-if="!addingToCart" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span v-if="addingToCart" class="btn-spinner"></span>
              <span>{{ addingToCart ? t('productDetail.addingToCart') : product.stock > 0 ? t('productDetail.addToCart') : t('productDetail.outOfStock') }}</span>
            </button>
          </div>

          <!-- Extra actions row -->
          <div class="extra-actions">
            <button
              class="extra-btn wishlist-btn-text"
              :class="{ active: isWishlisted }"
              @click="handleAddToWishlist"
              :disabled="addingToWishlist"
            >
              <svg width="16" height="16" viewBox="0 0 24 24"
                :fill="isWishlisted ? 'currentColor' : 'none'"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.62a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {{ isWishlisted ? t('productDetail.savedToWishlist') : t('productDetail.addToWishlist') }}
            </button>

            <RouterLink to="/products" class="extra-btn back-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {{ t('productDetail.backToProducts') }}
            </RouterLink>
          </div>

          <!-- Meta details -->
          <div class="meta-panel">
            <div class="meta-item">
              <span class="meta-label">{{ t('productDetail.category') }}</span>
              <span class="meta-value">{{ product.category?.name }}</span>
            </div>
            <div class="meta-divider"></div>
            <div class="meta-item">
              <span class="meta-label">{{ t('productDetail.stockStatus') }}</span>
              <span class="meta-value" :class="product.stock > 0 ? 'text-green' : 'text-red'">
                {{ product.stock > 0 ? t('productDetail.available', { count: product.stock }) : t('productDetail.outOfStock') }}
              </span>
            </div>
            <div class="meta-divider"></div>
            <div class="meta-item">
              <span class="meta-label">{{ t('productDetail.delivery') }}</span>
              <span class="meta-value">{{ t('productDetail.deliveryEstimate') }}</span>
            </div>
          </div>

          <!-- Trust badges -->
          <div class="trust-badges">
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>{{ t('productDetail.secureCheckout') }}</span>
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>{{ t('productDetail.freshnessGuarantee') }}</span>
            </div>
            <div class="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
              <span>{{ t('productDetail.ecoPackaging') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <section v-if="relatedProducts.length > 0" v-scroll-reveal class="related-section">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">{{ t('productDetail.youMightAlsoLike') }}</span>
            <h2 class="section-title">{{ t('productDetail.relatedFruits') }}</h2>
          </div>
          <RouterLink to="/products" class="see-all">
            {{ t('productDetail.viewAll') }}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </RouterLink>
        </div>
        <div class="related-grid" data-scroll-reveal-stagger>
          <ProductCard
            v-for="p in relatedProducts"
            :key="p.id"
            :product="p"
            v-scroll-reveal
          />
        </div>
      </section>

      <!-- Reviews -->
      <section v-scroll-reveal class="reviews-section">
        <div class="reviews-header">
          <div>
            <span class="section-eyebrow">{{ t('productDetail.customerFeedback') }}</span>
            <h2 class="section-title">{{ t('productDetail.reviews') }}</h2>
          </div>
        </div>

        <!-- Rating overview -->
        <div class="rating-overview" v-if="reviews.length > 0">
          <div class="rating-big">
            <span class="rating-number">{{ averageRating }}</span>
            <div class="rating-stars-display">
              <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= Math.round(Number(averageRating)) }">★</span>
            </div>
            <span class="rating-total">            {{ reviews.length }} {{ reviews.length === 1 ? t('productDetail.review') : t('productDetail.reviews') }}</span>
          </div>
          <div class="rating-bars">
            <div v-for="star in 5" :key="star" class="bar-row">
              <span class="bar-label">{{ 6 - star }} ★</span>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{ width: reviews.length > 0 ? `${(ratingDistribution[6 - star] / reviews.length) * 100}%` : '0%' }"
                ></div>
              </div>
              <span class="bar-count">{{ ratingDistribution[6 - star] }}</span>
            </div>
          </div>
        </div>

        <!-- Write review button -->
        <div class="review-actions-bar">
          <button
            v-if="auth.isLoggedIn && !showReviewForm"
            @click="showReviewForm = true"
            class="btn-write-review"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {{ t('productDetail.writeReview') }}
          </button>
          <p v-else-if="!auth.isLoggedIn" class="login-to-review">
            <RouterLink to="/login">{{ t('auth.signIn') }}</RouterLink> {{ t('productDetail.loginToReview') }}
          </p>
        </div>

        <!-- Review form -->
        <div v-if="showReviewForm" class="review-form-card">
          <h3>{{ t('productDetail.shareExperience') }}</h3>
          <form @submit.prevent="handleSubmitReview">
            <div class="form-group">
              <label>{{ t('productDetail.rating') }}</label>
              <div class="rating-selector">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  @click="reviewForm.rating = star"
                  class="star-btn"
                  :class="{ active: star <= reviewForm.rating }"
                  :title="`${star} star${star > 1 ? 's' : ''}`"
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" :fill="star <= reviewForm.rating ? '#f59e0b' : 'none'" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label for="comment">{{ t('productDetail.yourReview') }}</label>
              <textarea
                id="comment"
                v-model="reviewForm.comment"
                :placeholder="t('productDetail.reviewPlaceholder')"
                rows="4"
                required
                :disabled="submittingReview"
                :class="{ 'input-error': reviewError }"
              ></textarea>
              <span v-if="reviewError" class="field-error">{{ reviewError }}</span>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary-action small" :disabled="submittingReview">
                <span v-if="submittingReview" class="btn-spinner light"></span>
                <span v-else>{{ t('productDetail.submitReview') }}</span>
              </button>
              <button type="button" @click="showReviewForm = false" class="btn-cancel" :disabled="submittingReview">
                {{ t('productDetail.cancel') }}
              </button>
            </div>
          </form>
        </div>

        <!-- Loading reviews -->
        <div v-if="loadingReviews" class="loading-state-inline">
          <div class="spinner"></div>
          <p>{{ t('productDetail.loadingReviews') }}</p>
        </div>

        <!-- Empty reviews -->
        <div v-else-if="reviews.length === 0" class="empty-reviews">
          <div class="empty-reviews-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <p>{{ t('productDetail.noReviewsYet') }}</p>
        </div>

        <!-- Reviews list -->
        <div v-else class="reviews-list">
          <div v-for="review in reviews" :key="review.id" class="review-card">
            <div class="review-avatar">
              {{ (review.user?.name || 'A').charAt(0).toUpperCase() }}
            </div>
            <div class="review-body">
              <div class="review-top">
                <span class="reviewer-name">                {{ review.user?.name || t('productDetail.anonymous') }}</span>
                <span class="review-date">{{ new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }}</span>
              </div>
              <div class="review-rating-stars">
                <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= review.rating }">★</span>
              </div>
              <p class="review-comment">{{ review.comment }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>


    <CartPopup ref="popup" />
  </MainLayout>
</template>

<style scoped>
/* ─── Skeleton Loading ─── */
.skeleton-page {
  width: 100%;
}

.skeleton-breadcrumb {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}
.skeleton-breadcrumb span {
  height: 14px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--gray-100), var(--gray-50), var(--gray-100));
  background-size: 200% 100%;
  animation: skShimmer 1.2s ease-in-out infinite;
}
.skeleton-breadcrumb span:nth-child(1) { width: 60px; }
.skeleton-breadcrumb span:nth-child(2) { width: 80px; }
.skeleton-breadcrumb span:nth-child(3) { width: 140px; }

.skeleton-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}

.skeleton-image-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.skeleton-image {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 16px;
  background: linear-gradient(90deg, var(--gray-100), var(--gray-50), var(--gray-100));
  background-size: 200% 100%;
  animation: skShimmer 1.2s ease-in-out infinite;
}

.skeleton-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 8px;
}
.s-category { width: 110px; height: 22px; border-radius: 6px; background: var(--gray-100); }
.s-title { width: 80%; height: 32px; border-radius: 8px; background: var(--gray-100); }
.s-price { width: 140px; height: 36px; border-radius: 8px; background: var(--gray-100); }
.s-desc { width: 100%; height: 16px; border-radius: 6px; background: var(--gray-100); }
.s-desc.short { width: 65%; }
.s-meta { width: 100%; height: 60px; border-radius: 12px; background: var(--gray-100); }
.s-actions { display: flex; gap: 12px; }
.s-actions span { height: 48px; border-radius: 12px; background: var(--gray-100); }
.s-actions span:first-child { width: 60%; }
.s-actions span:last-child { flex: 1; }

@keyframes skShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ─── Error ─── */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px;
  color: var(--gray-500);
  text-align: center;
}
.error-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #fef2f2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #dc2626;
  margin-bottom: 4px;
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
  text-decoration: none;
  transition: all 0.25s ease;
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.2);
}
.btn-primary-action:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(13, 148, 136, 0.3); }
.btn-primary-action.small { padding: 10px 20px; font-size: 13px; }

/* ─── Product Detail ─── */
.product-detail {
  animation: fadeInUp 0.4s ease;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ─── Breadcrumb ─── */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--gray-500);
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.breadcrumb a {
  color: var(--gray-500);
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.breadcrumb a:hover { color: var(--teal-600); }
.sep { color: var(--gray-300); width: 14px; }
.current { color: var(--gray-800); font-weight: 600; }

/* ─── Product Layout ─── */
.product-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  margin-bottom: 56px;
}

/* ─── Image Section ─── */
.image-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.image-card {
  position: relative;
  width: 100%;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--gray-200);
  background: linear-gradient(135deg, var(--gray-50), #f0f4f8);
  cursor: zoom-in;
  transition: all 0.3s ease;
}
.image-card.zoomed {
  cursor: zoom-out;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.1);
}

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

.product-image {
  width: 100%;
  height: 480px;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.product-image.loaded { opacity: 1; }
.image-card.zoomed .product-image { transform: scale(1.5); }

/* Zoom hint */
.zoom-hint {
  position: absolute;
  bottom: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: rgba(255,255,255,0.9);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--gray-500);
  z-index: 3;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}
.image-card:hover .zoom-hint { opacity: 1; }

/* Stock badge */
.stock-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  z-index: 4;
}
.stock-badge.in-stock {
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  color: var(--emerald-600);
  box-shadow: 0 2px 8px rgba(15,23,42,0.06);
  border: 1px solid rgba(5,150,105,0.15);
}
.stock-badge.out-stock {
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  color: #dc2626;
  box-shadow: 0 2px 8px rgba(15,23,42,0.06);
  border: 1px solid rgba(220,38,38,0.15);
}
.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

/* Wishlist button (floating) */
.wishlist-btn {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  color: var(--gray-500);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(15,23,42,0.08);
}
.wishlist-btn:hover:not(:disabled) {
  background: #fef2f2;
  color: #e11d48;
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(225,29,72,0.2);
}
.wishlist-btn.active { color: #e11d48; background: #fef2f2; }
.wishlist-btn:disabled { cursor: wait; }

/* Thumbnails */
.image-thumbs {
  display: flex;
  gap: 8px;
}
.thumb {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}
.thumb.active { border-color: var(--teal-500); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb-more {
  border: 2px dashed var(--gray-200);
  cursor: default;
}
.thumb-overlay {
  width: 100%;
  height: 100%;
  background: var(--gray-50);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: var(--gray-400);
  font-size: 11px;
  font-weight: 600;
}
.thumb-overlay svg { opacity: 0.5; }

/* ─── Info Section ─── */
.info-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
}

.info-top { display: flex; align-items: center; gap: 10px; }

.category-badge {
  display: inline-block;
  background: var(--teal-50);
  color: var(--teal-700);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 1px solid var(--teal-200);
}

.product-name {
  font-size: 30px;
  font-weight: 800;
  color: var(--gray-900);
  line-height: 1.25;
  letter-spacing: -0.5px;
}

/* Price row */
.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
  border-top: 1px solid var(--gray-100);
  border-bottom: 1px solid var(--gray-100);
}
.price-main {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.price { font-size: 34px; font-weight: 800; color: var(--emerald-600); letter-spacing: -1px; }
.price-unit { font-size: 14px; color: var(--gray-400); font-weight: 500; }

.stock-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}
.stock-status.available { background: #ecfdf5; color: var(--emerald-600); }
.stock-status.unavailable { background: #fef2f2; color: #dc2626; }
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}
.status-text.low { color: #d97706; }

/* Highlights */
.highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.highlight-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--gray-600);
  padding: 5px 12px;
  background: var(--gray-50);
  border-radius: 8px;
  border: 1px solid var(--gray-100);
}
.highlight-item svg { color: var(--teal-500); flex-shrink: 0; }

/* Description */
.description {
  font-size: 15px;
  color: var(--gray-600);
  line-height: 1.8;
  margin: 4px 0;
}

/* Buy row */
.buy-row {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 12px;
}
.qty-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--gray-700);
}
.qty-btn:hover:not(:disabled) {
  background: var(--teal-50);
  border-color: var(--teal-300);
  color: var(--teal-600);
}
.qty-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.qty-value-wrapper { min-width: 36px; text-align: center; }
.qty-value { font-size: 16px; font-weight: 700; color: var(--gray-800); }

.add-cart-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 8px 18px rgba(13, 148, 136, 0.2);
  position: relative;
  overflow: hidden;
}
.add-cart-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
  transform: translateX(-120%);
  transition: transform 0.42s ease;
}
.add-cart-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(13, 148, 136, 0.3);
}
.add-cart-btn:hover:not(:disabled)::before { transform: translateX(120%); }
.add-cart-btn:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.65s linear infinite;
}

/* Extra actions */
.extra-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}
.extra-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  background: transparent;
  color: var(--gray-500);
}
.extra-btn:hover { background: var(--gray-50); color: var(--gray-700); }
.extra-btn.wishlist-btn-text.active { color: #e11d48; background: #fef2f2; }
.extra-btn.wishlist-btn-text:hover { background: #fef2f2; color: #e11d48; }
.extra-btn.back-btn { text-decoration: none; }

/* Meta panel */
.meta-panel {
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--gray-50);
  border-radius: 12px;
  border: 1px solid var(--gray-100);
}
.meta-item { display: flex; flex-direction: column; gap: 3px; }
.meta-label { font-size: 11px; color: var(--gray-500); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
.meta-value { font-size: 14px; font-weight: 600; color: var(--gray-800); }
.meta-value.text-green { color: var(--emerald-600); }
.meta-value.text-red { color: #dc2626; }
.meta-divider { width: 1px; background: var(--gray-200); }

/* Trust badges */
.trust-badges {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  padding: 14px 18px;
  background: white;
  border: 1px dashed var(--gray-200);
  border-radius: 12px;
}
.trust-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--gray-600);
}
.trust-item svg { color: var(--teal-500); flex-shrink: 0; }

/* ─── Related ─── */
.related-section {
  margin-bottom: 48px;
}

.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
}
.section-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-600);
  margin-bottom: 6px;
  background: var(--teal-50);
  padding: 3px 12px;
  border-radius: 20px;
  border: 1px solid var(--teal-200);
}
.section-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.3px;
}
.see-all {
  font-size: 14px;
  font-weight: 600;
  color: var(--teal-600);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  transition: all 0.2s ease;
  text-decoration: none;
  flex-shrink: 0;
}
.see-all:hover { background: var(--teal-50); color: var(--teal-700); }

.related-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* ─── Reviews Section ─── */
.reviews-section {
  margin-bottom: 0;
  padding: 40px;
  background: white;
  border-radius: 20px;
  border: 1px solid var(--gray-200);
}

.reviews-header { margin-bottom: 24px; }

/* Rating overview */
.rating-overview {
  display: flex;
  gap: 32px;
  padding: 24px;
  background: var(--gray-50);
  border-radius: 14px;
  border: 1px solid var(--gray-100);
  margin-bottom: 24px;
}
.rating-big {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 120px;
}
.rating-number {
  font-size: 42px;
  font-weight: 800;
  color: var(--gray-900);
  line-height: 1;
}
.rating-stars-display .star { font-size: 18px; color: var(--gray-300); }
.rating-stars-display .star.filled { color: #f59e0b; }
.rating-total { font-size: 13px; color: var(--gray-500); }

.rating-bars {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
}
.bar-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bar-label { font-size: 13px; font-weight: 600; color: var(--gray-600); min-width: 32px; }
.bar-track {
  flex: 1;
  height: 8px;
  background: var(--gray-200);
  border-radius: 4px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: #f59e0b;
  border-radius: 4px;
  transition: width 0.6s ease;
}
.bar-count { font-size: 12px; font-weight: 600; color: var(--gray-500); min-width: 20px; text-align: right; }

/* Review actions */
.review-actions-bar {
  margin-bottom: 24px;
}
.btn-write-review {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 10px;
  border: 1.5px solid var(--teal-600);
  background: transparent;
  color: var(--teal-600);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-write-review:hover {
  background: var(--teal-50);
  transform: translateY(-1px);
}
.login-to-review { font-size: 14px; color: var(--gray-500); }
.login-to-review a { color: var(--teal-600); font-weight: 600; }
.login-to-review a:hover { color: var(--teal-700); text-decoration: underline; }

/* Review form */
.review-form-card {
  background: var(--gray-50);
  padding: 24px;
  border-radius: 14px;
  border: 1px solid var(--gray-200);
  margin-bottom: 24px;
  animation: fadeInUp 0.3s ease;
}
.review-form-card h3 { font-size: 17px; font-weight: 700; color: var(--gray-900); margin-bottom: 20px; }
.review-form-card .form-group { margin-bottom: 16px; }
.review-form-card label { display: block; font-size: 13px; font-weight: 600; color: var(--gray-700); margin-bottom: 8px; }

.rating-selector { display: flex; gap: 6px; }
.star-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px;
  transition: transform 0.15s ease;
  line-height: 0;
}
.star-btn:hover { transform: scale(1.15); }
.star-btn.active svg { filter: drop-shadow(0 0 4px rgba(245,158,11,0.3)); }

.review-form-card textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: white;
}
.review-form-card textarea:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}
.review-form-card textarea.input-error { border-color: #dc2626; }
.review-form-card textarea.input-error:focus { box-shadow: 0 0 0 3px rgba(220,38,38,0.12); }
.field-error { font-size: 12px; color: #dc2626; font-weight: 500; }

.form-actions { display: flex; gap: 10px; align-items: center; }
.btn-cancel {
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid var(--gray-200);
  background: white;
  color: var(--gray-600);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-cancel:hover { background: var(--gray-50); }

/* Loading inline */
.loading-state-inline {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px;
  color: var(--gray-500);
}
.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--gray-200);
  border-top-color: var(--teal-600);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
.mini-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid var(--teal-100);
  border-top-color: var(--teal-700);
  border-radius: 50%;
  animation: spin 0.65s linear infinite;
}

/* Empty reviews */
.empty-reviews {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px;
  color: var(--gray-500);
  text-align: center;
  background: var(--gray-50);
  border-radius: 14px;
  border: 1px solid var(--gray-100);
}
.empty-reviews-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-400);
}

/* Reviews list */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.review-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 14px;
  border: 1px solid var(--gray-200);
  transition: all 0.25s ease;
}
.review-card:hover {
  border-color: var(--teal-200);
  box-shadow: 0 4px 12px rgba(15,23,42,0.04);
}
.review-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}
.review-body { flex: 1; min-width: 0; }
.review-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 4px;
}
.reviewer-name { font-size: 15px; font-weight: 600; color: var(--gray-800); }
.review-date { font-size: 12px; color: var(--gray-400); }
.review-rating-stars { margin-bottom: 8px; }
.review-rating-stars .star { font-size: 14px; color: var(--gray-300); }
.review-rating-stars .star.filled { color: #f59e0b; }
.review-comment { font-size: 14px; color: var(--gray-600); line-height: 1.7; margin: 0; }

/* ─── Responsive ─── */
@media (max-width: 1100px) {
  .related-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 992px) {
  .product-layout { grid-template-columns: 1fr; gap: 28px; }
  .skeleton-layout { grid-template-columns: 1fr; }
  .product-image { height: 380px; }
  .related-grid { grid-template-columns: repeat(2, 1fr); }
  .rating-overview { flex-direction: column; align-items: center; }
  .rating-bars { width: 100%; }
}

@media (max-width: 768px) {
  .product-name { font-size: 24px; }
  .price { font-size: 28px; }
  .product-image { height: 300px; }
  .buy-row { flex-direction: column; }
  .related-grid { grid-template-columns: repeat(2, 1fr); }
  .reviews-section { padding: 28px 24px; }
  .meta-panel { flex-wrap: wrap; gap: 12px; }
  .meta-divider { display: none; }
}

@media (max-width: 576px) {
  .related-grid { grid-template-columns: 1fr; }
  .reviews-section { padding: 24px 16px; }
  .product-name { font-size: 22px; }
  .product-image { height: 260px; }
  .price-row { flex-direction: column; align-items: flex-start; gap: 8px; }
  .review-card { flex-direction: column; align-items: flex-start; }
  .review-top { flex-direction: column; align-items: flex-start; gap: 4px; }
  .trust-badges { flex-direction: column; gap: 10px; }
  .extra-actions { flex-direction: column; }
}
</style>
