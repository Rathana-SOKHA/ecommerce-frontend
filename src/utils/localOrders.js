const STORAGE_KEY = 'local_orders';

let orderCounter = parseInt(localStorage.getItem('local_order_counter') || '100', 10);

/**
 * Generate a unique local order ID.
 */
function generateOrderId() {
  orderCounter++;
  localStorage.setItem('local_order_counter', String(orderCounter));
  return `LOC-${orderCounter}`;
}

/**
 * Create a local order object from checkout form data and cart items.
 * @param {Object} formData - Shipping & payment details
 * @param {Array} cartItems - Items in the cart
 * @param {number} totalAmount - Total order amount
 * @param {string} [existingId] - Optional server order ID to reuse (instead of generating a new one)
 * @returns {Object} The created order
 */
export function createLocalOrder(formData, cartItems, totalAmount, existingId) {
  const orderId = existingId || generateOrderId();
  const now = new Date().toISOString();

  const order = {
    id: orderId,
    _id: orderId,
    created_at: now,
    items: cartItems.map((item) => ({
      product: {
        id: item.product?.id || item.product_id,
        name: item.product?.name || 'Product',
        price: item.product?.price || 0,
        image: item.product?.image || '',
      },
      quantity: item.quantity || 1,
    })),
    payment_method: formData.payment_method || 'cod',
    status: 'pending',
    total_amount: totalAmount,
    subtotal: cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * (item.quantity || 1), 0),
    shipping_cost: totalAmount > 50 ? 0 : 5,
    shipping_address: {
      full_name: formData.full_name || '',
      address: formData.address || '',
      city: formData.city || '',
      state: '',
      zip_code: '',
      phone: formData.phone || '',
    },
  };

  // Save to localStorage
  const existing = getLocalOrders();
  existing.unshift(order);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

  return order;
}

/**
 * Get all locally stored orders.
 * @returns {Array}
 */
export function getLocalOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Get a specific local order by ID.
 * @param {string} id
 * @returns {Object|null}
 */
export function getLocalOrderById(id) {
  return getLocalOrders().find((o) => o.id === id || o._id === id) || null;
}

/**
 * Update the status of a local order.
 * @param {string} id
 * @param {string} status
 */
export function updateLocalOrderStatus(id, status) {
  const orders = getLocalOrders();
  const order = orders.find((o) => o.id === id || o._id === id);
  if (order) {
    order.status = status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }
}

/**
 * Save a payment receipt to a local order.
 * Stores the receipt as a base64 data URL.
 * @param {string} id - Order ID
 * @param {Object} receiptData - { fileName, data (base64), uploadedAt }
 */
export function updateLocalOrderReceipt(id, receiptData) {
  const orders = getLocalOrders();
  const order = orders.find((o) => o.id === id || o._id === id);
  if (order) {
    order.receipt = receiptData;
    order.payment_status = 'receipt_uploaded';
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }
}
