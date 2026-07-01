<script setup>
import { ref, onMounted } from "vue";
import { getCategories } from "../../api/category";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const props = defineProps({
  selectedCategory: {
    type: [Number, String],
    default: null,
  },
});

const categories = ref([]);
const activeCategory = ref(props.selectedCategory ? Number(props.selectedCategory) : null);

const emit = defineEmits(["select-category"]);

const fetchCategories = async () => {
  try {
    const response = await getCategories();
    const raw = response.data?.data?.data ?? response.data?.data ?? response.data;
    categories.value = Array.isArray(raw) ? raw : [];
  } catch (error) {
    console.error(error);
  }
};

const selectCategory = (category) => {
  activeCategory.value = category.id;
  emit("select-category", category.id);
};

const clearFilter = () => {
  activeCategory.value = null;
  emit("select-category", null);
};

onMounted(fetchCategories);
</script>

<template>
  <div class="sidebar">
    <h3 class="title">{{ t('products.categories') }}</h3>

    <div
      class="item"
      :class="{ active: activeCategory === null }"
      @click="clearFilter"
    >
      {{ t('products.allProductsShort') }}
    </div>

    <div
      v-for="cat in categories"
      :key="cat.id"
      class="item"
      :class="{ active: activeCategory === cat.id }"
      @click="selectCategory(cat)"
    >
      {{ cat.name }}
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  background: white;
  padding: 20px;
  border-radius: 14px;
  border: 1px solid var(--gray-200);
}

.title {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-800);
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--gray-100);
}

.item {
  padding: 10px 14px;
  margin-bottom: 4px;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.2s ease;
  color: var(--gray-600);
  font-size: 14px;
  font-weight: 500;
}

.item:hover {
  background: var(--teal-50);
  color: var(--teal-700);
}

.active {
  background: var(--teal-600);
  color: white;
  font-weight: 600;
}

.active:hover {
  background: var(--teal-600);
  color: white;
}
</style>
