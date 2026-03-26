<!--
  Default Layout
  Layout chung cho tất cả trang: Header + Content + Footer
-->
<template>
  <div class="layout">
    <AppHeader @open-auth="showAuthModal = true" />

    <main class="main-content">
      <slot />
    </main>

    <AppFooter />

    <!-- Auth Modal (global) -->
    <AuthModal
      v-if="showAuthModal"
      @close="showAuthModal = false"
      @logged-in="showAuthModal = false"
    />
  </div>
</template>

<script setup lang="ts">
const showAuthModal = ref(false)

// Kiểm tra trạng thái login khi app load
const { fetchUser } = useAuth()
onMounted(() => {
  fetchUser()
})

// Expose showAuthModal cho page sử dụng
provide('showAuthModal', showAuthModal)
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
}
</style>
