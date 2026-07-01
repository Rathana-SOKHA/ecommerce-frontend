<script setup>
import { reactive, ref, computed } from "vue";
import MainLayout from "../layouts/MainLayout.vue";
import { sendContact } from "@/api/contact";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const loading = ref(false);
const success = ref("");
const error = ref("");

const form = reactive({
  name: "",
  email: "",
  subject: "",
  message: "",
});

const submitContact = async () => {
  loading.value = true;
  success.value = "";
  error.value = "";

  try {
    const response = await sendContact(form);

    success.value = response.data.message;
    form.name = "";
    form.email = "";
    form.subject = "";
    form.message = "";
    window.showToast?.(success.value || t('contact.sentSuccess'), "success");
  } catch (err) {
    error.value =
      err.response?.data?.message ||
      t('contact.sendFailed');
    window.showToast?.(error.value, "error");
  } finally {
    loading.value = false;
  }
};

// FAQ Accordion
const faqs = computed(() => [
  {
    q: t('contact.faq1Q'),
    a: t('contact.faq1A'),
  },
  {
    q: t('contact.faq2Q'),
    a: t('contact.faq2A'),
  },
  {
    q: t('contact.faq3Q'),
    a: t('contact.faq3A'),
  },
  {
    q: t('contact.faq4Q'),
    a: t('contact.faq4A'),
  },
  {
    q: t('contact.faq5Q'),
    a: t('contact.faq5A'),
  },
  {
    q: t('contact.faq6Q'),
    a: t('contact.faq6A'),
  },
]);

const openFaqIndex = ref(null);

const toggleFaq = (index) => {
  openFaqIndex.value =
    openFaqIndex.value === index ? null : index;
};
</script>

