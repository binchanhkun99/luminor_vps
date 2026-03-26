<!--
  Trang chủ - Home Page
  Hero section + danh sách gói VPS
  Khi bấm "Mua ngay":
    - Nếu chưa đăng nhập → mở AuthModal
    - Nếu đã đăng nhập → tạo order → mở PaymentModal
-->
<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container hero-content">
        <div class="hero-badge">
          <span class="badge badge-popular">🔥 KHUYẾN MÃI ĐẶC BIỆT</span>
        </div>
        <h1 class="hero-title">
          VPS Hiệu Năng Cao<br />
          <span class="gradient-text">Giá Siêu Tốt</span>
        </h1>
        <p class="hero-desc">
          Máy chủ ảo tốc độ cao, SSD NVMe, uptime 99.99%.
          Hỗ trợ kỹ thuật 24/7 — khởi tạo trong 5 phút.
        </p>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-value">99.99%</span>
            <span class="stat-label">Uptime</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">24/7</span>
            <span class="stat-label">Support</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">5 phút</span>
            <span class="stat-label">Kích hoạt</span>
          </div>
        </div>
        <a href="#packages" class="btn btn-primary btn-lg hero-cta">
          Xem gói VPS →
        </a>
      </div>

      <!-- Hero background decorations -->
      <div class="hero-bg">
        <div class="hero-orb hero-orb-1"></div>
        <div class="hero-orb hero-orb-2"></div>
        <div class="hero-grid"></div>
      </div>
    </section>

    <!-- Packages Section -->
    <section id="packages" class="packages-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Chọn gói VPS phù hợp</h2>
          <p class="section-desc">
            Tất cả các gói đều bao gồm SSD tốc độ cao, IP tĩnh, và hỗ trợ kỹ thuật 24/7.
          </p>
        </div>

        <div class="packages-grid">
          <PackageCard
            v-for="pkg in packages"
            :key="pkg.id"
            :pkg="pkg"
            @buy="handleBuy"
          />
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Tại sao chọn chúng tôi?</h2>
        </div>
        <div class="features-grid">
          <div class="feature-item glass-card">
            <Zap :size="40" class="feature-icon" />
            <h3>Tốc độ cực nhanh</h3>
            <p>SSD NVMe enterprise, CPU Intel Xeon mới nhất, mạng 10Gbps.</p>
          </div>
          <div class="feature-item glass-card">
            <ShieldCheck :size="40" class="feature-icon" />
            <h3>Bảo mật cao</h3>
            <p>DDoS Protection, Firewall, backup tự động, SSL miễn phí.</p>
          </div>
          <div class="feature-item glass-card">
            <Headset :size="40" class="feature-icon" />
            <h3>Hỗ trợ 24/7</h3>
            <p>Đội ngũ kỹ thuật chuyên nghiệp, phản hồi trong 15 phút.</p>
          </div>
          <div class="feature-item glass-card">
            <TrendingUp :size="40" class="feature-icon" />
            <h3>Dễ dàng nâng cấp</h3>
            <p>Nâng cấp CPU, RAM, Storage bất cứ lúc nào mà không downtime.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { VpsPackage } from '~/composables/usePackages'
import { Zap, ShieldCheck, Headset, TrendingUp } from 'lucide-vue-next'

// SEO
useHead({
  title: 'VPS Shop - Mua VPS giá rẻ, chất lượng cao',
  meta: [
    { name: 'description', content: 'Dịch vụ VPS tốc độ cao, uptime 99.99%, hỗ trợ 24/7. Giá chỉ từ 99,000 VNĐ/tháng.' },
  ],
})

const { packages } = usePackages()
const { isLoggedIn } = useAuth()

// showAuthModal được provide từ layout
const showAuthModal = inject<Ref<boolean>>('showAuthModal')

/**
 * Xử lý khi user bấm "Mua ngay"
 * - Chưa đăng nhập → mở AuthModal
 * - Đã đăng nhập → chuyển sang trang checkout
 */
function handleBuy(pkg: VpsPackage) {
  if (!isLoggedIn.value) {
    if (showAuthModal) {
      showAuthModal.value = true
    }
    return
  }

  // Navigate tới trang checkout với package ID
  navigateTo(`/checkout/${pkg.id}`)
}
</script>

<style scoped>
/* =================== */
/* Hero Section        */
/* =================== */
.hero {
  position: relative;
  padding: var(--space-3xl) 0;
  overflow: hidden;
  min-height: 70vh;
  display: flex;
  align-items: center;
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
}

.hero-badge {
  animation: slideUp 0.6s ease;
}

.hero-title {
  font-size: clamp(32px, 5vw, 56px);
  font-weight: 800;
  line-height: 1.2;
  animation: slideUp 0.6s ease 0.1s both;
}

.gradient-text {
  background: linear-gradient(135deg, #818cf8, #a78bfa, #c084fc);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-desc {
  font-size: clamp(16px, 2vw, 18px);
  color: var(--color-text-secondary);
  max-width: 600px;
  line-height: 1.6;
  animation: slideUp 0.6s ease 0.2s both;
}

/* Hero Stats */
.hero-stats {
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  animation: slideUp 0.6s ease 0.3s both;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--color-accent-primary);
}

.stat-label {
  font-size: 12px;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-divider {
  width: 1px;
  height: 32px;
  background: var(--color-border);
}

.hero-cta {
  animation: slideUp 0.6s ease 0.4s both;
  text-decoration: none;
}

/* Hero Background */
.hero-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
}

.hero-orb-1 {
  top: -20%;
  right: -10%;
  width: 500px;
  height: 500px;
  background: var(--color-accent-primary);
}

.hero-orb-2 {
  bottom: -30%;
  left: -10%;
  width: 400px;
  height: 400px;
  background: #c084fc;
}

.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 60px 60px;
  mask-image: radial-gradient(ellipse at center, black 30%, transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse at center, black 30%, transparent 70%);
}

/* ===================== */
/* Packages Section      */
/* ===================== */
.packages-section {
  padding: var(--space-3xl) 0;
}

.section-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.section-title {
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 800;
  margin-bottom: var(--space-sm);
}

.section-desc {
  font-size: 16px;
  color: var(--color-text-secondary);
  max-width: 500px;
  margin: 0 auto;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-lg);
}

/* ===================== */
/* Features Section      */
/* ===================== */
.features-section {
  padding: var(--space-2xl) 0;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-lg);
}

.feature-item {
  padding: var(--space-xl);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

.feature-icon {
  color: var(--color-accent-primary);
}

.feature-item h3 {
  font-size: 16px;
  font-weight: 700;
}

.feature-item p {
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* ===================== */
/* Responsive            */
/* ===================== */
@media (max-width: 768px) {
  .hero {
    min-height: 60vh;
    padding: var(--space-2xl) 0;
  }

  .hero-stats {
    gap: var(--space-md);
  }

  .stat-value {
    font-size: 20px;
  }

  .packages-grid {
    grid-template-columns: 1fr;
    max-width: 400px;
    margin: 0 auto;
  }
}
</style>
