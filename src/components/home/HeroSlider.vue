<script setup>
import { RouterLink } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import Image1 from "@/assets/image1.png";

const slides = [
  {
    id: 1,
    badge: "New Collection 2026",
    title: "Fresh Fruits<br>Delivered to You",
    description:
      "Hand-picked seasonal fruits from local farms. Quality you can taste, delivered straight to your door.",
    primaryLabel: "Shop Now",
    secondaryLabel: "Browse Categories",
    image: Image1,
  },
  {
    id: 2,
    badge: "Summer Sale",
    title: "Up to 40% Off<br>Summer Fruits",
    description:
      "Beat the heat with amazing deals on juicy seasonal fruits. Limited time only — stock up on nature's candy!",
    primaryLabel: "View Sale",
    secondaryLabel: "Shop Summer",
    image: "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=1600&q=80"
    // image: "https://images.unsplash.com/photo-1519999482648-25049ddd37b1?w=1600&q=80",
  },
  {
    id: 3,
    badge: "Free Delivery",
    title: "Free Shipping<br>On Orders Over $50",
    description:
      "Enjoy free delivery on all qualifying orders. Farm-fresh fruits, hassle-free delivery, right to your home.",
    primaryLabel: "Learn More",
    secondaryLabel: "Shop Now",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=80",
  },
  {
    id: 4,
    badge: "Member Perks",
    title: "Join Our<br>Loyalty Program",
    description:
      "Sign up for free and earn points on every purchase. Get exclusive discounts, early access, and fruit boxes.",
    primaryLabel: "Join Free",
    secondaryLabel: "Learn More",
    image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=1600&q=80",
  },
];
</script>

<template>
  <section class="hero-slider-wrapper">
    <Swiper
      :modules="[Autoplay, Pagination, Navigation]"
      :slides-per-view="1"
      :autoplay="{
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }"
      :pagination="{
        clickable: true,
        type: 'fraction',
        formatFractionCurrent: (n) => String(n).padStart(2, '0'),
        formatFractionTotal: (n) => String(n).padStart(2, '0'),
      }"
      :navigation="true"
      :speed="800"
      :loop="true"
      :grab-cursor="true"
      :effect="'slide'"
      class="hero-swiper"
    >
      <SwiperSlide v-for="(slide, index) in slides" :key="slide.id">
        <div class="hero-slide">
          <!-- Background -->
          <div
            class="hero-bg"
            :style="{ backgroundImage: `url(${slide.image})` }"
          ></div>

          <!-- Gradient Overlay -->
          <div class="hero-overlay"></div>

          <!-- Accent gradient orb -->
          <div class="hero-orb" :class="`orb-${index + 1}`"></div>

          <!-- Decorative lines -->
          <div class="deco-lines">
            <span></span><span></span><span></span>
          </div>

          <!-- Content -->
          <div class="hero-slide-content">
            <span class="hero-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              {{ slide.badge }}
            </span>
            <h1 class="hero-title" v-html="slide.title"></h1>
            <p class="hero-desc">{{ slide.description }}</p>
            <div class="hero-actions">
              <RouterLink to="/products" class="btn-primary-action">
                {{ slide.primaryLabel }}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </RouterLink>
              <RouterLink to="/products" class="btn-secondary-action">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                {{ slide.secondaryLabel }}
              </RouterLink>
            </div>
          </div>

          <!-- Floating shapes -->
          <div class="floating-shapes">
            <div class="shape shape-1"></div>
            <div class="shape shape-2"></div>
            <div class="shape shape-3"></div>
            <div class="shape shape-4"></div>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- Scroll indicator -->
    <div class="scroll-indicator">
      <span class="scroll-label">Scroll</span>
      <span class="scroll-line"></span>
    </div>
  </section>
</template>

<style scoped>
/* ─── Wrapper ─── */
.hero-slider-wrapper {
  position: relative;
  margin-bottom: 48px;
  margin-top: -32px;
  margin-left: -100px;
  margin-right: -100px;
  overflow: hidden;
}

/* ─── Swiper ─── */
.hero-swiper {
  width: 100%;
}

/* ─── Slide ─── */
.hero-slide {
  position: relative;
  overflow: hidden;
  height: 100vh;
  min-height: 600px;
  max-height: 1000px;
  display: flex;
  align-items: center;
}

/* ─── Background ─── */
.hero-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #0f172a;
  transform: scale(1);
  transition: transform 8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  will-change: transform;
}

.swiper-slide-active .hero-bg {
  transform: scale(1.08);
}

/* ─── Gradient Overlay ─── */
.hero-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    135deg,
    rgba(15, 23, 42, 0.82) 0%,
    rgba(15, 23, 42, 0.5) 40%,
    rgba(15, 23, 42, 0.2) 70%,
    rgba(15, 23, 42, 0.05) 100%
  );
}

