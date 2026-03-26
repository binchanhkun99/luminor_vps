<!--
  Trang Checkout
  Cấu hình VPS (chọn OS, thêm RAM/Storage/CPU) + QR thanh toán
  Layout 2 cột: trái = cấu hình, phải = QR thanh toán
-->
<template>
  <div class="checkout-page">
    <div class="container">
      <h1 class="page-title"><Settings :size="28" style="vertical-align: middle" /> Cấu hình VPS</h1>
      <p class="page-subtitle">Tùy chỉnh gói <strong>{{ pkg?.name }}</strong> theo nhu cầu của bạn</p>

      <!-- Mobile: Lưu ý lướt xuống để thanh toán -->
      <div v-if="pkg" class="mobile-scroll-notice">
        <ArrowDown :size="16" />
        Lướt xuống dưới để xem mã QR thanh toán
      </div>

      <!-- Layout 2 cột -->
      <div v-else-if="!pkg" class="not-found glass-card">
        <p>Không tìm thấy gói VPS này.</p>
        <NuxtLink to="/" class="btn btn-primary">← Quay về trang chủ</NuxtLink>
      </div>

      <div v-if="pkg" class="checkout-grid">
        <!-- CỘT TRÁI: Cấu hình -->
        <div class="config-section">
          <!-- Thông tin gói cơ bản -->
          <div class="config-card glass-card">
            <h3><Package :size="16" style="vertical-align: middle" /> Gói cơ bản</h3>
            <div class="base-info">
              <div class="info-row">
                <span>CPU</span>
                <span class="info-value">{{ pkg.cpu }}</span>
              </div>
              <div class="info-row">
                <span>RAM</span>
                <span class="info-value">{{ pkg.ram }}</span>
              </div>
              <div class="info-row">
                <span>Storage</span>
                <span class="info-value">{{ pkg.storage }}</span>
              </div>
              <div class="info-row">
                <span>Bandwidth</span>
                <span class="info-value">{{ pkg.bandwidth }}</span>
              </div>
              <div class="info-row price-row">
                <span>Giá gói</span>
                <span class="info-value accent">{{ pkg.priceLabel }} VNĐ/tháng</span>
              </div>
            </div>
          </div>

          <!-- Chọn hệ điều hành -->
          <div class="config-card glass-card">
            <h3><Monitor :size="16" style="vertical-align: middle" /> Hệ điều hành</h3>
            <select v-model="selectedOs" class="input os-select">
              <option v-for="os in osList" :key="os" :value="os">{{ os }}</option>
            </select>
          </div>

          <!-- Mua thêm tài nguyên -->
          <div class="config-card glass-card">
            <h3><Rocket :size="16" style="vertical-align: middle" /> Nâng cấp tài nguyên</h3>

            <!-- Extra CPU -->
            <div class="upgrade-item">
              <div class="upgrade-header">
                <span class="upgrade-label"><Cpu :size="14" class="upgrade-icon" /> Thêm CPU</span>
                <span class="upgrade-price">+35,000 VNĐ / core</span>
              </div>
              <div class="upgrade-control">
                <button class="qty-btn" :disabled="extraCpu <= 0" @click="extraCpu--">−</button>
                <span class="qty-value">{{ extraCpu }} core</span>
                <button class="qty-btn" @click="extraCpu++">+</button>
              </div>
              <span v-if="extraCpu > 0" class="upgrade-total">+{{ formatPrice(extraCpu * 35000) }} VNĐ</span>
            </div>

            <!-- Extra RAM -->
            <div class="upgrade-item">
              <div class="upgrade-header">
                <span class="upgrade-label"><MemoryStick :size="14" class="upgrade-icon" /> Thêm RAM</span>
                <span class="upgrade-price">+25,000 VNĐ / GB</span>
              </div>
              <div class="upgrade-control">
                <button class="qty-btn" :disabled="extraRam <= 0" @click="extraRam--">−</button>
                <span class="qty-value">{{ extraRam }} GB</span>
                <button class="qty-btn" @click="extraRam++">+</button>
              </div>
              <span v-if="extraRam > 0" class="upgrade-total">+{{ formatPrice(extraRam * 25000) }} VNĐ</span>
            </div>

            <!-- Extra Storage -->
            <div class="upgrade-item">
              <div class="upgrade-header">
                <span class="upgrade-label"><HardDrive :size="14" class="upgrade-icon" /> Thêm Storage</span>
                <span class="upgrade-price">+2,000 VNĐ / GB</span>
              </div>
              <div class="upgrade-control">
                <button class="qty-btn" :disabled="extraStorage <= 0" @click="extraStorage -= 10">−10</button>
                <span class="qty-value">{{ extraStorage }} GB</span>
                <button class="qty-btn" @click="extraStorage += 10">+10</button>
              </div>
              <span v-if="extraStorage > 0" class="upgrade-total">+{{ formatPrice(extraStorage * 2000) }} VNĐ</span>
            </div>
          </div>

          <!-- Chọn chu kỳ thanh toán -->
          <div class="config-card glass-card">
            <h3><CalendarClock :size="16" style="vertical-align: middle" /> Chu kỳ thanh toán</h3>
            <div class="cycle-options">
              <label class="cycle-option" :class="{ active: months === 1 }">
                <input type="radio" v-model="months" :value="1" />
                <div class="cycle-content">
                  <span class="cycle-title">1 Tháng</span>
                  <span class="cycle-price">{{ pkg.priceLabel }} VNĐ/tháng</span>
                </div>
              </label>

              <label class="cycle-option" :class="{ active: months === 3 }">
                <input type="radio" v-model="months" :value="3" />
                <div class="cycle-content">
                  <div class="cycle-title-wrap">
                    <span class="cycle-title">3 Tháng</span>
                    <span class="discount-badge">-5%</span>
                  </div>
                  <span class="cycle-price">{{ formatPrice(pkg.price * 3 * 0.95) }} VNĐ/3 tháng</span>
                </div>
              </label>
            </div>
          </div>

          <!-- Tổng tiền -->
          <div class="config-card glass-card total-card">
            <div class="total-breakdown">
              <div class="info-row">
                <span>Gói {{ pkg.name }} x {{ months }} tháng</span>
                <span>{{ formatPrice(pkg.price * months) }} VNĐ</span>
              </div>
              <div v-if="months === 3" class="info-row discount-row">
                <span>Giảm giá (5%)</span>
                <span>- {{ formatPrice(pkg.price * 3 * 0.05) }} VNĐ</span>
              </div>
              <div v-if="extraCpu > 0" class="info-row">
                <span>+ {{ extraCpu }} CPU core x {{ months }} tháng</span>
                <span>{{ formatPrice(extraCpu * 35000 * months) }} VNĐ</span>
              </div>
              <div v-if="extraRam > 0" class="info-row">
                <span>+ {{ extraRam }} GB RAM x {{ months }} tháng</span>
                <span>{{ formatPrice(extraRam * 25000 * months) }} VNĐ</span>
              </div>
              <div v-if="extraStorage > 0" class="info-row">
                <span>+ {{ extraStorage }} GB Storage x {{ months }} tháng</span>
                <span>{{ formatPrice(extraStorage * 2000 * months) }} VNĐ</span>
              </div>
              <div class="info-row total-row">
                <span>Tổng thanh toán</span>
                <span class="total-price">{{ formatPrice(totalAmount) }} VNĐ</span>
              </div>
            </div>
          </div>
        </div>

        <!-- CỘT PHẢI: QR Thanh toán -->
        <div class="payment-section">
          <div class="payment-sticky">
            <!-- QR Code -->
            <div class="payment-card glass-card">
              <h3><QrCode :size="16" style="vertical-align: middle" /> Quét mã QR để thanh toán</h3>
              <div class="qr-wrapper">
                <img
                  :src="qrCodeUrl"
                  alt="QR Code thanh toán"
                  class="qr-image"
                  loading="lazy"
                />
              </div>
            </div>

            <!-- Bank Details -->
            <div class="payment-card glass-card">
              <h3><Landmark :size="16" style="vertical-align: middle" /> Thông tin chuyển khoản</h3>
              <div class="bank-details">
                <div class="bank-row">
                  <span class="bank-label">Ngân hàng</span>
                  <span class="bank-value">VIB</span>
                </div>
                <div class="bank-row">
                  <span class="bank-label">Số tài khoản</span>
                  <span class="bank-value">
                    {{ bankAccount }}
                    <button class="copy-btn" title="Sao chép" @click="copyText(bankAccount)"><Copy :size="13" /></button>
                  </span>
                </div>
                <div class="bank-row">
                  <span class="bank-label">Nội dung CK</span>
                  <span class="bank-value accent">
                    {{ transferContent }}
                    <button class="copy-btn" title="Sao chép" @click="copyText(transferContent)"><Copy :size="13" /></button>
                  </span>
                </div>
                <div class="bank-row">
                  <span class="bank-label">Số tiền</span>
                  <span class="bank-value accent">{{ formatPrice(totalAmount) }} VNĐ</span>
                </div>
              </div>
            </div>

            <!-- Copied toast -->
            <Transition name="fade">
              <div v-if="showCopied" class="copied-toast">✅ Đã sao chép!</div>
            </Transition>

            <!-- Notice -->
            <div class="notice glass-card">
              <p><Info :size="14" style="vertical-align: middle" /> Sau khi chuyển khoản thành công, admin sẽ kích hoạt VPS cho bạn trong vòng <strong>15 phút</strong>.</p>
            </div>

            <!-- Submit Button -->
            <button
              class="btn btn-primary btn-lg btn-block submit-btn"
              :disabled="isSubmitting"
              @click="handleSubmit"
            >
              <span v-if="isSubmitting" class="spinner"></span>
              <span v-else><CircleCheck :size="16" style="vertical-align: middle" /> Đã thanh toán xong</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Settings, Package, Monitor, Rocket, Cpu, MemoryStick, HardDrive, QrCode, Landmark, Copy, Info, CircleCheck, ArrowDown, CalendarClock } from 'lucide-vue-next'

