<!--
  AppHeader Component
  Navigation header với logo, menu, và nút đăng nhập/user info
-->
<template>
  <header class="app-header">
    <div class="container header-inner">
      <!-- Logo -->
      <NuxtLink to="/" class="header-logo">
        <Server :size="24" class="logo-icon" />
        <span class="logo-text">Luminor<span class="logo-accent">VPS</span></span>
      </NuxtLink>

      <!-- Navigation -->
      <nav class="header-nav">
        <NuxtLink to="/" class="nav-link">Trang chủ</NuxtLink>
        <a href="/#packages" class="nav-link">Gói VPS</a>
        <NuxtLink v-if="isLoggedIn" to="/my-vps" class="nav-link">VPS của tôi</NuxtLink>
      </nav>

      <!-- Auth Button -->
      <div class="header-actions">
        <template v-if="isLoggedIn">
          <span class="user-email">{{ user?.email }}</span>
          <button class="btn btn-ghost btn-sm" @click="handleLogout">
            Đăng xuất
          </button>
        </template>
        <template v-else>
          <button class="btn btn-primary btn-sm" @click="$emit('openAuth')">
            Đăng nhập
          </button>
        </template>
      </div>

      <!-- Mobile Menu Toggle -->
      <button class="mobile-toggle" @click="mobileOpen = !mobileOpen">
        <span :class="{ open: mobileOpen }">☰</span>
      </button>
    </div>

    <!-- Mobile Menu -->
    <Transition name="slide">
      <div v-if="mobileOpen" class="mobile-menu">
        <NuxtLink to="/" class="nav-link" @click="mobileOpen = false">Trang chủ</NuxtLink>
        <a href="/#packages" class="nav-link" @click="mobileOpen = false">Gói VPS</a>
        <NuxtLink v-if="isLoggedIn" to="/my-vps" class="nav-link" @click="mobileOpen = false">VPS của tôi</NuxtLink>
        <template v-if="isLoggedIn">
          <span class="user-email">{{ user?.email }}</span>
          <button class="btn btn-ghost btn-sm btn-block" @click="handleLogout">
            Đăng xuất
          </button>
        </template>
        <template v-else>
          <button class="btn btn-primary btn-sm btn-block" @click="$emit('openAuth'); mobileOpen = false">
            Đăng nhập
          </button>
        </template>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
defineEmits(['openAuth'])

import { Server } from 'lucide-vue-next'

const { user, isLoggedIn, logout } = useAuth()
const mobileOpen = ref(false)

async function handleLogout() {
  await logout()
  mobileOpen.value = false
}
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(10, 14, 26, 0.85);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--color-border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  gap: var(--space-lg);
}

/* Logo */
.header-logo {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 20px;
  font-weight: 800;
  color: var(--color-text-primary);
  text-decoration: none;
}

.logo-icon {
  font-size: 24px;
}

.logo-accent {
  color: var(--color-accent-primary);
}

/* Nav */
.header-nav {
  display: flex;
  gap: var(--space-lg);
}

.nav-link {
  color: var(--color-text-secondary);
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: color var(--transition-fast);
  padding: var(--space-xs) 0;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--color-accent-primary);
}

/* Actions */
.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.user-email {
  color: var(--color-text-secondary);
  font-size: 13px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Mobile */
.mobile-toggle {
  display: none;
  background: none;
  border: none;
  color: var(--color-text-primary);
  font-size: 24px;
  cursor: pointer;
}

.mobile-menu {
  display: none;
  flex-direction: column;
  gap: var(--space-md);
  padding: var(--space-md);
  border-top: 1px solid var(--color-border);
}

@media (max-width: 768px) {
  .header-nav,
  .header-actions {
    display: none;
  }

  .mobile-toggle {
    display: block;
  }

  .mobile-menu {
    display: flex;
  }
}

/* Transitions */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.slide-enter-to,
.slide-leave-from {
  max-height: 300px;
  opacity: 1;
}
</style>