/* ─── Glowing Orb ─── */
.hero-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(50px);
  opacity: 0.25;
  pointer-events: none;
  z-index: 1;
}

.orb-1 {
  width: 500px;
  height: 500px;
  top: -120px;
  right: -80px;
  background: radial-gradient(circle, rgba(45, 212, 191, 0.6), transparent 70%);
  animation: orbFloat 12s ease-in-out infinite;
}

.orb-2 {
  width: 400px;
  height: 400px;
  bottom: -100px;
  left: 30%;
  background: radial-gradient(circle, rgba(251, 191, 36, 0.4), transparent 70%);
  animation: orbFloat 16s ease-in-out infinite reverse;
}

.orb-3 {
  width: 350px;
  height: 350px;
  top: 20%;
  left: -100px;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.35), transparent 70%);
  animation: orbFloat 14s ease-in-out infinite 2s;
}

.orb-4 {
  width: 450px;
  height: 450px;
  bottom: 10%;
  right: 10%;
  background: radial-gradient(circle, rgba(236, 72, 153, 0.3), transparent 70%);
  animation: orbFloat 18s ease-in-out infinite 4s;
}

@keyframes orbFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -40px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.95); }
}

/* ─── Decorative Lines ─── */
.deco-lines {
  position: absolute;
  right: 80px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2;
  pointer-events: none;
}

.deco-lines span {
  display: block;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15));
  border-radius: 1px;
}

.deco-lines span:nth-child(1) { width: 60px; }
.deco-lines span:nth-child(2) { width: 40px; }
.deco-lines span:nth-child(3) { width: 20px; }

/* ─── Floating Shapes ─── */
.floating-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
}

.shape {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 50%;
  animation: shapeFloat 20s linear infinite;
}

.shape-1 {
  width: 180px;
  height: 180px;
  top: 15%;
  right: 15%;
  animation-duration: 25s;
}

.shape-2 {
  width: 120px;
  height: 120px;
  bottom: 25%;
  left: 10%;
  border-radius: 30%;
  animation-duration: 18s;
  animation-direction: reverse;
}

.shape-3 {
  width: 80px;
  height: 80px;
  top: 35%;
  left: 40%;
  animation-duration: 22s;
}

.shape-4 {
  width: 50px;
  height: 50px;
  bottom: 35%;
  right: 25%;
  border-radius: 8px;
  animation-duration: 15s;
}

@keyframes shapeFloat {
  0% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(15px, -25px) rotate(90deg); }
  50% { transform: translate(-10px, -40px) rotate(180deg); }
  75% { transform: translate(-25px, -10px) rotate(270deg); }
  100% { transform: translate(0, 0) rotate(360deg); }
}

/* ─── Content ─── */
.hero-slide-content {
  position: relative;
  z-index: 3;
  max-width: 580px;
  padding: 96px 72px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: white;
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  animation: fadeSlideUp 0.6s ease both;
}

.swiper-slide-active .hero-badge {
  animation: fadeSlideUp 0.6s ease both;
}

.hero-title {
  font-size: 52px;
  font-weight: 800;
  color: white;
  line-height: 1.1;
  margin-bottom: 20px;
  letter-spacing: -1.5px;
  text-shadow: 0 2px 30px rgba(0, 0, 0, 0.2);
  animation: fadeSlideUp 0.6s ease 0.1s both;
}

.swiper-slide-active .hero-title {
  animation: fadeSlideUp 0.6s ease 0.1s both;
}

.hero-desc {
  font-size: 17px;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 32px;
  line-height: 1.7;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.15);
  max-width: 480px;
  animation: fadeSlideUp 0.6s ease 0.2s both;
}

.swiper-slide-active .hero-desc {
  animation: fadeSlideUp 0.6s ease 0.2s both;
}

.hero-actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  animation: fadeSlideUp 0.6s ease 0.3s both;
}

.swiper-slide-active .hero-actions {
  animation: fadeSlideUp 0.6s ease 0.3s both;
}

@keyframes fadeSlideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ─── Primary Action Button ─── */
.btn-primary-action {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 16px 32px;
  font-size: 15px;
  font-weight: 700;
  border-radius: 12px;
  background: linear-gradient(135deg, #14b8a6, #0d9488);
  color: white;
  border: none;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 20px rgba(13, 148, 136, 0.4);
  position: relative;
  overflow: hidden;
}

.btn-primary-action::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #0d9488, #0f766e);
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 12px;
}

.btn-primary-action:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(13, 148, 136, 0.5);
}

.btn-primary-action:hover::before {
  opacity: 1;
}

.btn-primary-action:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

