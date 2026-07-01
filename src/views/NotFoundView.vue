<script setup>
import { RouterLink } from "vue-router";
import MainLayout from "../layouts/MainLayout.vue";
</script>

<template>
  <MainLayout>
    <div class="not-found">
      <div class="not-found-card">
        <div class="illustration">
          <svg width="160" height="120" viewBox="0 0 160 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Bowl -->
            <ellipse cx="80" cy="90" rx="60" ry="22" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
            <path d="M20 88 Q20 40 80 36 Q140 40 140 88" fill="none" stroke="#cbd5e1" stroke-width="2"/>
            <!-- Leaf -->
            <path d="M80 36 Q90 16 108 18 Q96 24 100 36" fill="#5eead4" opacity="0.7"/>
            <path d="M80 36 Q70 16 52 18 Q64 24 60 36" fill="#5eead4" opacity="0.5"/>
            <!-- Fruit pieces -->
            <circle cx="58" cy="62" r="10" fill="#fda4af" opacity="0.8"/>
            <circle cx="80" cy="68" r="12" fill="#fdba74" opacity="0.8"/>
            <circle cx="102" cy="62" r="10" fill="#fcd34d" opacity="0.8"/>
            <circle cx="68" cy="50" r="7" fill="#86efac" opacity="0.7"/>
            <circle cx="92" cy="50" r="7" fill="#c4b5fd" opacity="0.7"/>
            <!-- Question mark -->
            <text x="80" y="42" text-anchor="middle" font-size="32" font-weight="800" fill="#475569" font-family="system-ui">?</text>
            <!-- Base shadow -->
            <ellipse cx="80" cy="112" rx="50" ry="4" fill="#e2e8f0"/>
          </svg>
        </div>

        <h1 class="error-code">404</h1>
        <h2 class="title">Page Not Found</h2>
        <p class="description">
          Oops! This fruit seems to have rolled off somewhere we can't find it.
        </p>

        <div class="actions">
          <RouterLink to="/" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            Back to Home
          </RouterLink>
          <RouterLink to="/products" class="btn btn-outline">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>
            </svg>
            Browse Fruits
          </RouterLink>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<style scoped>
.not-found {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  animation: fadeInUp 0.4s ease;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.not-found-card {
  text-align: center;
  max-width: 440px;
  background: white;
  padding: 48px 40px;
  border-radius: 20px;
  border: 1px solid var(--gray-200);
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.06);
  transition: box-shadow 0.3s ease;
}

.not-found-card:hover {
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.10);
}

.illustration {
  margin-bottom: 24px;
  display: flex;
  justify-content: center;
}

.illustration svg {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.not-found-card:hover .illustration svg {
  transform: scale(1.05) rotate(-2deg);
}

.error-code {
  font-size: 56px;
  font-weight: 800;
  color: var(--teal-600);
  line-height: 1;
  margin-bottom: 8px;
  letter-spacing: -2px;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 12px;
}

.description {
  font-size: 15px;
  line-height: 1.6;
  color: var(--gray-500);
  margin-bottom: 32px;
}

.actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.actions .btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.btn-primary {
  background: var(--teal-600);
  color: white;
  border: none;
}

.btn-primary:hover {
  background: var(--teal-700);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(13, 148, 136, 0.3);
}

.btn-outline {
  background: transparent;
  color: var(--gray-700);
  border: 1.5px solid var(--gray-300);
}

.btn-outline:hover {
  border-color: var(--teal-500);
  color: var(--teal-700);
  background: rgba(45, 212, 191, 0.06);
  transform: translateY(-2px);
}
</style>
