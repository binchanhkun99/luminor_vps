<!--
  Trang My VPS
  Hiển thị danh sách orders của user
  - Pending: "Đang chờ kiểm tra thanh toán"
  - Confirmed: Hiển thị VPS info (IP, username, password)
-->
<template>
  <div class="my-vps-page">
    <div class="container">
      <h1 class="page-title"><ServerCog :size="28" style="vertical-align: middle" /> VPS của tôi</h1>
      <p class="page-subtitle">Quản lý và theo dõi trạng thái VPS</p>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Đang tải...</p>
      </div>

      <!-- Empty state -->
      <div v-else-if="orders.length === 0" class="empty-state glass-card">
        <Package :size="48" class="empty-icon" />
        <h3>Chưa có đơn hàng nào</h3>
        <p>Hãy chọn một gói VPS phù hợp để bắt đầu.</p>
        <NuxtLink to="/" class="btn btn-primary">Xem gói VPS →</NuxtLink>
      </div>

      <!-- Orders list -->
      <div v-else class="orders-list">
        <div v-for="order in orders" :key="order.id" class="order-card glass-card">
          <!-- Order Header -->
          <div class="order-header">
            <div class="order-title">
              <h3>{{ order.packageName }}</h3>
              <span
                class="badge"
                :class="order.status === 'confirmed' ? 'badge-success' : 'badge-pending'"
              >
                {{ order.status === 'confirmed' ? 'Đã kích hoạt' : 'Đang chờ kiểm tra' }}
              </span>
            </div>
            <span class="order-date">{{ formatDate(order.createdAt) }}</span>
          </div>

          <!-- Pending Status: Thông báo chờ -->
          <div v-if="order.status === 'pending'" class="pending-notice">
            <Clock :size="32" class="pending-icon-svg" />
            <div>
              <h4>Vui lòng đợi kiểm tra thanh toán</h4>
              <p>
                Chúng tôi đang kiểm tra giao dịch chuyển khoản của bạn.
                VPS sẽ được kích hoạt trong vòng <strong>15 phút</strong> sau khi xác nhận.
              </p>
              <p class="transfer-info">
                Nội dung CK: <strong>{{ order.transferContent }}</strong>
              </p>
            </div>
          </div>

          <!-- Confirmed: VPS Info -->
          <div v-else-if="order.vpsInfo" class="vps-info">
            <h4><KeyRound :size="16" style="vertical-align: middle" /> Thông tin kết nối VPS</h4>
            <div class="vps-details">
              <div class="vps-row">
                <span class="vps-label">IP Address</span>
                <span class="vps-value">
                  {{ order.vpsInfo.ip }}
                  <button class="copy-btn" @click="copyText(order.vpsInfo.ip)"><Copy :size="13" /></button>
                </span>
              </div>
              <div class="vps-row">
                <span class="vps-label">Username</span>
                <span class="vps-value">
                  {{ order.vpsInfo.username }}
                  <button class="copy-btn" @click="copyText(order.vpsInfo.username)"><Copy :size="13" /></button>
                </span>
              </div>
              <div class="vps-row">
                <span class="vps-label">Password</span>
                <span class="vps-value password-value">
                  <span :class="{ blurred: !showPassword[order.id] }">
                    {{ showPassword[order.id] ? order.vpsInfo.password : '••••••••' }}
                  </span>
                  <button class="copy-btn" @click="togglePassword(order.id)">
                    <EyeOff v-if="showPassword[order.id]" :size="13" />
                    <Eye v-else :size="13" />
                  </button>
                  <button class="copy-btn" @click="copyText(order.vpsInfo.password)"><Copy :size="13" /></button>
                </span>
              </div>
              <div v-if="order.vpsInfo.note" class="vps-row">
                <span class="vps-label">Ghi chú</span>
                <span class="vps-value note-text">{{ order.vpsInfo.note }}</span>
              </div>
            </div>
          </div>

          <!-- Config Details -->
          <div class="order-config">
            <div class="config-row">
              <span>Hệ điều hành</span>
              <span>{{ order.os || 'Windows Server 2022' }}</span>
            </div>
            <div v-if="order.extraCpu > 0" class="config-row">
              <span>CPU thêm</span>
              <span>+{{ order.extraCpu }} core</span>
            </div>
            <div v-if="order.extraRam > 0" class="config-row">
              <span>RAM thêm</span>
              <span>+{{ order.extraRam }} GB</span>
            </div>
            <div v-if="order.extraStorage > 0" class="config-row">
              <span>Storage thêm</span>
              <span>+{{ order.extraStorage }} GB</span>
            </div>
            <div class="config-row total">
              <span>Tổng thanh toán</span>
              <span class="accent">{{ formatPrice(order.totalAmount || order.amount) }} VNĐ</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Copied toast -->
      <Transition name="fade">
        <div v-if="showCopied" class="copied-toast">✅ Đã sao chép!</div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ServerCog, Package, Clock, KeyRound, Copy, Eye, EyeOff } from 'lucide-vue-next'

