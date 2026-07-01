<script setup>
import { ref, onMounted, onUnmounted } from "vue";

import MainLayout from "../layouts/MainLayout.vue";
import ProductCard from "../components/products/ProductCard.vue";
import HeroSlider from "../components/home/HeroSlider.vue";
import { useI18n } from "vue-i18n";

import { getProducts } from "../api/product";
import { getCategories as fetchCategories } from "../api/category";

const featuredProducts = ref([]);
const seasonalProducts = ref([]);
const categories = ref([]);
const loadingProducts = ref(false);
const loadingSeasonal = ref(false);
const loadingCategories = ref(false);
let cancelled = false;

const fetchFeaturedProducts = async () => {
  loadingProducts.value = true;
  try {
    const response = await getProducts();
    if (cancelled) return;
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    const featuredData = Array.isArray(raw) ? raw : [];
    featuredProducts.value = featuredData.slice(0, 8);
  } catch (e) {
    if (!cancelled) console.error("Failed to fetch featured products:", e);
  } finally {
    if (!cancelled) loadingProducts.value = false;
  }
};

const fetchSeasonalProducts = async () => {
  loadingSeasonal.value = true;
  try {
    const response = await getProducts();
    if (cancelled) return;
    // Show a different slice for seasonal
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    const seasonalData = Array.isArray(raw) ? raw : [];
    seasonalProducts.value = seasonalData.slice(4, 10);
  } catch (e) {
    if (!cancelled) console.error("Failed to fetch seasonal products:", e);
  } finally {
    if (!cancelled) loadingSeasonal.value = false;
  }
};

const loadCategories = async () => {
  loadingCategories.value = true;
  try {
    const response = await fetchCategories();
    if (cancelled) return;
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    const catData = Array.isArray(raw) ? raw : [];
    categories.value = catData.slice(0, 6);
  } catch (e) {
    if (!cancelled) console.error("Failed to load categories:", e);
  } finally {
    if (!cancelled) loadingCategories.value = false;
  }
};

onMounted(() => {
  fetchFeaturedProducts();
  fetchSeasonalProducts();
  loadCategories();
});

onUnmounted(() => {
  cancelled = true;
});

