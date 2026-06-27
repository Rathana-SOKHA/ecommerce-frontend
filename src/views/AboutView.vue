<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import MainLayout from "../layouts/MainLayout.vue";

const stats = ref([
  { value: "12,500+", label: "Happy Customers" },
  { value: "150+", label: "Fruit Varieties" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "48hrs", label: "Avg. Delivery Time" },
]);

const values = [
  {
    icon: "M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
    title: "Farm-Fresh Quality",
    desc: "We source directly from trusted local farms to ensure every fruit is picked at peak ripeness and delivered with maximum flavor and nutrition.",
  },
  {
    icon: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8Z",
    title: "Sustainability First",
    desc: "We're committed to eco-friendly practices — from plastic-free packaging to supporting organic farming and reducing food waste at every step.",
  },
  {
    icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    title: "Community Roots",
    desc: "We partner with local growers, fair-trade cooperatives, and community markets to support farmers and bring you the freshest seasonal produce.",
  },
  {
    icon: "M9 18V5l12-2v13 M6 9l3-3 3 3",
    title: "Transparent Sourcing",
    desc: "Every fruit tells a story. We trace each batch from farm to table so you know exactly where your food comes from and how it was grown.",
  },
];

const team = [
  { name: "Sophea Chan", role: "Founder & CEO", bio: "Former agronomist with a passion for connecting local farmers to urban communities." },
  { name: "Rathana Sok", role: "Head of Operations", bio: "Ensures every fruit is hand-picked, carefully packed, and delivered fresh within 48 hours." },
  { name: "Malin Khiev", role: "Master Grader", bio: "With 15 years of experience, she personally selects only the finest fruits for our customers." },
  { name: "Vannak Phal", role: "Customer Happiness", bio: "Leads our support team to make sure every customer feels valued and heard." },
];

const testimonials = [
  {
    quote: "The mangoes were the sweetest I've ever had! You can really taste the difference when fruit is properly sourced and handled with care.",
    name: "Srey Mom",
    location: "Phnom Penh",
    rating: 5,
  },
  {
    quote: "I love the weekly fruit box subscription. It's introduced me to varieties I'd never tried before. The dragon fruit is incredible!",
    name: "David Chen",
    location: "Siem Reap",
    rating: 5,
  },
  {
    quote: "Finally, an online fruit shop that delivers what it promises. Everything arrived perfectly ripe and beautifully packaged. Will definitely order again.",
    name: "Linda Mok",
    location: "Battambang",
    rating: 5,
  },
];

</script>