// SEO
useHead({ title: 'VPS của tôi - VPS Shop' })

const { isLoggedIn } = useAuth()

// Redirect nếu chưa login
onMounted(() => {
  if (!isLoggedIn.value) {
    navigateTo('/')
  }
})

// Fetch orders
const loading = ref(true)
const orders = ref<any[]>([])

async function fetchOrders() {
  try {
    const data = await $fetch<{ orders: any[] }>('/api/orders')
    orders.value = data.orders
  } catch {
    orders.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)

// Tự động refresh mỗi 30s để kiểm tra trạng thái
const refreshInterval = setInterval(fetchOrders, 30000)
onUnmounted(() => clearInterval(refreshInterval))

// Show/hide password
const showPassword = ref<Record<string, boolean>>({})
function togglePassword(orderId: string) {
  showPassword.value[orderId] = !showPassword.value[orderId]
}

// Format helpers
function formatPrice(n: number): string {
  return n.toLocaleString('vi-VN')
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('vi-VN')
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
</script>

<style scoped>
.my-vps-page {
  padding: var(--space-2xl) 0;
  min-height: 60vh;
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

/* Loading */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-3xl) 0;
  color: var(--color-text-muted);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: var(--space-3xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

.empty-icon {
  font-size: 48px;
}

.empty-state h3 {
  font-size: 18px;
}

.empty-state p {
  color: var(--color-text-muted);
  font-size: 14px;
}

/* Orders List */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.order-card {
  padding: var(--space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

/* Order Header */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.order-title {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.order-title h3 {
  font-size: 18px;
  font-weight: 700;
}

.order-date {
  font-size: 13px;
  color: var(--color-text-muted);
}

/* Pending Notice */
.pending-notice {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: rgba(251, 191, 36, 0.06);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: var(--radius-md);
}

.pending-icon-svg {
  color: var(--color-warning);
  flex-shrink: 0;
}

.pending-notice h4 {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-warning);
  margin-bottom: var(--space-xs);
}

.pending-notice p {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.transfer-info {
  margin-top: var(--space-sm);
}

.transfer-info strong {
  color: var(--color-accent-primary);
}

/* VPS Info */
.vps-info {
  padding: var(--space-lg);
  background: rgba(52, 211, 153, 0.06);
  border: 1px solid rgba(52, 211, 153, 0.2);
  border-radius: var(--radius-md);
}

.vps-info h4 {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-success);
  margin-bottom: var(--space-md);
}

.vps-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.vps-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  padding: var(--space-sm) 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.vps-row:last-child {
  border-bottom: none;
}

.vps-label {
  color: var(--color-text-muted);
  font-size: 13px;
}

.vps-value {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-weight: 600;
  font-family: 'Courier New', monospace;
  color: var(--color-text-primary);
}

.password-value .blurred {
  filter: blur(4px);
  user-select: none;
}

.note-text {
  font-family: inherit;
  font-weight: 400;
  color: var(--color-text-secondary);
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

/* Config Details */
.order-config {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.config-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--color-text-secondary);
  padding: var(--space-xs) 0;
}

.config-row.total {
  border-top: 1px dashed var(--color-border);
  margin-top: var(--space-xs);
  padding-top: var(--space-sm);
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.accent {
  color: var(--color-accent-primary);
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

/* Fade */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Responsive */
@media (max-width: 768px) {
  .order-card {
    padding: var(--space-lg);
  }

  .pending-notice {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .vps-row {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-xs);
  }
}
</style>
