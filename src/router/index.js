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
    path: "/privacy",
    name: "privacy",
    component: () => import("../views/PrivacyView.vue"),
  },
  {
    path: "/terms",
    name: "terms",
    component: () => import("../views/TermsView.vue"),
  },
  {
    path: "/login",
    component: () => import("../views/auth/LoginView.vue"),
  },
  {
    path: "/google/callback",
    name: "google-callback",
    component: () => import("../views/auth/GoogleCallbackView.vue"),
  },
  {
    path: "/register",
    name: "register",
    component: () => import("../views/auth/RegisterView.vue"),
  },
  {
    path: "/profile",
    name: "profile",
    meta: { requiresAuth: true },
    component: () => import("../views/profile/ProfileView.vue"),
  },
  {
    path: "/cart",
    name: "cart",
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
    path: "/order-success",
    component: () => import("../views/orders/OrderSuccessView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/orders/:id",
    component: () => import("../views/orders/OrderDetailView.vue"),
    meta: { requiresAuth: true },
  },

  // CATCH-ALL — 404
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../views/NotFoundView.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// PROTECTED ROUTE GUARD
router.beforeEach((to, from) => {
  const token = localStorage.getItem("token");

  if (to.meta.requiresAuth && !token) {
    return {
      path: "/login",
      query: {
        redirect: to.fullPath,
      },
    };
  }
});

export default router;