<template>
  <MainLayout>
    <!-- ─── Hero ─── -->
    <section class="about-hero">
      <div class="hero-bg-shapes">
        <div class="hero-shape s1"></div>
        <div class="hero-shape s2"></div>
        <div class="hero-shape s3"></div>
      </div>
      <div class="hero-content">
        <span class="hero-eyebrow">Our Story</span>
        <h1>From Farm to Table,<br>With Love</h1>
        <p class="hero-desc">
          FreshHarvest was born from a simple belief: everyone deserves access to 
          fresh, high-quality fruits. What started as a small weekend market stall 
          has grown into Cambodia's most trusted online fruit delivery service.
        </p>
        <div class="hero-actions">
          <RouterLink to="/products" class="btn-primary-action">
            Shop Our Fruits
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </RouterLink>
          <RouterLink to="/contact" class="btn-secondary-action">Get in Touch</RouterLink>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-fruit-circle">
          <div class="fruit-item cherry">🍒</div>
          <div class="fruit-item orange">🍊</div>
          <div class="fruit-item apple">🍎</div>
          <div class="fruit-item grape">🍇</div>
          <div class="fruit-item lemon">🍋</div>
          <div class="fruit-item mango">🥭</div>
        </div>
      </div>
    </section>

    <!-- ─── Stats ─── -->
    <section v-scroll-reveal class="stats-section">
      <div class="stats-grid" data-scroll-reveal-stagger>
        <div v-for="stat in stats" :key="stat.label" class="stat-card" v-scroll-reveal>
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </section>

    <!-- ─── Our Story ─── -->
    <section v-scroll-reveal="'fade-right'" class="story-section">
      <div class="story-content">
        <span class="section-eyebrow">How It All Began</span>
        <h2 class="section-title">A Passion for Perfect Fruit</h2>
        <div class="story-text">
          <p>
            FreshHarvest started in 2020 when founder Sophea Chan noticed a gap in the market. 
            While Cambodia's rural farms produced some of the most delicious tropical fruits 
            in Southeast Asia, city-dwellers often struggled to find consistently fresh, 
            high-quality produce.
          </p>
          <p>
            What began as a small delivery service for friends and family quickly grew through 
            word-of-mouth. Today, we partner with over 50 family farms across Cambodia, 
            sourcing everything from classic mangoes and dragon fruit to exotic rambutan 
            and mangosteen.
          </p>
          <p>
            Every fruit we deliver is hand-picked at peak ripeness, carefully inspected, 
            and packed with sustainable materials. We're not just selling fruit — we're 
            building a healthier, more connected community.
          </p>
        </div>
      </div>
      <div class="story-visual">          <div class="story-card-glow" data-scroll-reveal-stagger>
          <div class="story-card" v-scroll-reveal="'fade-right'">
            <div class="story-card-icon">🌱</div>
            <h3>Farm Direct</h3>
            <p>We source directly from local growers, cutting out middlemen and ensuring fair prices for farmers.</p>
          </div>
          <div class="story-card" v-scroll-reveal="'fade-right'">
            <div class="story-card-icon">🧺</div>
            <h3>Hand-Selected</h3>
            <p>Each fruit is personally inspected by our master graders to meet strict quality standards.</p>
          </div>
          <div class="story-card" v-scroll-reveal="'fade-right'">
            <div class="story-card-icon">🚚</div>
            <h3>48hr Delivery</h3>
            <p>From harvest to your doorstep in under 48 hours, preserving freshness and flavor.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── Our Values ─── -->
    <section v-scroll-reveal class="values-section">
      <div class="values-header">
        <span class="section-eyebrow">What We Stand For</span>
        <h2 class="section-title">Our Core Values</h2>
        <p class="section-subtitle">These principles guide every decision we make and every fruit we deliver.</p>
      </div>
      <div class="values-grid" data-scroll-reveal-stagger>
        <div v-for="(value, index) in values" :key="index" class="value-card" v-scroll-reveal>
          <div class="value-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path :d="value.icon" />
            </svg>
          </div>
          <h3 class="value-title">{{ value.title }}</h3>
          <p class="value-desc">{{ value.desc }}</p>
        </div>
      </div>
    </section>

    <!-- ─── Team ─── -->
    <section v-scroll-reveal="'fade-left'" class="team-section">
      <div class="team-header">
        <span class="section-eyebrow">Meet the Team</span>
        <h2 class="section-title">The People Behind FreshHarvest</h2>
        <p class="section-subtitle">A dedicated team passionate about bringing you the freshest fruits every day.</p>
      </div>
      <div class="team-grid" data-scroll-reveal-stagger>
        <div v-for="member in team" :key="member.name" class="team-card" v-scroll-reveal>
          <div class="team-avatar">
            <span class="avatar-initials">{{ member.name.split(' ').map(n => n[0]).join('') }}</span>
          </div>
          <h3 class="team-name">{{ member.name }}</h3>
          <span class="team-role">{{ member.role }}</span>
          <p class="team-bio">{{ member.bio }}</p>
        </div>
      </div>
    </section>

    <!-- ─── Testimonials ─── -->
    <section v-scroll-reveal class="testimonials-section">
      <div class="testimonials-header">
        <span class="section-eyebrow">Customer Love</span>
        <h2 class="section-title">What Our Customers Say</h2>
        <p class="section-subtitle">Real reviews from real fruit lovers.</p>
      </div>
      <div class="testimonials-grid" data-scroll-reveal-stagger>
        <div v-for="(t, index) in testimonials" :key="index" class="testimonial-card" v-scroll-reveal>
          <div class="testimonial-stars">
            <span v-for="i in 5" :key="i" class="star" :class="{ filled: i <= t.rating }">★</span>
          </div>
          <p class="testimonial-quote">"{{ t.quote }}"</p>
          <div class="testimonial-author">
            <div class="author-avatar">{{ t.name.charAt(0) }}</div>
            <div>
              <span class="author-name">{{ t.name }}</span>
              <span class="author-location">{{ t.location }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── CTA Banner ─── -->
    <section v-scroll-reveal="'zoom'" class="cta-banner">
      <div class="cta-content">
        <h2>Ready to Taste the FreshHarvest Difference?</h2>
        <p>Join thousands of happy customers and get premium fruits delivered to your door.</p>
        <RouterLink to="/products" class="btn-primary-action">
          Start Shopping
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>
    </section>
  </MainLayout>
</template>

<style scoped>
/* ─── Hero ─── */
.about-hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: center;
  padding: 56px 48px;
  border-radius: 20px;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%);
  color: white;
  margin-bottom: 40px;
  position: relative;
  overflow: hidden;
  min-height: 420px;
}

