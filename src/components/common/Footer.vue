<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-grid" data-scroll-reveal-stagger>
        <div v-scroll-reveal class="footer-col brand-col">
          <div class="footer-brand">
            <span class="footer-logo">FreshHarvest</span>
          </div>
          <p class="brand-desc">{{ t('footer.brandDesc') }}</p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="Twitter">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="#" class="social-link" aria-label="YouTube">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>
            </a>
          </div>
        </div>

        <div v-scroll-reveal class="footer-col">
          <h4 class="footer-heading">{{ t('footer.quickLinks') }}</h4>
          <ul class="footer-links">
            <li><RouterLink to="/">{{ t('footer.home') }}</RouterLink></li>
            <li><RouterLink to="/products">{{ t('footer.products') }}</RouterLink></li>
            <li><RouterLink to="/about">{{ t('footer.aboutUs') }}</RouterLink></li>
            <li><RouterLink to="/contact">{{ t('footer.contact') }}</RouterLink></li>
          </ul>
        </div>

        <div v-scroll-reveal class="footer-col">
          <h4 class="footer-heading">{{ t('footer.customerCare') }}</h4>
          <ul class="footer-links">
            <li><a href="#faq">{{ t('footer.faq') }}</a></li>
            <li><a href="#shipping">{{ t('footer.shippingInfo') }}</a></li>
            <li><a href="#returns">{{ t('footer.returnsExchanges') }}</a></li>
            <li><a href="#size-guide">{{ t('footer.sizeGuide') }}</a></li>
          </ul>
        </div>

        <div v-scroll-reveal class="footer-col">
          <h4 class="footer-heading">{{ t('footer.contactInfo') }}</h4>
          <ul class="contact-list">
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              hello@freshharvest.com
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              +855 12 345 678
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              123 Orchard Street, Phnom Penh, Cambodia
            </li>
          </ul>
        </div>
      </div>

      <div v-scroll-reveal class="footer-newsletter">
        <div class="newsletter-content">
          <h4>{{ t('footer.newsletterTitle') }}</h4>
          <p>{{ t('footer.newsletterDesc') }}</p>
        </div>
        <form class="newsletter-form" @submit.prevent>
          <input type="email" :placeholder="t('footer.newsletterPlaceholder')" required />
          <button type="submit" class="btn btn-primary">{{ t('footer.subscribe') }}</button>
        </form>
      </div>

      <div class="footer-bottom">
        <p>{{ t('footer.copyright') }}</p>
        <div class="bottom-links">
          <RouterLink to="/privacy">{{ t('footer.privacyPolicy') }}</RouterLink>
          <RouterLink to="/terms">{{ t('footer.termsOfService') }}</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { RouterLink } from "vue-router";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<style scoped>
.footer {
  background: var(--gray-900);
  color: var(--gray-400);
  padding: 60px 0 0;
  margin-top: 60px;
  position: relative;
}

.footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--teal-600), transparent);
}

.container {
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 0 100px;
}

@media (max-width: 1400px) {
  .container {
    padding: 0 60px;
  }
}

@media (max-width: 992px) {
  .container {
    padding: 0 32px;
  }
}

@media (max-width: 576px) {
  .container {
    padding: 0 20px;
  }
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr 1.2fr;
  gap: 40px;
  padding-bottom: 40px;
  border-bottom: 1px solid var(--gray-800);
}

.footer-brand {
  margin-bottom: 16px;
}

.footer-logo {
  font-size: 22px;
  font-weight: 800;
  color: white;
  letter-spacing: -0.5px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer-logo::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--teal-500);
  display: inline-block;
}

.brand-desc {
  font-size: 14px;
  line-height: 1.7;
  color: var(--gray-500);
  margin-bottom: 20px;
}

.social-links {
  display: flex;
  gap: 10px;
}

.social-link {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.06);
  color: var(--gray-500);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.social-link:hover {
  background: var(--teal-600);
  color: white;
  transform: translateY(-2px);
}

.footer-heading {
  font-size: 14px;
  font-weight: 700;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 20px;
}

.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.footer-links a {
  font-size: 14px;
  color: var(--gray-400);
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.footer-links a:hover {
  color: var(--teal-400);
  transform: translateX(4px);
}

.contact-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-list li {
  font-size: 14px;
  color: var(--gray-400);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  line-height: 1.5;
}

.contact-list svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--teal-500);
}

/* Newsletter */
.footer-newsletter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 32px 0;
  border-bottom: 1px solid var(--gray-800);
  flex-wrap: wrap;
}

.newsletter-content h4 {
  font-size: 16px;
  font-weight: 700;
  color: white;
  margin-bottom: 4px;
}

.newsletter-content p {
  font-size: 13px;
  color: var(--gray-500);
}

.newsletter-form {
  display: flex;
  gap: 8px;
  min-width: 360px;
}

.newsletter-form input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid var(--gray-700);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.06);
  color: white;
  font-size: 14px;
  transition: border-color 0.2s;
}

.newsletter-form input::placeholder {
  color: var(--gray-500);
}

.newsletter-form input:focus {
  outline: none;
  border-color: var(--teal-500);
}

/* Bottom bar */
.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 0;
  font-size: 13px;
  color: var(--gray-500);
}

.bottom-links {
  display: flex;
  gap: 24px;
}

.bottom-links a {
  color: var(--gray-500);
  transition: color 0.2s;
}

.bottom-links a:hover {
  color: var(--teal-400);
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 32px;
  }

  .brand-col {
    grid-column: 1 / -1;
  }

  .newsletter-form {
    min-width: 100%;
  }
}

@media (max-width: 576px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .footer-newsletter {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }

  .newsletter-form {
    flex-direction: column;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