<template>
  <MainLayout>
    <!-- Hero -->
    <section v-scroll-reveal class="contact-hero">
      <div class="hero-content">
        <span class="hero-eyebrow">{{ t('contact.heroEyebrow') }}</span>
        <h1>{{ t('contact.heroTitle') }}</h1>
        <p>{{ t('contact.heroDesc') }}</p>
      </div>
    </section>

    <!-- Main Contact Layout -->
    <div v-scroll-reveal="'fade-right'" class="contact-layout">
      <!-- Contact Form -->
      <div class="contact-form-section">
        <form class="contact-form" @submit.prevent="submitContact">
          <h2 class="form-title">{{ t('contact.sendMessage') }}</h2>
          <p class="form-subtitle">{{ t('contact.formSubtitle') }}</p>

          <div class="form-row">
            <div class="form-group">
              <label for="contact-name">{{ t('contact.fullName') }}</label>
              <input id="contact-name" v-model="form.name" type="text" :placeholder="t('contact.fullName')" required />
            </div>
            <div class="form-group">
              <label for="contact-email">{{ t('contact.emailAddress') }}</label>
              <input id="contact-email" v-model="form.email" type="email" placeholder="your@email.com" required />
            </div>
          </div>

          <div class="form-group">
            <label for="contact-subject">{{ t('contact.subject') }}</label>
            <select id="contact-subject" v-model="form.subject" required>
              <option value="" disabled>{{ t('contact.subjectPlaceholder') }}</option>
              <option value="order">{{ t('contact.subjectOrder') }}</option>
              <option value="product">{{ t('contact.subjectProduct') }}</option>
              <option value="delivery">{{ t('contact.subjectDelivery') }}</option>
              <option value="subscription">{{ t('contact.subjectSubscription') }}</option>
              <option value="wholesale">{{ t('contact.subjectWholesale') }}</option>
              <option value="other">{{ t('contact.subjectOther') }}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="contact-message">{{ t('contact.message') }}</label>
            <textarea
              id="contact-message"
              v-model="form.message"
              rows="5"
              :placeholder="t('contact.messagePlaceholder')"
              required
            ></textarea>
          </div>

          <button type="submit" class="btn-send" :disabled="loading">
            <svg
              v-if="loading"
              class="spinner"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <svg
              v-else
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M22 2L11 13" />
              <path d="M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
            {{ loading ? t('contact.sending') : t('contact.send') }}
          </button>
        </form>
      </div>

      <!-- Contact Info Sidebar -->
      <div v-scroll-reveal="'fade-left'" class="contact-info-section">
        <div class="contact-info-card">
          <h3>{{ t('contact.contactInfo') }}</h3>
          <p>{{ t('contact.contactInfoDesc') }}</p>

          <div class="info-list">
            <div class="info-item">
              <div class="info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <span class="info-label">{{ t('contact.email') }}</span>
                <a href="mailto:hello@freshharvest.com" class="info-value">hello@freshharvest.com</a>
              </div>
            </div>

            <div class="info-item">
              <div class="info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>
                <span class="info-label">{{ t('contact.phone') }}</span>
                <a href="tel:+85512345678" class="info-value">+855 12 345 678</a>
              </div>
            </div>

            <div class="info-item">
              <div class="info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <span class="info-label">{{ t('contact.location') }}</span>
                <span class="info-value">123 Orchard Street, Phnom Penh, Cambodia</span>
              </div>
            </div>

            <div class="info-item">
              <div class="info-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div>
                <span class="info-label">{{ t('contact.businessHours') }}</span>
                <span class="info-value">{{ t('contact.hours') }}</span>
              </div>
            </div>
          </div>

          <!-- Social -->
          <div class="contact-social">
            <span class="social-label">{{ t('contact.followUs') }}</span>
            <div class="social-icons">
              <a href="#" class="social-icon" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="#" class="social-icon" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              <a href="#" class="social-icon" aria-label="Telegram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
              </a>
            </div>
          </div>
        </div>

        <!-- Map placeholder -->
        <div class="contact-map">
          <div class="map-placeholder">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>123 Orchard Street<br>Phnom Penh, Cambodia</span>
          </div>
        </div>
      </div>
    </div>

    <!-- FAQ Section -->
    <section v-scroll-reveal class="faq-section" id="faq">
      <div class="faq-header">
        <span class="faq-eyebrow">{{ t('contact.faq') }}</span>
        <h2 class="section-title">{{ t('contact.faqTitle') }}</h2>
        <p class="section-subtitle">{{ t('contact.faqDesc') }}</p>
      </div>

      <div class="faq-list" data-scroll-reveal-stagger>
        <div
          v-for="(faq, index) in faqs"
          :key="index"
          class="faq-item"
          v-scroll-reveal
          :class="{ open: openFaqIndex === index }"
          @click="toggleFaq(index)"
        >
          <div class="faq-question">
            <span>{{ faq.q }}</span>
            <svg
              class="faq-chevron"
              :class="{ rotated: openFaqIndex === index }"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          <div class="faq-answer" :class="{ expanded: openFaqIndex === index }">
            <p>{{ faq.a }}</p>
          </div>
        </div>
      </div>
    </section>
  </MainLayout>
</template>

<style scoped>
/* ─── Hero ─── */
.contact-hero {
  padding: 48px 40px;
  border-radius: 20px;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 50%, #115e59 100%);
  color: white;
  margin-bottom: 32px;
  position: relative;
  overflow: hidden;
}

.contact-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 80% 20%, rgba(255,255,255,0.06) 0%, transparent 50%),
    radial-gradient(ellipse at 20% 80%, rgba(255,255,255,0.04) 0%, transparent 50%);
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 560px;
}

.hero-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #ccfbf1;
  margin-bottom: 12px;
  background: rgba(255,255,255,0.08);
  padding: 5px 14px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.12);
}

.hero-content h1 {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
}

.hero-content p {
  font-size: 15px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
}

/* ─── Main Layout ─── */
.contact-layout {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 28px;
  align-items: start;
  margin-bottom: 48px;
}

