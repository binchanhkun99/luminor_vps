<!--
  AppHeader Component
  Navigation header với logo, menu, và nút đăng nhập/user info
-->
<template>
  <header class="app-header">
    <div class="container header-inner">
      <!-- Logo -->
      <NuxtLink to="/" class="header-logo">
        <img src="~/assets/images/logo.png" alt="VPSShop" class="logo-img" />
        <span class="logo-text">Luminor<span class="logo-accent">VPS</span></span>
      </NuxtLink>

      <!-- Navigation -->
      <nav class="header-nav">
        <NuxtLink to="/" class="nav-link">Trang chủ</NuxtLink>
        <a href="/#packages" class="nav-link">Gói VPS</a>
        <NuxtLink v-if="isLoggedIn" to="/my-vps" class="nav-link">VPS của tôi</NuxtLink>
        <NuxtLink v-if="isAdmin" to="/admin" class="nav-link admin-link">Admin</NuxtLink>
      </nav>

      <!-- Auth + Telegram -->
      <div class="header-actions">
        <a href="https://t.me/luminor_vps" target="_blank" rel="noopener" class="telegram-btn" title="Liên hệ Telegram">
          <svg class="tg-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
          Liên hệ
        </a>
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
        <a href="https://t.me/luminor_vps" target="_blank" rel="noopener" class="telegram-btn mobile-tg" @click="mobileOpen = false">
          <svg class="tg-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
          Liên hệ Telegram
        </a>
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

const { user, isLoggedIn, isAdmin, logout } = useAuth()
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

.logo-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
  border-radius: 6px;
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

/* Telegram Button */
.telegram-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  background: rgba(0, 136, 204, 0.12);
  color: #29b6f6;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all var(--transition-fast);
  border: 1px solid rgba(0, 136, 204, 0.25);
}

.telegram-btn:hover {
  background: rgba(0, 136, 204, 0.22);
  border-color: rgba(0, 136, 204, 0.5);
}

.tg-icon {
  flex-shrink: 0;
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
