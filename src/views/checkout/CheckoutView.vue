<script setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import MainLayout from "../../layouts/MainLayout.vue";
import { useCartStore } from "../../stores/cart";
import { useAuthStore } from "../../stores/auth";
import { checkout } from "../../api/checkout";

const router = useRouter();
const cart = useCartStore();
const auth = useAuthStore();

const loading = ref(false);
const processing = ref(false);
const error = ref(null);
const loadError = ref(null);

const formData = ref({
  full_name: auth.user?.name || '',
  phone: '',
  address: '',
  city: '',
  payment_method: 'cod',
});

const cartTotal = computed(() => {
  return cart.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
});

const shippingCost = computed(() => {
  return cartTotal.value > 50 ? 0 : 5;
});

const totalAmount = computed(() => {
  return cartTotal.value + shippingCost.value;
});

const totalItems = computed(() => {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
});

const requiredFields = [
  "full_name",
  "phone",
  "address",
  "city",
];

const validateForm = () => {
  const missingField = requiredFields.find((field) => !String(formData.value[field]).trim());
  if (missingField) {
    error.value = "Please complete all shipping information.";
    window.showToast?.(error.value, "warning");
    return false;
  }

  return true;
};

const handlePlaceOrder = async () => {
  if (cart.items.length === 0) {
    router.push('/cart');
    return;
  }

  if (!validateForm()) return;

  processing.value = true;
  error.value = null;

  try {      const payload = {
        ...formData.value,
        email: auth.user?.email,
        shipping_address: {
          full_name: formData.value.full_name,
          phone: formData.value.phone,
          address: formData.value.address,
          city: formData.value.city,
        },
        subtotal: cartTotal.value,
        shipping_cost: shippingCost.value,
        total_amount: totalAmount.value,
      };

    const response = await checkout(payload);
    const order = response.data.data || response.data.order || response.data;

    await cart.fetchCart();
    window.showToast?.("Order placed successfully!", "success");

    if (order?.id) {
      router.push(`/orders/${order.id}`);
    } else {
      router.push("/orders");
    }
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to place order';
    window.showToast?.(error.value, "error");
  } finally {
    processing.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    if (!auth.user) {
      await auth.fetchProfile();
      formData.value.full_name = auth.user?.name || '';
    }

    await cart.fetchCart();
    if (cart.items.length === 0) {
      router.push('/cart');
    }
  } catch (err) {
    loadError.value = err.message || 'Failed to load cart';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <MainLayout>
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Checkout</h1>
        <p class="page-subtitle">Complete your order</p>
      </div>

      <!-- LOADING STATE -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Loading checkout...</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="loadError" class="error-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <p>{{ loadError }}</p>
        <button @click="router.push('/cart')" class="btn btn-primary">Back to Cart</button>
      </div>

      <!-- CHECKOUT FORM -->
      <form v-else class="checkout-grid" @submit.prevent="handlePlaceOrder">
        <div class="checkout-form">
          <div v-if="error" class="checkout-error">
            {{ error }}
          </div>

          <section class="form-section">
            <h2 class="section-title">Delivery Details</h2>
            <p class="form-hint">Fill in where to send your fresh fruits 🍎</p>
            
            <div class="form-grid">
              <div class="form-group">
                <label for="full_name">Full Name</label>
                <input
                  id="full_name"
                  v-model="formData.full_name"
                  type="text"
                  placeholder="Sophea Chan"
                  required
                />
              </div>

              <div class="form-group">
                <label for="phone">Phone Number</label>
                <input
                  id="phone"
                  v-model="formData.phone"
                  type="tel"
                  placeholder="+855 12 345 678"
                  required
                />
              </div>

              <div class="form-group full-width">
                <label for="address">Delivery Address</label>
                <input
                  id="address"
                  v-model="formData.address"
                  type="text"
                  placeholder="House/Street/Village, District"
                  required
                />
              </div>

              <div class="form-group">
                <label for="city">City / Province</label>
                <input
                  id="city"
                  v-model="formData.city"
                  type="text"
                  placeholder="Phnom Penh"
                  required
                />
              </div>

              <div class="form-group email-display">
                <label>Email</label>
                <div class="email-readonly">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span>{{ auth.user?.email || 'Logged in' }}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="form-section">
            <h2 class="section-title">Payment Method</h2>
            
            <div class="payment-options">
              <label class="payment-option" :class="{ active: formData.payment_method === 'cod' }">
                <input type="radio" v-model="formData.payment_method" value="cod" />
                <div class="option-content">
                  <span class="option-title">Cash on Delivery</span>
                  <span class="option-desc">Pay when you receive your order</span>
                </div>
              </label>

              <label class="payment-option" :class="{ active: formData.payment_method === 'card' }">
                <input type="radio" v-model="formData.payment_method" value="card" />
                <div class="option-content">
                  <span class="option-title">Credit/Debit Card</span>
                  <span class="option-desc">Pay securely with your card</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        <!-- ORDER SUMMARY -->
        <div class="order-summary">
          <h2 class="summary-title">Order Summary</h2>

          <div class="summary-items">
            <div v-for="item in cart.items" :key="item.id" class="summary-item">
              <div class="item-info">
                <span class="item-name">{{ item.product.name }}</span>
                <span class="item-qty">x{{ item.quantity }}</span>
              </div>
              <span class="item-price">${{ (item.product.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row">
            <span>Subtotal ({{ totalItems }} items)</span>
            <span>${{ cartTotal.toFixed(2) }}</span>
          </div>

          <div class="summary-row">
            <span>Shipping</span>
            <span>{{ shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}` }}</span>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-row total">
            <span>Total</span>
            <span class="total-price">${{ totalAmount.toFixed(2) }}</span>
          </div>

          <button 
            type="submit"
            class="place-order-btn" 
            :disabled="processing"
          >
            <span v-if="processing">Processing...</span>
            <span v-else>Place Order</span>
          </button>

          <RouterLink to="/cart" class="back-to-cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Cart
          </RouterLink>
        </div>
      </form>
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

.checkout-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 32px;
}

.checkout-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.checkout-error {
  background: #fef2f2;
  color: #dc2626;
  padding: 12px 16px;
  border: 1px solid #fecaca;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
}

.form-section {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  transition: box-shadow 0.3s ease;
}

.form-section:hover {
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 6px;
}

.form-hint {
  font-size: 13px;
  color: var(--gray-500);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: var(--gray-700);
}

.form-group input {
  padding: 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: white;
}

.form-group input:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}

.email-display {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.email-readonly {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  color: var(--gray-600);
  font-size: 14px;
  font-weight: 500;
}

.email-readonly svg {
  color: var(--teal-500);
  flex-shrink: 0;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-option:hover {
  border-color: var(--teal-300);
}

.payment-option.active {
  border-color: var(--teal-600);
  background: var(--teal-50);
}

.payment-option input[type="radio"] {
  margin-top: 4px;
  accent-color: var(--teal-600);
}

.option-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.option-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
}

.option-desc {
  font-size: 13px;
  color: var(--gray-500);
}

.order-summary {
  background: white;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  height: fit-content;
  position: sticky;
  top: 96px;
  transition: box-shadow 0.3s ease;
}

.order-summary:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.summary-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gray-100);
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
  max-height: 300px;
  overflow-y: auto;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.item-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--gray-800);
  line-height: 1.4;
}

.item-qty {
  font-size: 12px;
  color: var(--gray-500);
}

.item-price {
  font-size: 14px;
  font-weight: 600;
  color: var(--gray-800);
}

.summary-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 16px 0;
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

.total-price {
  font-size: 20px;
  font-weight: 800;
  color: var(--emerald-600);
}

.place-order-btn {
  width: 100%;
  padding: 16px 20px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  margin-top: 20px;
  box-shadow: 0 10px 18px rgba(5, 150, 105, 0.18);
}

.place-order-btn::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.22), transparent);
  transform: translateX(-120%);
  transition: transform 0.42s ease;
}

.place-order-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(13, 148, 136, 0.26);
}

.place-order-btn:hover:not(:disabled)::before {
  transform: translateX(120%);
}

.place-order-btn:active:not(:disabled) {
  transform: translateY(0);
}

.place-order-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.back-to-cart {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  font-size: 14px;
  color: var(--teal-600);
  font-weight: 500;
  transition: color 0.2s;
}

.back-to-cart:hover {
  color: var(--teal-700);
}

@media (max-width: 992px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: static;
  }
}

@media (max-width: 576px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: auto;
  }
}
</style>
