import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("../views/HomeView.vue"),
  },

  {
    path: "/products",
    name: "products",
    component: () => import("../views/products/ProductListView.vue"),
  },

  {
    path: "/products/:id",
    name: "product-detail",
    component: () => import("../views/products/ProductDetailView.vue"),
  },
  {
    path: "/about",
    name: "about",
    component: () => import("../views/AboutView.vue"),
  },
  {
    path: "/contact",
    name: "contact",
    component: () => import("../views/ContactView.vue"),
  },
  {
    path: "/login",
    component: () => import("../views/auth/LoginView.vue"),
  },

  {
    path: "/register",
    component: () => import("../views/auth/RegisterView.vue"),
  },
  {
    path: "/profile",
    meta: { requiresAuth: true },
    component: () => import("../views/profile/ProfileView.vue"),
  },
  {
    path: "/cart",
    component: () => import("../views/cart/CartView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/wishlist",
    component: () => import("../views/wishlist/WishlistView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/checkout",
    component: () => import("../views/checkout/CheckoutView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/orders",
    component: () => import("../views/orders/OrderView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/orders/:id",
    component: () => import("../views/orders/OrderDetailView.vue"),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// PROTECTED ROUTE GUARD
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");

  if (to.meta.requiresAuth && !token) {
    next({
      path: "/login",
      query: {
        redirect: to.fullPath,
      },
    });
  } else {
    next();
  }
});

export default router;
