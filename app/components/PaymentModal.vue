<!--
  PaymentModal Component
  Hiển thị thông tin thanh toán + QR VietQR
  - Thông tin gói VPS đã chọn
  - QR Code chuyển khoản
  - Copy nội dung chuyển khoản
  - Giả lập trạng thái "Đã quét QR"
-->
<template>
  <Teleport to="body">
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content payment-modal">
        <!-- Header -->
        <div class="modal-header">
          <h2>💳 Thanh toán</h2>
          <button class="modal-close" @click="$emit('close')">✕</button>
        </div>

        <!-- Thông tin gói VPS -->
        <div class="order-info glass-card">
          <div class="order-row">
            <span class="order-label">Gói VPS:</span>
            <span class="order-value">{{ pkg.name }}</span>
          </div>
          <div class="order-row">
            <span class="order-label">CPU:</span>
            <span class="order-value">{{ pkg.cpu }}</span>
          </div>
          <div class="order-row">
            <span class="order-label">RAM:</span>
            <span class="order-value">{{ pkg.ram }}</span>
          </div>
          <div class="order-row">
            <span class="order-label">Storage:</span>
            <span class="order-value">{{ pkg.storage }}</span>
          </div>
          <div class="order-divider"></div>
          <div class="order-row total-row">
            <span class="order-label">Tổng tiền:</span>
            <span class="order-value total-price">{{ pkg.priceLabel }} VNĐ</span>
          </div>
        </div>

        <!-- QR Code VietQR -->
        <div class="qr-section">
          <h3 class="section-title">Quét mã QR để thanh toán</h3>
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
        <div class="bank-details glass-card">
          <div class="bank-row">
            <span class="bank-label">Ngân hàng:</span>
            <span class="bank-value">VIB (Vietnam International Bank)</span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Số tài khoản:</span>
            <span class="bank-value">
              {{ bankAccount }}
              <button class="copy-btn" @click="copyToClipboard(bankAccount)">📋</button>
            </span>
          </div>
          <div class="bank-row">
            <span class="bank-label">Nội dung CK:</span>
            <span class="bank-value transfer-content">
              {{ transferContent }}
              <button class="copy-btn" @click="copyToClipboard(transferContent)">📋</button>
            </span>
          </div>
        </div>

        <!-- Copied notification -->
        <Transition name="fade">
          <div v-if="showCopied" class="copied-toast">
            ✅ Đã sao chép!
          </div>
        </Transition>

        <!-- Giả lập trạng thái quét QR -->
        <div class="scan-status" :class="{ scanned: isScanned }">
          <div class="status-dot"></div>
          <span>{{ isScanned ? '✅ Đã quét QR - Chờ xác nhận' : '⏳ Đang chờ quét QR...' }}</span>
        </div>

        <!-- Simulate scan button (demo) -->
        <button
          v-if="!isScanned"
          class="btn btn-outline btn-sm simulate-btn"
          @click="simulateScan"
        >
          Giả lập: Đã quét QR
        </button>

        <!-- Notice -->
        <div class="notice glass-card">
          <p>
            ℹ️ <strong>Lưu ý:</strong> Sau khi chuyển khoản thành công, admin sẽ kích hoạt VPS
            cho bạn trong vòng <strong>15 phút</strong>. Nếu quá thời gian, vui lòng liên hệ
            support@luminor.pro.
          </p>
        </div>

        <!-- Action -->
        <button class="btn btn-primary btn-lg btn-block" @click="$emit('close')">
          Đã chuyển khoản
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { VpsPackage } from '~/composables/usePackages'

const props = defineProps<{
  pkg: VpsPackage
  orderId?: string
  orderTransferContent?: string
}>()

defineEmits(['close'])

const config = useRuntimeConfig()

// Bank info từ runtime config (public)
const bankAccount = config.public.bankAccount as string
const bankAccountName = config.public.bankAccountName as string

// Nội dung chuyển khoản
const transferContent = computed(() => {
  return props.orderTransferContent || `VPS ${props.pkg.name}`
})

// URL QR Code VietQR
const qrCodeUrl = computed(() => {
  const bankCode = config.public.bankCode
  const amount = props.pkg.price
  const info = encodeURIComponent(transferContent.value)
  return `https://img.vietqr.io/image/${bankCode}-${bankAccount}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${encodeURIComponent(bankAccountName)}`
})

// Copy to clipboard
const showCopied = ref(false)
async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    showCopied.value = true
    setTimeout(() => {
      showCopied.value = false
    }, 2000)
  } catch {
    // Fallback cho trình duyệt cũ
    const textarea = document.createElement('textarea')
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    showCopied.value = true
    setTimeout(() => { showCopied.value = false }, 2000)
  }
}

// Giả lập trạng thái quét QR
const isScanned = ref(false)
function simulateScan() {
  isScanned.value = true
}
</script>

<style scoped>
.payment-modal {
  max-width: 520px;
}

/* Order Info */
.order-info {
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.order-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.order-label {
  color: var(--color-text-muted);
}

.order-value {
  font-weight: 600;
  color: var(--color-text-primary);
}

.order-divider {
  border-top: 1px dashed var(--color-border);
  margin: var(--space-xs) 0;
}

.total-row {
  padding-top: var(--space-xs);
}

.total-price {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-accent-primary);
}

/* QR Code */
.qr-section {
  text-align: center;
  margin: var(--space-md) 0;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.qr-wrapper {
  display: inline-block;
  background: white;
  padding: var(--space-sm);
  border-radius: var(--radius-md);
}

.qr-image {
  width: 260px;
  height: auto;
  border-radius: var(--radius-sm);
}

/* Bank Details */
.bank-details {
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.bank-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  gap: var(--space-sm);
}

.bank-label {
  color: var(--color-text-muted);
  white-space: nowrap;
}

.bank-value {
  font-weight: 600;
  color: var(--color-text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  text-align: right;
}

.transfer-content {
  color: var(--color-accent-primary);
  word-break: break-all;
}

.copy-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 4px;
  font-size: 14px;
  opacity: 0.6;
  transition: opacity var(--transition-fast);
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

/* Scan Status */
.scan-status {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: rgba(251, 191, 36, 0.08);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: var(--radius-sm);
  font-size: 14px;
  color: var(--color-warning);
}

.scan-status.scanned {
  background: rgba(52, 211, 153, 0.08);
  border-color: rgba(52, 211, 153, 0.2);
  color: var(--color-success);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

.scanned .status-dot {
  animation: none;
}

.simulate-btn {
  align-self: center;
  font-size: 12px;
  opacity: 0.6;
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

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Override modal to be scrollable */
.payment-modal {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}
</style>