const categoryGradients = [
  { bg: 'linear-gradient(135deg, #f0fdfa, #ccfbf1)', icon: 'var(--teal-600)', hover: 'var(--teal-600)' },
  { bg: 'linear-gradient(135deg, #fef3c7, #fde68a)', icon: '#d97706', hover: '#d97706' },
  { bg: 'linear-gradient(135deg, #ede9fe, #ddd6fe)', icon: '#7c3aed', hover: '#7c3aed' },
  { bg: 'linear-gradient(135deg, #fce7f3, #fbcfe8)', icon: '#db2777', hover: '#db2777' },
  { bg: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', icon: '#2563eb', hover: '#2563eb' },
  { bg: 'linear-gradient(135deg, #fef2f2, #fecaca)', icon: '#dc2626', hover: '#dc2626' },
];

const categoryIcons = [
  'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z M3 6h18 M16 10a4 4 0 0 1-8 0',
  'M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
  'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8Z',
  'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  'M9 18V5l12-2v13 M6 9l3-3 3 3',
  'M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
];

const features = [
  {
    icon: 'M5 8h14M5 8a2 2 0 1 1 0-4h14a2 2 0 1 1 0 4M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8',
    title: 'Free Shipping',
    desc: 'Free delivery on all orders over $50. Your fruits arrive fresh, fast, and hassle-free.',
  },
  {
    icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    title: 'Farm-Fresh Guarantee',
    desc: 'Hand-picked at peak ripeness. If you\'re not satisfied, we\'ll replace your order free of charge.',
  },
  {
    icon: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z M4 22v-7',
    title: 'Easy Returns',
    desc: 'Not happy with your fruit? Return any item within 30 days for a full refund, no questions asked.',
  },
  {
    icon: 'M12 20V10 M18 20V5 M6 20v-4',
    title: '24/7 Support',
    desc: 'Our fruit experts are here around the clock to help you pick the perfect produce.',
  },
];

const testimonials = [
  {
    quote: "The mangoes from FreshHarvest are incredible — so sweet and juicy! You can really taste the difference when fruit is properly sourced.",
    name: "Srey Mom",
    role: "Regular Customer",
    rating: 5,
  },
  {
    quote: "I've been getting the weekly fruit box for 3 months now. It's always a delightful surprise and the quality is consistently excellent!",
    name: "David Chen",
    role: "Subscription Member",
    rating: 5,
  },
  {
    quote: "Ordered dragon fruit for a party and everyone was blown away. Fast delivery, beautiful presentation, and the taste was unmatched.",
    name: "Linda Mok",
    role: "Verified Buyer",
    rating: 5,
  },
];

const { t } = useI18n();

const email = ref("");
const newsletterSubmitted = ref(false);

const submitNewsletter = () => {
  if (email.value.trim()) {
    newsletterSubmitted.value = true;
    window.showToast?.(t('home.newsletterSuccess'), "success");
    email.value = "";
    setTimeout(() => { newsletterSubmitted.value = false; }, 3000);
  }
};
</script>

<template>
  <MainLayout>
    <HeroSlider />

    <!-- Categories Section -->
    <section v-scroll-reveal class="categories-section">
      <div class="section-header">
        <div>
          <h2 class="section-title">{{ t('home.shopByCategory') }}</h2>
          <p class="section-subtitle">{{ t('home.exploreCollections') }}</p>
        </div>
        <RouterLink to="/products" class="see-all">
          {{ t('home.viewAllCategories') }}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>

      <div v-if="loadingCategories" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else class="categories-grid" data-scroll-reveal-stagger>
        <RouterLink
          v-for="(cat, index) in categories"
          :key="cat.id"
          :to="{ path: '/products', query: { category: cat.id } }"
          class="category-card"
          :style="{ background: categoryGradients[index % categoryGradients.length].bg }"
        >
          <div class="cat-icon" :style="{ color: categoryGradients[index % categoryGradients.length].icon }">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path :d="categoryIcons[index % categoryIcons.length]" />
            </svg>
          </div>
          <span class="cat-name">{{ cat.name }}</span>
        </RouterLink>
      </div>
    </section>

    <!-- Featured Products Section -->
    <section v-scroll-reveal class="featured-section">
      <div class="section-header">
        <div>
          <h2 class="section-title">{{ t('home.featuredFruits') }}</h2>
          <p class="section-subtitle">{{ t('home.topPicks') }}</p>
        </div>
        <RouterLink to="/products" class="see-all">
          {{ t('home.seeAllProducts') }}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>

      <div v-if="loadingProducts" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else class="product-grid" data-scroll-reveal-stagger>
        <ProductCard
          v-for="product in featuredProducts"
          :key="product.id"
          :product="product"
          v-scroll-reveal
        />
      </div>
    </section>

    <!-- Seasonal Picks Section -->
    <section v-scroll-reveal class="seasonal-section">
      <div class="seasonal-header">
        <div class="seasonal-badge-wrapper">
          <span class="seasonal-badge">🌿 {{ t('home.inSeasonNow') }}</span>
        </div>
        <h2 class="section-title">{{ t('home.seasonalPicks') }}</h2>
        <p class="section-subtitle">{{ t('home.seasonalDesc') }}</p>
      </div>

      <div v-if="loadingSeasonal" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else class="product-grid" data-scroll-reveal-stagger>
        <ProductCard
          v-for="product in seasonalProducts"
          :key="product.id"
          :product="product"
          v-scroll-reveal
        />
      </div>
    </section>

    <!-- Farm Promise Section -->
    <section v-scroll-reveal="'fade-left'" class="promise-section">
      <div class="promise-content">
        <div class="promise-text">
          <span class="promise-eyebrow">{{ t('home.ourPromise') }}</span>
          <h2>{{ t('home.promiseTitle') }}</h2>
          <p>{{ t('home.promiseDesc') }}</p>
          <ul class="promise-list">
            <li>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ t('home.promiseList1') }}
            </li>
            <li>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ t('home.promiseList2') }}
            </li>
            <li>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ t('home.promiseList3') }}
            </li>
            <li>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ t('home.promiseList4') }}
            </li>
          </ul>
        </div>
        <div class="promise-visual">
          <div class="promise-icon-grid">
            <div class="promise-icon-card">
              <span class="promise-emoji">🌾</span>
              <span>{{ t('home.localFarms') }}</span>
            </div>
            <div class="promise-icon-card">
              <span class="promise-emoji">🧑‍🌾</span>
              <span>{{ t('home.handPicked') }}</span>
            </div>
            <div class="promise-icon-card">
              <span class="promise-emoji">📦</span>
              <span>{{ t('home.sustainable') }}</span>
            </div>
            <div class="promise-icon-card">
              <span class="promise-emoji">🚚</span>
              <span>{{ t('home.fastDelivery') }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section v-scroll-reveal class="testimonials-section">
      <div class="testimonials-header">
        <span class="testimonials-eyebrow">{{ t('home.whatCustomersSay') }}</span>
        <h2 class="section-title">{{ t('home.lovedByFruitLovers') }}</h2>
        <p class="section-subtitle">{{ t('home.testimonialsDesc') }}</p>
      </div>
      <div class="testimonials-grid" data-scroll-reveal-stagger>
        <div v-for="(t, index) in testimonials" :key="index" class="testimonial-card" v-scroll-reveal>
          <div class="testimonial-stars">
            <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= t.rating }">★</span>
          </div>
          <p class="testimonial-quote">"{{ t.quote }}"</p>
          <div class="testimonial-author">
            <div class="testimonial-avatar">{{ t.name.charAt(0) }}</div>
            <div>
              <div class="testimonial-name">{{ t.name }}</div>
              <div class="testimonial-role">{{ t.role }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Us Section -->
    <section v-scroll-reveal class="features-section">
      <div class="features-header">
        <span class="features-eyebrow">{{ t('home.whyChooseUs') }}</span>
        <h2 class="section-title">{{ t('home.whyChooseTitle') }}</h2>
        <p class="section-subtitle">{{ t('home.whyChooseDesc') }}</p>
      </div>
      <div class="features-grid" data-scroll-reveal-stagger>
        <div v-for="(feature, index) in features" :key="index" class="feature-card" v-scroll-reveal>
          <div class="feature-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path :d="feature.icon" />
            </svg>
          </div>
          <h3 class="feature-title">{{ feature.title }}</h3>
          <p class="feature-desc">{{ feature.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Promo Banner -->
    <section v-scroll-reveal="'zoom'" class="promo-banner">
      <div class="promo-content">
        <span class="promo-badge">🎉 {{ t('home.promoBadge') }}</span>
        <h2>{{ t('home.promoTitle') }}</h2>
        <p>{{ t('home.promoDesc') }}</p>
        <RouterLink to="/products" class="btn btn-light btn-lg">
          {{ t('home.startShopping') }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>
    </section>

    <!-- Newsletter -->
    <section v-scroll-reveal class="newsletter-section">
      <div class="newsletter-content">
        <div class="newsletter-text">
          <span class="newsletter-eyebrow">{{ t('home.stayFresh') }}</span>
          <h2>{{ t('home.newsletterTitle') }}</h2>
          <p>{{ t('home.newsletterDesc') }}</p>
        </div>
        <form class="newsletter-form" @submit.prevent="submitNewsletter">
          <div class="newsletter-input-group">
            <svg class="newsletter-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            <input
              v-model="email"
              type="email"
              :placeholder="t('home.enterEmail')"
              required
            />
          </div>
          <button type="submit" class="btn-subscribe" :disabled="newsletterSubmitted">
            {{ newsletterSubmitted ? t('home.subscribed') : t('home.subscribe') }}
          </button>
        </form>
      </div>
    </section>
  </MainLayout>
</template>

<style scoped>
/* Categories Section */
.categories-section {
  margin-bottom: 56px;
}

.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
}

.see-all {
  font-size: 14px;
  font-weight: 600;
  color: var(--teal-600);
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.see-all:hover {
  color: var(--teal-700);
  background: var(--teal-50);
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}

.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 28px 16px;
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  transition: all 0.3s ease;
  text-align: center;
  cursor: pointer;
}

.category-card:hover {
  border-color: var(--gray-200);
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.cat-icon {
  width: 52px;
  height: 52px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
}

.category-card:hover .cat-icon {
  background: white;
  box-shadow: var(--shadow-md);
}

.cat-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--gray-700);
}

/* Featured + Seasonal Products Section */
.featured-section,
.seasonal-section {
  margin-bottom: 56px;
}

.seasonal-header {
  text-align: center;
  margin-bottom: 28px;
}

.seasonal-badge-wrapper {
  margin-bottom: 12px;
}

.seasonal-badge {
  display: inline-block;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #92400e;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 18px;
  border-radius: 20px;
  border: 1px solid #fbbf24;
  letter-spacing: 0.3px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px;
}

/* Promise Section */
.promise-section {
  margin-bottom: 56px;
  background: white;
  border-radius: var(--radius-xl);
  border: 1px solid var(--gray-200);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.promise-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
}

.promise-text {
  padding: 48px 40px;
}

.promise-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-600);
  margin-bottom: 12px;
  background: var(--teal-50);
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid var(--teal-200);
}