.hero-bg-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.hero-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.08;
}

.hero-shape.s1 {
  width: 400px;
  height: 400px;
  top: -100px;
  right: 30%;
  background: radial-gradient(circle, #fff, transparent);
  animation: floatShape 15s ease-in-out infinite;
}

.hero-shape.s2 {
  width: 250px;
  height: 250px;
  bottom: -60px;
  left: -40px;
  background: radial-gradient(circle, rgba(255,255,255,0.3), transparent);
  animation: floatShape 20s ease-in-out infinite reverse;
}

.hero-shape.s3 {
  width: 180px;
  height: 180px;
  top: 20%;
  right: -40px;
  background: radial-gradient(circle, rgba(255,255,255,0.2), transparent);
  animation: floatShape 18s ease-in-out infinite 3s;
}

@keyframes floatShape {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(20px, -30px) scale(1.1); }
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #ccfbf1;
  margin-bottom: 14px;
  background: rgba(255,255,255,0.08);
  padding: 5px 14px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.12);
}

.hero-content h1 {
  font-size: 40px;
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 16px;
  letter-spacing: -1px;
}

.hero-desc {
  font-size: 16px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.88);
  max-width: 480px;
  margin-bottom: 28px;
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-primary-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  font-size: 15px;
  font-weight: 700;
  border-radius: 12px;
  background: white;
  color: #0d9488;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.btn-primary-action:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}

.btn-secondary-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px;
  background: rgba(255,255,255,0.08);
  backdrop-filter: blur(8px);
  color: white;
  border: 1.5px solid rgba(255,255,255,0.2);
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.btn-secondary-action:hover {
  background: rgba(255,255,255,0.16);
  border-color: rgba(255,255,255,0.35);
  transform: translateY(-3px);
}

/* Hero Visual — Animated fruit circle */
.hero-visual {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-fruit-circle {
  position: relative;
  width: 280px;
  height: 280px;
}

.fruit-item {
  position: absolute;
  font-size: 44px;
  animation: fruitFloat 4s ease-in-out infinite;
  filter: drop-shadow(0 4px 12px rgba(0,0,0,0.15));
}

.cherry { top: 0; left: 50%; transform: translateX(-50%); animation-delay: 0s; }
.orange { bottom: 10%; right: 0; animation-delay: 0.6s; }
.apple { bottom: 10%; left: 0; animation-delay: 1.2s; }
.grape { top: 50%; right: 0; transform: translateY(-50%); animation-delay: 0.3s; }
.lemon { top: 50%; left: 0; transform: translateY(-50%); animation-delay: 0.9s; }
.mango { bottom: 0; left: 50%; transform: translateX(-50%); animation-delay: 1.5s; }

@keyframes fruitFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-12px) scale(1.05); }
}

/* ─── Stats ─── */
.stats-section {
  margin-bottom: 48px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  padding: 28px 20px;
  text-align: center;
  transition: all 0.3s ease;
}

.stat-card:hover {
  border-color: var(--teal-300);
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.08);
}

.stat-value {
  display: block;
  font-size: 32px;
  font-weight: 800;
  color: var(--teal-600);
  line-height: 1;
  margin-bottom: 6px;
  letter-spacing: -1px;
}

.stat-label {
  font-size: 14px;
  color: var(--gray-500);
  font-weight: 500;
}

/* ─── Section Styles ─── */
.section-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--teal-600);
  margin-bottom: 10px;
  background: var(--teal-50);
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid var(--teal-200);
}

.section-title {
  font-size: 30px;
  font-weight: 800;
  color: var(--gray-900);
  letter-spacing: -0.5px;
  margin-bottom: 8px;
  line-height: 1.2;
}

.section-subtitle {
  font-size: 15px;
  color: var(--gray-500);
  max-width: 520px;
}