/* ─── Form ─── */
.contact-form-section {
  background: white;
  border-radius: 16px;
  border: 1px solid var(--gray-200);
  padding: 32px;
  transition: box-shadow 0.3s ease;
}

.contact-form-section:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
}

.form-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 4px;
}

.form-subtitle {
  font-size: 14px;
  color: var(--gray-500);
  margin-bottom: 24px;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 700;
  color: var(--gray-700);
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid var(--gray-200);
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  background: white;
  transition: border-color 0.2s, box-shadow 0.2s;
  color: var(--gray-800);
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--teal-400);
  box-shadow: 0 0 0 3px var(--teal-100);
}

.form-group select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  cursor: pointer;
}

.form-group textarea {
  resize: vertical;
  min-height: 120px;
}

.btn-send {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--teal-600), var(--emerald-600));
  color: white;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  width: fit-content;
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.2);
}

.btn-send:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.3);
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.btn-send:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

/* ─── Contact Info ─── */
.contact-info-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.contact-info-card {
  background: var(--gray-900);
  border-radius: 16px;
  padding: 28px;
  color: white;
}

.contact-info-card h3 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 4px;
}

.contact-info-card > p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 24px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.info-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--teal-400);
}

.info-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 2px;
}

.info-value {
  display: block;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  transition: color 0.2s;
  line-height: 1.4;
}

.info-value:hover {
  color: var(--teal-400);
}

/* Social */
.contact-social {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.social-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 12px;
}

.social-icons {
  display: flex;
  gap: 10px;
}

.social-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.6);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.social-icon:hover {
  background: var(--teal-600);
  color: white;
  transform: translateY(-2px);
}

/* Map */
.contact-map {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--gray-200);
}

.map-placeholder {
  background: linear-gradient(135deg, #e6f7f4, #ccfbf1);
  height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--teal-700);
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
}

.map-placeholder svg {
  opacity: 0.6;
}

/* ─── FAQ Section ─── */
.faq-section {
  margin-bottom: 0;
  background: white;
  border-radius: var(--radius-xl);
  border: 1px solid var(--gray-200);
  padding: 48px;
}

.faq-header {
  text-align: center;
  margin-bottom: 36px;
}

.faq-eyebrow {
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

.faq-header .section-title {
  font-size: 28px;
}

.faq-header .section-subtitle {
  margin: 0 auto;
  max-width: 520px;
}

.faq-list {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-item {
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.faq-item:hover {
  border-color: var(--teal-200);
}

.faq-item.open {
  border-color: var(--teal-300);
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.06);
}

.faq-question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-800);
  user-select: none;
}

.faq-chevron {
  flex-shrink: 0;
  color: var(--gray-400);
  transition: transform 0.3s ease;
}

.faq-chevron.rotated {
  transform: rotate(180deg);
  color: var(--teal-600);
}

.faq-answer {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.35s ease;
}

.faq-answer.expanded {
  grid-template-rows: 1fr;
}

.faq-answer p {
  overflow: hidden;
  padding: 0 22px;
  font-size: 14px;
  color: var(--gray-500);
  line-height: 1.7;
}

.faq-answer.expanded p {
  padding: 0 22px 18px;
}

/* ─── Responsive ─── */
@media (max-width: 992px) {
  .contact-layout {
    grid-template-columns: 1fr;
  }

  .contact-hero {
    padding: 36px 28px;
  }

  .hero-content h1 {
    font-size: 26px;
  }

  .contact-form-section {
    padding: 24px;
  }

  .faq-section {
    padding: 32px 24px;
  }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .btn-send {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 576px) {
  .contact-hero {
    padding: 28px 20px;
  }

  .hero-content h1 {
    font-size: 22px;
  }

  .contact-form-section {
    padding: 20px;
  }

  .contact-info-card {
    padding: 24px;
  }

  .faq-section {
    padding: 24px 16px;
  }

  .faq-question {
    padding: 14px 16px;
    font-size: 14px;
  }
}
</style>