.promise-text h2 {
  font-size: 28px;
  font-weight: 800;
  color: var(--gray-900);
  margin-bottom: 14px;
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.promise-text > p {
  font-size: 15px;
  color: var(--gray-600);
  line-height: 1.7;
  margin-bottom: 24px;
}

.promise-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.promise-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  font-weight: 500;
  color: var(--gray-700);
}

.promise-list li svg {
  color: var(--teal-600);
  flex-shrink: 0;
}

.promise-visual {
  background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.promise-icon-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.promise-icon-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px 20px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.6);
  transition: all 0.3s ease;
}

.promise-icon-card:hover {
  background: white;
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(13, 148, 136, 0.08);
}

.promise-emoji {
  font-size: 36px;
}

.promise-icon-card span:last-child {
  font-size: 13px;
  font-weight: 600;
  color: var(--gray-700);
}

/* Testimonials */
.testimonials-section {
  margin-bottom: 56px;
  padding: 48px;
  background: linear-gradient(135deg, #f0fdfa, #e6f7f4);
  border-radius: var(--radius-xl);
  border: 1px solid var(--teal-200);
}

.testimonials-header {
  text-align: center;
  margin-bottom: 36px;
}

.testimonials-header .section-subtitle {
  margin: 0 auto;
}

.testimonials-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-600);
  margin-bottom: 12px;
  background: rgba(255, 255, 255, 0.8);
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid var(--teal-200);
}

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.testimonial-card {
  background: white;
  border-radius: 16px;
  padding: 28px 24px;
  border: 1px solid var(--gray-200);
  transition: all 0.3s ease;
}