/* ─── Story Section ─── */
.story-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 56px;
  align-items: center;
}

.story-text p {
  font-size: 15px;
  color: var(--gray-600);
  line-height: 1.8;
  margin-bottom: 16px;
}

.story-visual {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.story-card-glow {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.story-card {
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 14px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.story-card:hover {
  border-color: var(--teal-200);
  transform: translateX(6px);
  box-shadow: 0 4px 16px rgba(13, 148, 136, 0.06);
}

.story-card-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.story-card h3 {
  font-size: 15px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.story-card p {
  font-size: 13px;
  color: var(--gray-500);
  line-height: 1.5;
  margin: 0;
}

/* ─── Values ─── */
.values-section {
  margin-bottom: 56px;
  padding: 48px;
  background: white;
  border-radius: var(--radius-xl);
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
}

.values-header {
  text-align: center;
  margin-bottom: 40px;
}

.values-header .section-subtitle {
  margin: 0 auto;
}

.values-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.value-card {
  text-align: center;
  padding: 28px 20px;
  border-radius: var(--radius-md);
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.value-card:hover {
  background: var(--gray-50);
  border-color: var(--gray-200);
  transform: translateY(-3px);
}

.value-icon {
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

.value-card:hover .value-icon {
  background: linear-gradient(135deg, var(--teal-600), var(--teal-700));
  color: white;
  box-shadow: 0 8px 16px rgba(13, 148, 136, 0.2);
}

.value-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 8px;
}

.value-desc {
  font-size: 13px;
  color: var(--gray-500);
  line-height: 1.6;
}

/* ─── Team ─── */
.team-section {
  margin-bottom: 56px;
}

.team-header {
  text-align: center;
  margin-bottom: 36px;
}

.team-header .section-subtitle {
  margin: 0 auto;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.team-card {
  background: white;
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  padding: 28px 24px;
  text-align: center;
  transition: all 0.3s ease;
}

.team-card:hover {
  border-color: var(--teal-300);
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.06);
}

.team-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.avatar-initials {
  font-size: 20px;
  font-weight: 800;
  color: white;
}

.team-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.team-role {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--teal-600);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.team-bio {
  font-size: 13px;
  color: var(--gray-500);
  line-height: 1.6;
  margin: 0;
}

/* ─── Testimonials ─── */
.testimonials-section {
  margin-bottom: 56px;
  padding: 48px;
  background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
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

.author-avatar {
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

.author-name {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--gray-800);
}

.author-location {
  display: block;
  font-size: 12px;
  color: var(--gray-400);
}

/* ─── CTA Banner ─── */
.cta-banner {
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%);
  border-radius: var(--radius-xl);
  padding: 52px 40px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.cta-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 80%, rgba(255,255,255,0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%);
}

.cta-content {
  position: relative;
  z-index: 1;
  max-width: 520px;
  margin: 0 auto;
}

.cta-content h2 {
  font-size: 30px;
  font-weight: 800;
  color: white;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.cta-content p {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 28px;
}

.cta-content .btn-primary-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  font-size: 15px;
  font-weight: 700;
  border-radius: 12px;
  background: white;
  color: #0d9488;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.cta-content .btn-primary-action:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}

/* ─── Responsive ─── */
@media (max-width: 1100px) {
  .values-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .team-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .about-hero {
    grid-template-columns: 1fr;
    padding: 40px 28px;
    min-height: auto;
    text-align: center;
  }
  .hero-content h1 {
    font-size: 32px;
  }
  .hero-desc {
    max-width: 100%;
  }
  .hero-actions {
    justify-content: center;
  }
  .hero-visual {
    display: none;
  }
  .story-section {
    grid-template-columns: 1fr;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .testimonials-grid {
    grid-template-columns: 1fr;
  }
  .values-section {
    padding: 32px 24px;
  }
  .testimonials-section {
    padding: 32px 24px;
  }
}

@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 28px;
  }
  .values-grid {
    grid-template-columns: 1fr;
  }
  .team-grid {
    grid-template-columns: 1fr;
  }
  .stat-value {
    font-size: 26px;
  }
  .section-title {
    font-size: 24px;
  }
}

@media (max-width: 576px) {
  .about-hero {
    padding: 32px 20px;
  }
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .cta-banner {
    padding: 36px 24px;
  }
  .cta-content h2 {
    font-size: 24px;
  }
  .story-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>