// SEO
useHead({ title: 'Cấu hình & Thanh toán VPS - VPS Shop' })

const route = useRoute()
const config = useRuntimeConfig()
const { isLoggedIn } = useAuth()
const { getPackageById } = usePackages()

// Redirect nếu chưa login
const showAuthModal = inject<Ref<boolean>>('showAuthModal')
onMounted(() => {
  if (!isLoggedIn.value) {
    if (showAuthModal) showAuthModal.value = true
    navigateTo('/')
  }
})

// Lấy gói VPS từ route param
const pkg = computed(() => getPackageById(route.params.id as string))

// Danh sách OS
const osList = [
  'Windows Server 2022',
  'Windows Server 2019',
  'Ubuntu 22.04 LTS',
  'Ubuntu 20.04 LTS',
  'CentOS 7',
  'Debian 12',
  'Debian 11',
]
const selectedOs = ref('Windows Server 2022')

// Upgrade values
const extraCpu = ref(0)
const extraRam = ref(0)
const extraStorage = ref(0)

// Chu kỳ thanh toán (tháng)
const months = ref(1)

// Tính tổng tiền
const totalAmount = computed(() => {
  if (!pkg.value) return 0

  const basePriceMultiplier = months.value === 3 ? (months.value * 0.95) : months.value
  const baseCost = pkg.value.price * basePriceMultiplier
  const addonsCost = (extraCpu.value * 35000 + extraRam.value * 25000 + extraStorage.value * 2000) * months.value

  return baseCost + addonsCost
})

