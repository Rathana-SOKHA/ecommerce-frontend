<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import MainLayout from "../../layouts/MainLayout.vue";
import ProductCard from "../../components/products/ProductCard.vue";
import CategorySidebar from "../../components/categories/CategorySidebar.vue";
import { useI18n } from "vue-i18n";

import { getProducts, searchProducts } from "../../api/product";

const products = ref([]);
const keyword = ref("");
const selectedCategory = ref(null);
const loading = ref(false);
const sortBy = ref("default");
const { t } = useI18n();
const route = useRoute();
const router = useRouter();

let debounceTimer = null;
let cancelled = false;

const sortedProducts = computed(() => {
  const list = [...products.value];
  if (sortBy.value === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortBy.value === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }
  return list;
});

const fetchProducts = async () => {
  loading.value = true;
  try {
    const response = await getProducts();
    if (cancelled) return;
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    products.value = Array.isArray(raw) ? raw : [];
  } catch (e) {
    if (!cancelled) console.error("Failed to fetch products:", e);
  } finally {
    if (!cancelled) loading.value = false;
  }
};

const search = async () => {
  loading.value = true;
  try {
    if (!keyword.value.trim()) {
      await fetchProducts();
      return;
    }
    const response = await searchProducts(keyword.value);
    if (cancelled) return;
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    products.value = Array.isArray(raw) ? raw : [];
  } catch (e) {
    if (!cancelled) console.error("Failed to search products:", e);
  } finally {
    if (!cancelled) loading.value = false;
  }
};

const filterByCategory = async (categoryId) => {
  selectedCategory.value = categoryId ? Number(categoryId) : null;
  router.replace({
    path: "/products",
    query: {
      ...route.query,
      category: selectedCategory.value || undefined,
    },
  });
  loading.value = true;
  try {
    if (!categoryId) {
      await fetchProducts();
      return;
    }
    const response = await getProducts();
    if (cancelled) return;
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    const data = Array.isArray(raw) ? raw : [];
    products.value = data.filter(
      (p) => Number(p.category_id) === Number(categoryId),
    );
  } catch (e) {
    if (!cancelled) console.error("Failed to filter products:", e);
  } finally {
    if (!cancelled) loading.value = false;
  }
};

watch(keyword, () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    search();
  }, 500);
});

onMounted(async () => {
  keyword.value = route.query.q || "";
  if (route.query.category) {
    await filterByCategory(route.query.category);
  } else {
    await fetchProducts();
  }
});

onUnmounted(() => {
  cancelled = true;
});
</script>

<template>
  <MainLayout>
    <div class="page">
      <aside v-scroll-reveal="'fade-left'" class="sidebar">
        <CategorySidebar
          :selected-category="selectedCategory"
          @select-category="filterByCategory"
        />
      </aside>

      <section v-scroll-reveal="'fade-right'" class="content">
        <div class="content-header">
          <h1 class="page-title">
            {{ selectedCategory ? t('products.filteredProducts') : t('products.allProducts') }}
          </h1>
          <p class="page-subtitle">
            {{ t('products.productsFound', { count: products.length }) }}
          </p>
        </div>

        <div class="controls">
          <div class="search-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              v-model="keyword"
              :placeholder="t('products.searchPlaceholder')"
              class="search-input"
            />
          </div>

          <select v-model="sortBy" class="sort-select">
            <option value="default">{{ t('products.sortFeatured') }}</option>
            <option value="price-asc">{{ t('products.sortPriceLow') }}</option>
            <option value="price-desc">{{ t('products.sortPriceHigh') }}</option>
          </select>
        </div>

        <div v-if="loading" class="skeleton-grid" aria-label="Loading products">
          <div v-for="item in 6" :key="item" class="product-skeleton">
            <div class="skeleton-image"></div>
            <div class="skeleton-body">
              <span class="skeleton-line wide"></span>
              <span class="skeleton-line"></span>
              <div class="skeleton-row">
                <span class="skeleton-price"></span>
                <span class="skeleton-pill"></span>
              </div>
              <div class="skeleton-actions">
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="products.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <p>{{ t('products.noProductsFound') }}</p>
          <p class="empty-sub">{{ t('products.noProductsHint') }}</p>
        </div>

        <div v-else class="grid" data-scroll-reveal-stagger>
          <ProductCard
            v-for="product in sortedProducts"
            :key="product.id"
            :product="product"
            v-scroll-reveal
          />
        </div>
      </section>
    </div>
  </MainLayout>
</template>

<style scoped>
.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 28px;
  animation: fadeInPage 0.35s ease;
}

@keyframes fadeInPage {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.sidebar {
  position: sticky;
  top: 96px;
  height: fit-content;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.content-header {
  margin-bottom: 4px;
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--gray-500);
}

.controls {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

.search-wrapper {
  position: relative;
  flex: 1;
  min-width: 240px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: var(--gray-400);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 12px 16px 12px 42px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  background: white;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}

.sort-select {
  padding: 12px 36px 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  background: white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;
  appearance: none;
  cursor: pointer;
  color: var(--gray-700);
  transition: border-color 0.2s, box-shadow 0.2s;
  min-width: 180px;
}

.sort-select:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px;
  color: var(--gray-500);
  font-size: 15px;
  background: white;
  border-radius: 14px;
  border: 1px solid var(--gray-200);
  text-align: center;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.product-skeleton {
  overflow: hidden;
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 12px;
}

.skeleton-image {
  aspect-ratio: 4 / 3;
  background: linear-gradient(90deg, var(--gray-100), var(--gray-50), var(--gray-100));
  background-size: 220% 100%;
  animation: shimmer 1.1s ease-in-out infinite;
}

.skeleton-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-line,
.skeleton-price,
.skeleton-pill,
.skeleton-actions span {
  display: block;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--gray-100), var(--gray-50), var(--gray-100));
  background-size: 220% 100%;
  animation: shimmer 1.1s ease-in-out infinite;
}

.skeleton-line {
  width: 70%;
  height: 14px;
}

.skeleton-line.wide {
  width: 92%;
}

.skeleton-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 8px;
}

.skeleton-price {
  width: 70px;
  height: 22px;
}

.skeleton-pill {
  width: 76px;
  height: 24px;
}

.skeleton-actions {
  display: flex;
  gap: 8px;
}

.skeleton-actions span {
  height: 42px;
}

.skeleton-actions span:first-child {
  width: 42%;
}

.skeleton-actions span:last-child {
  flex: 1;
}

@keyframes shimmer {
  0% {
    background-position: 120% 0;
  }

  100% {
    background-position: -120% 0;
  }
}

.empty-sub {
  font-size: 13px;
  color: var(--gray-400);
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .skeleton-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 992px) {
  .page {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
  }

  .grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .skeleton-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 576px) {
  .controls {
    flex-direction: column;
    align-items: stretch;
  }

  .sort-select {
    width: 100%;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .skeleton-grid {
    grid-template-columns: 1fr;
  }
}
</style>