.testimonial-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  border-color: var(--teal-200);
}

.testimonial-stars {
  margin-bottom: 12px;
  font-size: 18px;
}

.star {
  color: var(--gray-300);
}

.star.filled {
  color: #f59e0b;
}

.testimonial-quote {
  font-size: 14px;
  color: var(--gray-600);
  line-height: 1.7;
  font-style: italic;
  margin-bottom: 20px;
}

.testimonial-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.testimonial-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--teal-700));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  flex-shrink: 0;
}

.testimonial-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--gray-800);
}

.testimonial-role {
  font-size: 12px;
  color: var(--gray-400);
}

/* Why Choose Us Section */
.features-section {
  margin-bottom: 56px;
  padding: 48px;
  background: white;
  border-radius: var(--radius-xl);
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
}

.features-header {
  text-align: center;
  margin-bottom: 40px;
}

.features-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-600);
  margin-bottom: 12px;
  background: var(--teal-50);
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid var(--teal-200);
}

.features-header .section-title {
  margin-bottom: 8px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.feature-card {
  text-align: center;
  padding: 24px;
  border-radius: var(--radius-md);
  transition: all 0.3s ease;
}

.feature-card:hover {
  background: var(--gray-50);
  transform: translateY(-2px);
}

.feature-icon-wrapper {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--teal-50), var(--teal-100));
  color: var(--teal-600);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.feature-card:hover .feature-icon-wrapper {
  background: linear-gradient(135deg, var(--teal-600), var(--teal-700));
  color: white;
  box-shadow: 0 8px 16px rgba(13, 148, 136, 0.2);
}