// Bank info
const bankAccount = config.public.bankAccount as string
const bankAccountName = config.public.bankAccountName as string

// Nội dung chuyển khoản (sẽ update sau khi tạo order)
const transferContent = computed(() => `VPS ${pkg.value?.name || ''}`)

// QR Code URL
const qrCodeUrl = computed(() => {
  const bankCode = config.public.bankCode
  const info = encodeURIComponent(transferContent.value)
  return `https://img.vietqr.io/image/${bankCode}-${bankAccount}-compact2.png?amount=${totalAmount.value}&addInfo=${info}&accountName=${encodeURIComponent(bankAccountName)}`
})

// Format price
function formatPrice(n: number): string {
  return n.toLocaleString('vi-VN')
}

// Copy to clipboard
const showCopied = ref(false)
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  showCopied.value = true
  setTimeout(() => { showCopied.value = false }, 2000)
}

// Submit order
const isSubmitting = ref(false)
async function handleSubmit() {
  if (!pkg.value || isSubmitting.value) return
  isSubmitting.value = true

  try {
    await $fetch('/api/orders', {
      method: 'POST',
      body: {
        packageId: pkg.value.id,
        packageName: pkg.value.name,
        amount: pkg.value.price,
        os: selectedOs.value,
        extraRam: extraRam.value,
        extraStorage: extraStorage.value,
        extraCpu: extraCpu.value,
        months: months.value,
      },
    })
    // Redirect sang trang My VPS
    navigateTo('/my-vps')
  } catch (error) {
    console.error('Failed to create order:', error)
    alert('Có lỗi xảy ra. Vui lòng thử lại.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.checkout-page {
  padding: var(--space-2xl) 0;
}

.page-title {
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 800;
  margin-bottom: var(--space-xs);
}

.page-subtitle {
  color: var(--color-text-secondary);
  font-size: 16px;
  margin-bottom: var(--space-xl);
}

.page-subtitle strong {
  color: var(--color-accent-primary);
}

.not-found {
  padding: var(--space-2xl);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
}

/* Layout 2 cột */
.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: var(--space-xl);
  align-items: start;
}

/* Config Section */
.config-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.config-card {
  padding: var(--space-lg);
}

.config-card h3 {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: var(--space-md);
  color: var(--color-text-primary);
}

/* Base Info */
.base-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: var(--color-text-secondary);
  padding: var(--space-xs) 0;
}

.info-value {
  font-weight: 600;
  color: var(--color-text-primary);
}

.info-value.accent,
.accent {
  color: var(--color-accent-primary);
}

.price-row {
  border-top: 1px dashed var(--color-border);
  margin-top: var(--space-xs);
  padding-top: var(--space-sm);
}