.btn-primary-action span,
.btn-primary-action svg {
  position: relative;
  z-index: 1;
}

/* ─── Secondary Action Button ─── */
.btn-secondary-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 16px 28px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  color: white;
  border: 1.5px solid rgba(255, 255, 255, 0.2);
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-secondary-action:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.35);
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.btn-secondary-action:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}

/* ─── Scroll Indicator ─── */
.scroll-indicator {
  position: absolute;
  bottom: 32px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  opacity: 0.6;
  animation: scrollBounce 2.5s ease-in-out infinite;
}

.scroll-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: rgba(255, 255, 255, 0.6);
}

.scroll-line {
  width: 1px;
  height: 24px;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.5), transparent);
}

@keyframes scrollBounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(6px); }
}

/* ─── Swiper Overrides (Pagination as Fraction) ─── */
.hero-slider-wrapper :deep(.swiper-pagination) {
  bottom: 40px !important;
  left: auto !important;
  right: 56px;
  width: auto;
  display: flex;
  gap: 4px;
  color: white;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  font-variant-numeric: tabular-nums;
  z-index: 10;
}

.hero-slider-wrapper :deep(.swiper-pagination-current) {
  color: white;
  font-size: 15px;
}

.hero-slider-wrapper :deep(.swiper-pagination-total) {
  color: rgba(255, 255, 255, 0.5);
}

.hero-slider-wrapper :deep(.swiper-button-prev),
.hero-slider-wrapper :deep(.swiper-button-next) {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  border-radius: 50%;
  color: white;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.hero-slider-wrapper :deep(.swiper-button-prev:hover),
.hero-slider-wrapper :deep(.swiper-button-next:hover) {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.25);
  transform: scale(1.1);
}

.hero-slider-wrapper :deep(.swiper-button-prev::after),
.hero-slider-wrapper :deep(.swiper-button-next::after) {
  font-size: 18px;
  font-weight: 700;
}

.hero-slider-wrapper :deep(.swiper-button-prev) {
  left: 24px;
}

.hero-slider-wrapper :deep(.swiper-button-next) {
  right: 24px;
}

/* ─── Responsive ─── */
@media (max-width: 1400px) {
  .hero-slider-wrapper {
    margin-left: -60px;
    margin-right: -60px;
  }
  .hero-slider-wrapper :deep(.swiper-pagination) {
    right: 40px;
  }
}

@media (max-width: 1200px) {
  .hero-title {
    font-size: 44px;
  }
  .hero-slide-content {
    padding: 80px 56px;
  }
}

@media (max-width: 992px) {
  .hero-slider-wrapper {
    margin-left: -32px;
    margin-right: -32px;
    margin-top: -28px;
  }

  .hero-slide {
    height: 100vh;
    min-height: 560px;
  }

  .hero-slide-content {
    padding: 64px 40px;
  }

  .hero-title {
    font-size: 36px;
  }

  .hero-desc {
    font-size: 15px;
  }

  .hero-slider-wrapper :deep(.swiper-pagination) {
    right: 32px !important;
    bottom: 32px !important;
  }

  .deco-lines {
    display: none;
  }
}

@media (max-width: 768px) {
  .hero-slide {
    height: 100vh;
    min-height: 500px;
  }

  .hero-slide-content {
    padding: 48px 28px;
    max-width: 100%;
  }

  .hero-title {
    font-size: 30px;
    letter-spacing: -0.5px;
  }

  .hero-desc {
    font-size: 14px;
    max-width: 100%;
  }

  .btn-primary-action,
  .btn-secondary-action {
    padding: 14px 24px;
    font-size: 14px;
  }

  .hero-slider-wrapper :deep(.swiper-button-prev),
  .hero-slider-wrapper :deep(.swiper-button-next) {
    display: none;
  }

  .floating-shapes {
    opacity: 0.15;
  }
}

@media (max-width: 576px) {
  .hero-slider-wrapper {
    margin-left: -20px;
    margin-right: -20px;
    margin-top: -24px;
  }

  .hero-slide {
    height: 100vh;
    min-height: 480px;
  }

  .hero-slide-content {
    padding: 36px 20px;
  }

  .hero-title {
    font-size: 26px;
  }

  .hero-badge {
    font-size: 11px;
    padding: 6px 14px;
    margin-bottom: 16px;
  }

  .hero-actions {
    flex-direction: column;
    gap: 10px;
  }

  .btn-primary-action,
  .btn-secondary-action {
    width: 100%;
    justify-content: center;
  }

  .hero-slider-wrapper :deep(.swiper-pagination) {
    bottom: 24px !important;
    right: 20px !important;
  }

  .scroll-indicator {
    display: none;
  }
}
</style>