.feature-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 8px;
}

.feature-desc {
  font-size: 13px;
  color: var(--gray-500);
  line-height: 1.6;
}

/* Promo Banner */
.promo-banner {
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%);
  border-radius: var(--radius-xl);
  padding: 56px 48px;
  text-align: center;
  position: relative;
  overflow: hidden;
  margin-bottom: 56px;
}

.promo-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 80%, rgba(255,255,255,0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%);
}

.promo-content {
  position: relative;
  z-index: 1;
  max-width: 520px;
  margin: 0 auto;
}

.promo-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.promo-banner h2 {
  font-size: 30px;
  font-weight: 800;
  color: white;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.promo-banner p {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 28px;
}

.promo-banner strong {
  color: var(--teal-200);
}

.btn-lg {
  padding: 14px 32px;
  font-size: 15px;
  border-radius: var(--radius-md);
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.25s ease;
}

.btn-light {
  background: white;
  color: var(--teal-700);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-light:hover {
  background: var(--gray-100);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

/* Newsletter */
.newsletter-section {
  margin-bottom: 0;
  background: var(--gray-900);
  border-radius: var(--radius-xl);
  overflow: hidden;
  position: relative;
}

.newsletter-section::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 80%, rgba(45, 212, 191, 0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 20%, rgba(45, 212, 191, 0.05) 0%, transparent 50%);
}

.newsletter-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 48px;
}

.newsletter-eyebrow {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-300);
  margin-bottom: 8px;
}

.newsletter-text h2 {
  font-size: 24px;
  font-weight: 800;
  color: white;
  margin-bottom: 8px;
  letter-spacing: -0.3px;
}

.newsletter-text p {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
}

.newsletter-form {
  display: flex;
  gap: 10px;
  min-width: 420px;
}

.newsletter-input-group {
  position: relative;
  flex: 1;
}

.newsletter-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.3);
  pointer-events: none;
}

.newsletter-input-group input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  font-size: 14px;
  transition: all 0.2s ease;
}

.newsletter-input-group input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.newsletter-input-group input:focus {
  outline: none;
  border-color: var(--teal-500);
  background: rgba(255, 255, 255, 0.1);
}

.btn-subscribe {
  padding: 12px 28px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  white-space: nowrap;
}

.btn-subscribe:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(13, 148, 136, 0.3);
}

.btn-subscribe:disabled {
  opacity: 0.7;
  cursor: default;
}

/* Responsive */
@media (max-width: 1100px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .testimonials-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .newsletter-form {
    min-width: 320px;
  }
}

@media (max-width: 992px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .features-section {
    padding: 32px 24px;
  }
  .promise-content {
    grid-template-columns: 1fr;
  }
  .promise-text {
    padding: 32px 28px;
  }
  .promise-visual {
    padding: 32px;
  }
  .newsletter-content {
    flex-direction: column;
    text-align: center;
    padding: 36px 28px;
  }
  .newsletter-form {
    min-width: 100%;
  }
}

@media (max-width: 768px) {
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .promo-banner h2 {
    font-size: 24px;
  }
  .features-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .testimonials-grid {
    grid-template-columns: 1fr;
  }
  .testimonials-section {
    padding: 32px 24px;
  }
}

@media (max-width: 576px) {
  .product-grid {
    grid-template-columns: 1fr;
  }
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .promo-banner {
    padding: 32px 24px;
  }
  .promo-banner h2 {
    font-size: 22px;
  }
  .features-section {
    padding: 24px 16px;
  }
  .newsletter-content {
    padding: 28px 20px;
  }
  .newsletter-form {
    flex-direction: column;
  }
}
</style>