/* OS Select */
.os-select {
  cursor: pointer;
  padding: var(--space-md);
  font-size: 15px;
  background: rgba(255, 255, 255, 0.05);
  color: var(--color-text-primary);
}

/* Fix native dropdown options - dark text on white bg */
.os-select option {
  background: #1e293b;
  color: #f1f5f9;
  padding: 8px;
}

/* Upgrade Items */
.upgrade-item {
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--color-border);
}

.upgrade-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.upgrade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.upgrade-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.upgrade-icon {
  color: var(--color-accent-primary);
}

.upgrade-price {
  font-size: 12px;
  color: var(--color-text-muted);
}

.upgrade-control {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.qty-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.05);
  color: var(--color-text-primary);
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.qty-btn:hover:not(:disabled) {
  border-color: var(--color-accent-primary);
  background: rgba(129, 140, 248, 0.1);
}

.qty-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.qty-value {
  font-size: 16px;
  font-weight: 700;
  min-width: 80px;
  text-align: center;
  color: var(--color-text-primary);
}

.upgrade-total {
  display: block;
  text-align: right;
  font-size: 13px;
  color: var(--color-accent-primary);
  margin-top: var(--space-xs);
}

/* Total Card */
.total-card {
  border-color: rgba(129, 140, 248, 0.3);
  background: rgba(99, 102, 241, 0.05);
}

.total-breakdown {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.total-row {
  border-top: 2px solid var(--color-border);
  margin-top: var(--space-sm);
  padding-top: var(--space-md);
  font-weight: 700;
  font-size: 16px;
}

.total-price {
  font-size: 22px;
  font-weight: 800;
  color: var(--color-accent-primary);
}

/* Payment Section */
.payment-section {
  position: relative;
}

.payment-sticky {
  position: sticky;
  top: 80px;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.payment-card {
  padding: var(--space-lg);
}

.payment-card h3 {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: var(--space-md);
  text-align: center;
}

.qr-wrapper {
  text-align: center;
}

.qr-image {
  width: 100%;
  max-width: 280px;
  border-radius: var(--radius-md);
  background: white;
  padding: var(--space-xs);
}

/* Bank Details */
.bank-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.bank-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  gap: var(--space-sm);
}

.bank-label {
  color: var(--color-text-muted);
  white-space: nowrap;
}

.bank-value {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-weight: 600;
  color: var(--color-text-primary);
  text-align: right;
}

.copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  color: var(--color-text-secondary);
  opacity: 0.7;
  transition: all var(--transition-fast);
  padding: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.copy-btn:hover {
  opacity: 1;
}

/* Copied Toast */
.copied-toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--color-success);
  color: #0f172a;
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  z-index: 2000;
}

/* Notice */
.notice {
  padding: var(--space-md);
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.notice strong {
  color: var(--color-text-primary);
}

.submit-btn {
  padding: var(--space-md) var(--space-xl);
  font-size: 16px;
  animation: pulse-glow 2s ease-in-out infinite;
  position: relative;
}

.submit-btn:disabled {
  animation: none;
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 8px rgba(129, 140, 248, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(129, 140, 248, 0.6), 0 0 40px rgba(129, 140, 248, 0.2);
    transform: scale(1.02);
  }
}

/* Mobile scroll notice */
.mobile-scroll-notice {
  display: none;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: var(--space-sm) var(--space-md);
  margin-bottom: var(--space-md);
  background: rgba(251, 191, 36, 0.08);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: var(--radius-md);
  color: var(--color-warning);
  font-size: 13px;
  font-weight: 600;
  animation: bounce-hint 2s ease-in-out infinite;
}

@keyframes bounce-hint {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}

/* Fade */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Responsive */
@media (max-width: 900px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }

  .payment-sticky {
    position: static;
  }

  .mobile-scroll-notice {
    display: flex;
  }
}
/* Billing Cycle */
.cycle-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
  margin-top: var(--space-sm);
}

.cycle-option {
  display: flex;
  align-items: center;
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  position: relative;
  overflow: hidden;
}

.cycle-option input {
  display: none;
}

.cycle-option:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
}

.cycle-option.active {
  border-color: var(--color-accent-primary);
  background: rgba(129, 140, 248, 0.08);
  box-shadow: 0 0 0 1px var(--color-accent-primary);
}

.cycle-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cycle-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cycle-title {
  font-weight: 700;
  color: var(--color-text-primary);
  font-size: 15px;
}

.cycle-price {
  font-size: 13px;
  color: var(--color-text-secondary);
}

.discount-badge {
  background: rgba(52, 211, 153, 0.15);
  color: var(--color-success);
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}

.discount-row span {
  color: var(--color-success);
}

@media (max-width: 640px) {
  .cycle-options {
    grid-template-columns: 1fr;
  }
}
</style>
