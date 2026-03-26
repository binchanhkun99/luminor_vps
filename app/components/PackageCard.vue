<!--
  PackageCard Component
  Hiển thị thông tin một gói VPS với hover animation
  Sử dụng Lucide icons chuyên nghiệp
-->
<template>
  <div class="package-card glass-card" :class="{ popular: pkg.popular }">
    <!-- Badge gói phổ biến -->
    <div v-if="pkg.popular" class="popular-badge">
      <span class="badge badge-popular"><Star :size="12" /> PHỔ BIẾN</span>
    </div>

    <!-- Header -->
    <div class="card-header">
      <h3 class="package-name">{{ pkg.name }}</h3>
      <div class="price-wrapper">
        <span class="price">{{ pkg.priceLabel }}</span>
        <span class="price-unit">VNĐ/tháng</span>
      </div>
    </div>

    <!-- Specs -->
    <div class="specs">
      <div class="spec-item">
        <Cpu :size="16" class="spec-icon" />
        <span class="spec-label">CPU</span>
        <span class="spec-value">{{ pkg.cpu }}</span>
      </div>
      <div class="spec-item">
        <MemoryStick :size="16" class="spec-icon" />
        <span class="spec-label">RAM</span>
        <span class="spec-value">{{ pkg.ram }}</span>
      </div>
      <div class="spec-item">
        <HardDrive :size="16" class="spec-icon" />
        <span class="spec-label">Storage</span>
        <span class="spec-value">{{ pkg.storage }}</span>
      </div>
      <div class="spec-item">
        <Wifi :size="16" class="spec-icon" />
        <span class="spec-label">Bandwidth</span>
        <span class="spec-value">{{ pkg.bandwidth }}</span>
      </div>
    </div>

    <!-- Features -->
    <ul class="features">
      <li v-for="(feature, index) in pkg.features" :key="index">
        <CircleCheck :size="14" class="check" />
        {{ feature }}
      </li>
    </ul>

    <!-- CTA Button -->
    <button
      class="btn btn-block"
      :class="pkg.popular ? 'btn-primary btn-lg' : 'btn-outline btn-lg'"
      @click="$emit('buy', pkg)"
    >
      Mua ngay
    </button>
  </div>
</template>

<script setup lang="ts">
import type { VpsPackage } from '~/composables/usePackages'
import { Cpu, MemoryStick, HardDrive, Wifi, CircleCheck, Star } from 'lucide-vue-next'

defineProps<{
  pkg: VpsPackage
}>()

defineEmits(['buy'])
</script>

<style scoped>
.package-card {
  position: relative;
  padding: var(--space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  overflow: hidden;
}

/* Gói phổ biến - viền gradient đặc biệt */
.package-card.popular {
  border-color: rgba(129, 140, 248, 0.3);
  background: rgba(99, 102, 241, 0.08);
}

.package-card.popular::before {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: var(--radius-lg);
  padding: 1px;
  background: linear-gradient(135deg, var(--color-accent-primary), transparent, var(--color-accent-secondary));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.popular-badge {
  position: absolute;
  top: var(--space-md);
  right: var(--space-md);
}

/* Header */
.card-header {
  text-align: center;
}

.package-name {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: var(--space-sm);
  color: var(--color-text-primary);
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--space-xs);
}

.price {
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--color-accent-primary), #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.price-unit {
  font-size: 14px;
  color: var(--color-text-muted);
}

/* Specs */
.specs {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.spec-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-sm);
}

.spec-icon {
  color: var(--color-accent-primary);
  flex-shrink: 0;
}

.spec-label {
  font-size: 13px;
  color: var(--color-text-muted);
  min-width: 65px;
  flex-shrink: 0;
}

.spec-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-left: auto;
  white-space: nowrap;
  text-align: right;
}

/* Features */
.features {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  flex: 1;
}

.features li {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 13px;
  color: var(--color-text-secondary);
}

.check {
  color: var(--color-success);
  flex-shrink: 0;
}
</style>
