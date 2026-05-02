<!--
  Admin Dashboard Page
  Quản lý đơn hàng: xem danh sách, xác nhận thanh toán, gửi thông tin VPS
  Chỉ truy cập được nếu user có role=admin
-->
<template>
  <div class="admin-page">
    <div class="container">
      <div class="admin-header">
        <div>
          <h1 class="page-title"><ShieldCheck :size="28" style="vertical-align: middle" /> Admin Dashboard</h1>
          <p class="page-subtitle">Quản lý đơn hàng và kích hoạt VPS</p>
        </div>
        <div class="admin-stats">
          <div class="stat-card glass-card">
            <span class="stat-number">{{ orders.length }}</span>
            <span class="stat-label">Tổng đơn</span>
          </div>
          <div class="stat-card glass-card">
            <span class="stat-number pending-num">{{ pendingOrders.length }}</span>
            <span class="stat-label">Chờ duyệt</span>
          </div>
          <div class="stat-card glass-card">
            <span class="stat-number confirmed-num">{{ confirmedOrders.length }}</span>
            <span class="stat-label">Đã duyệt</span>
          </div>
          <div class="stat-card glass-card">
            <span class="stat-number text-warning">{{ renewingOrders.length }}</span>
            <span class="stat-label">Gia hạn</span>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Đang tải danh sách đơn hàng...</p>
      </div>

      <!-- Tabs -->
      <div v-else class="tabs-wrapper">
        <div class="tabs">
          <button class="tab" :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
            <Clock :size="14" /> Chờ duyệt ({{ pendingOrders.length }})
          </button>
          <button class="tab" :class="{ active: activeTab === 'renewing' }" @click="activeTab = 'renewing'">
            <Calendar :size="14" /> Chờ gia hạn ({{ renewingOrders.length }})
          </button>
          <button class="tab" :class="{ active: activeTab === 'confirmed' }" @click="activeTab = 'confirmed'">
            <CircleCheck :size="14" /> Đã duyệt ({{ confirmedOrders.length }})
          </button>
          <button class="tab" :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">
            <List :size="14" /> Tất cả ({{ orders.length }})
          </button>
        </div>

        <!-- Empty state -->
        <div v-if="filteredOrders.length === 0" class="empty-state glass-card">
          <Package :size="48" style="opacity: 0.3" />
          <p>Không có đơn hàng nào</p>
        </div>

        <!-- Orders Table -->
        <div v-else class="orders-table-wrapper">
          <div v-for="order in filteredOrders" :key="order.id" class="order-row glass-card" :class="{ 'row-pending': order.status === 'pending' }">
            <!-- Order Info -->
            <div class="row-main">
              <div class="row-info">
                <div class="row-top">
                  <span class="order-pkg">{{ order.packageName }}</span>
                  <span class="badge" :class="order.status === 'confirmed' ? 'badge-success' : 'badge-pending'">
                    {{ order.status === 'confirmed' ? 'Đã duyệt' : 'Chờ duyệt' }}
                  </span>
                  <span v-if="order.isRenewing" class="badge badge-warning ml-2">Yêu cầu gia hạn</span>
                </div>
                <div class="row-details">
                  <span><Mail :size="12" /> {{ order.userEmail }}</span>
                  <span><Monitor :size="12" /> {{ order.os || 'N/A' }}</span>
                  <span class="amount-tag">{{ formatPrice(order.totalAmount || order.amount) }} VNĐ</span>
                </div>
                <div class="row-meta">
                  <span v-if="order.extraCpu > 0">+{{ order.extraCpu }} CPU</span>
                  <span v-if="order.extraRam > 0">+{{ order.extraRam }}GB RAM</span>
                  <span v-if="order.extraStorage > 0">+{{ order.extraStorage }}GB Storage</span>
                  <span class="transfer-code">CK: {{ order.transferContent }}</span>
                  <span class="order-date">{{ formatDate(order.createdAt) }}</span>
                </div>
              </div>

              <!-- Actions for pending orders -->
              <div v-if="order.status === 'pending'" class="row-actions">
                <button class="btn btn-primary btn-sm" @click="openConfirmModal(order)">
                  <Send :size="14" /> Kích hoạt VPS
                </button>
              </div>

              <!-- VPS Info for confirmed orders -->
              <div v-else-if="order.vpsInfo" class="row-vps-info">
                <span class="vps-tag"><Globe :size="12" /> {{ order.vpsInfo.ip }}</span>
                <span class="vps-tag"><User2 :size="12" /> {{ order.vpsInfo.username }}</span>
                <span class="vps-date">Hết hạn: {{ formatExpiredDate(order.expiredAt) }}</span>
                <button v-if="order.isRenewing" class="btn btn-primary btn-sm ml-2" @click="openRenewModal(order)">
                  Duyệt gia hạn
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
          <div class="modal glass-card">
            <h3><Send :size="18" /> Kích hoạt VPS</h3>
            <p class="modal-subtitle">
              Gói <strong>{{ selectedOrder?.packageName }}</strong> cho <strong>{{ selectedOrder?.userEmail }}</strong>
            </p>

            <div class="form-group">
              <label>IP Address *</label>
              <input v-model="vpsForm.ip" class="input" placeholder="VD: 103.xxx.xxx.xxx" />
            </div>
            <div class="form-group">
              <label>Username *</label>
              <input v-model="vpsForm.username" class="input" placeholder="VD: Administrator" />
            </div>
            <div class="form-group">
              <label>Password *</label>
              <input v-model="vpsForm.password" class="input" placeholder="Mật khẩu VPS" />
            </div>
            <div class="form-group">
              <label>Ghi chú (tuỳ chọn)</label>
              <input v-model="vpsForm.note" class="input" placeholder="Ghi chú thêm..." />
            </div>

            <div class="modal-actions">
              <button class="btn btn-ghost" @click="showModal = false">Huỷ</button>
              <button class="btn btn-primary" :disabled="isConfirming || !vpsForm.ip || !vpsForm.username || !vpsForm.password" @click="confirmOrder">
                <span v-if="isConfirming" class="spinner"></span>
                <span v-else>Xác nhận & Gửi</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Renew Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showRenewModal" class="modal-overlay" @click.self="showRenewModal = false">
          <div class="modal glass-card">
            <h3><Calendar :size="18" /> Duyệt gia hạn VPS</h3>
            <p class="modal-subtitle">
              Gói <strong>{{ selectedRenewOrder?.packageName }}</strong> - {{ selectedRenewOrder?.months || 1 }} tháng
            </p>

            <div class="form-group">
              <label>Ngày hết hạn mới *</label>
              <input v-model="renewForm.expiredAt" type="date" class="input" />
              <p class="text-muted mt-1 text-xs">Hệ thống đã tự động cộng {{ selectedRenewOrder?.months || 1 }} tháng, bạn có thể chỉnh sửa nếu cần.</p>
            </div>

            <div class="modal-actions">
              <button class="btn btn-ghost" @click="showRenewModal = false">Huỷ</button>
              <button class="btn btn-primary" :disabled="isRenewingAction || !renewForm.expiredAt" @click="confirmRenew">
                <span v-if="isRenewingAction" class="spinner"></span>
                <span v-else>Xác nhận duyệt</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Toast -->
    <Transition name="fade">
      <div v-if="toastMsg" class="toast" :class="toastType">{{ toastMsg }}</div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ShieldCheck, Clock, CircleCheck, List, Package, Mail, Monitor, Send, Globe, User2, Calendar } from 'lucide-vue-next'

// SEO
useHead({ title: 'Admin Dashboard - VPS Shop' })

const { isLoggedIn, isAdmin, isInitialized } = useAuth()

// Redirect nếu không phải admin (đợi fetchUser xong)
watchEffect(() => {
  if (isInitialized.value) {
    if (!isLoggedIn.value || !isAdmin.value) {
      navigateTo('/')
    }
  }
})

// State
const loading = ref(true)
const orders = ref<any[]>([])
const activeTab = ref<'pending' | 'confirmed' | 'renewing' | 'all'>('pending')

// Computed
const pendingOrders = computed(() => orders.value.filter(o => o.status === 'pending'))
const confirmedOrders = computed(() => orders.value.filter(o => o.status === 'confirmed' && !o.isRenewing))
const renewingOrders = computed(() => orders.value.filter(o => o.isRenewing))

const filteredOrders = computed(() => {
  if (activeTab.value === 'pending') return pendingOrders.value
  if (activeTab.value === 'confirmed') return confirmedOrders.value
  if (activeTab.value === 'renewing') return renewingOrders.value
  return orders.value
})

// Fetch orders
async function fetchOrders() {
  try {
    const data = await $fetch<{ orders: any[] }>('/api/admin/orders')
    orders.value = data.orders
  } catch {
    orders.value = []
  } finally {
    loading.value = false
  }
}

let refreshInterval: ReturnType<typeof setInterval>

onMounted(() => {
  fetchOrders()
  // Auto-refresh mỗi 15s (chỉ chạy trên client)
  if (import.meta.client) {
    refreshInterval = setInterval(fetchOrders, 15000)
  }
})

onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval)
})

// Confirm Modal
const showModal = ref(false)
const selectedOrder = ref<any>(null)
const isConfirming = ref(false)
const vpsForm = reactive({
  ip: '',
  username: '',
  password: '',
  note: '',
})

function openConfirmModal(order: any) {
  selectedOrder.value = order
  vpsForm.ip = ''
  vpsForm.username = ''
  vpsForm.password = ''
  vpsForm.note = ''
  showModal.value = true
}

// Toast
const toastMsg = ref('')
const toastType = ref('toast-success')

function showToast(msg: string, type = 'toast-success') {
  toastMsg.value = msg
  toastType.value = type
  setTimeout(() => { toastMsg.value = '' }, 3000)
}

async function confirmOrder() {
  if (!selectedOrder.value || isConfirming.value) return
  isConfirming.value = true

  try {
    await $fetch(`/api/admin/orders/${selectedOrder.value.id}`, {
      method: 'PUT',
      body: {
        ip: vpsForm.ip,
        username: vpsForm.username,
        password: vpsForm.password,
        note: vpsForm.note,
      },
    })
    showModal.value = false
    showToast('✅ Đã kích hoạt VPS thành công!')
    await fetchOrders()
  } catch (error: any) {
    showToast(error.data?.message || 'Có lỗi xảy ra', 'toast-error')
  } finally {
    isConfirming.value = false
  }
}

// Renew Modal
const showRenewModal = ref(false)
const selectedRenewOrder = ref<any>(null)
const isRenewingAction = ref(false)
const renewForm = reactive({
  expiredAt: ''
})

function openRenewModal(order: any) {
  selectedRenewOrder.value = order
  
  // Auto calculate new date
  const currentExpired = order.expiredAt ? new Date(order.expiredAt) : new Date('2026-04-04')
  const months = order.months || 1
  currentExpired.setMonth(currentExpired.getMonth() + months)
  
  // Format for input type="date"
  renewForm.expiredAt = currentExpired.toISOString().split('T')[0]
  
  showRenewModal.value = true
}

async function confirmRenew() {
  if (!selectedRenewOrder.value || isRenewingAction.value) return
  isRenewingAction.value = true

  try {
    await $fetch(`/api/admin/orders/${selectedRenewOrder.value.id}/renew`, {
      method: 'PUT',
      body: {
        expiredAt: renewForm.expiredAt
      },
    })
    showRenewModal.value = false
    showToast('✅ Đã duyệt gia hạn VPS thành công!')
    await fetchOrders()
  } catch (error: any) {
    showToast(error.data?.message || 'Có lỗi xảy ra', 'toast-error')
  } finally {
    isRenewingAction.value = false
  }
}

// Helpers
function formatPrice(n: number): string {
  return n.toLocaleString('vi-VN')
}

function formatDate(dateStr: string): string {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleString('vi-VN')
}

function formatExpiredDate(dateStr?: string) {
  if (!dateStr) return '04/04/2026'
  return new Date(dateStr).toLocaleDateString('vi-VN')
}
</script>

<style scoped>
.admin-page {
  padding: var(--space-2xl) 0;
  min-height: 80vh;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
}

.page-title {
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 800;
  margin-bottom: var(--space-xs);
}

.page-subtitle {
  color: var(--color-text-secondary);
  font-size: 14px;
}

/* Stats */
.admin-stats {
  display: flex;
  gap: var(--space-md);
}

.stat-card {
  padding: var(--space-md) var(--space-lg);
  text-align: center;
  min-width: 80px;
}

.stat-number {
  display: block;
  font-size: 24px;
  font-weight: 800;
  color: var(--color-text-primary);
}

.pending-num { color: var(--color-warning); }
.confirmed-num { color: var(--color-success); }

.stat-label {
  font-size: 11px;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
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

/* Tabs */
.tabs {
  display: flex;
  gap: var(--space-xs);
  margin-bottom: var(--space-lg);
  border-bottom: 1px solid var(--color-border);
  padding-bottom: var(--space-xs);
}

.tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: var(--space-sm) var(--space-md);
  background: none;
  border: none;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  transition: all var(--transition-fast);
}

.tab:hover {
  color: var(--color-text-primary);
  background: rgba(255, 255, 255, 0.03);
}

.tab.active {
  color: var(--color-accent-primary);
  border-bottom: 2px solid var(--color-accent-primary);
}

/* Empty */
.empty-state {
  text-align: center;
  padding: var(--space-3xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  color: var(--color-text-muted);
}

/* Order Rows */
.orders-table-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.order-row {
  padding: var(--space-md) var(--space-lg);
}

.order-row.row-pending {
  border-left: 3px solid var(--color-warning);
}

.row-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-lg);
}

.row-info {
  flex: 1;
  min-width: 0;
}

.row-top {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: 4px;
}

.order-pkg {
  font-weight: 700;
  font-size: 15px;
  color: var(--color-text-primary);
}

.row-details {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  font-size: 13px;
  color: var(--color-text-secondary);
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.row-details span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.amount-tag {
  font-weight: 700;
  color: var(--color-accent-primary) !important;
}

.row-meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 12px;
  color: var(--color-text-muted);
  flex-wrap: wrap;
}

.row-meta span {
  background: rgba(255, 255, 255, 0.05);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.transfer-code {
  color: var(--color-accent-primary) !important;
  font-weight: 600;
}

.order-date {
  opacity: 0.6;
}

/* Row Actions */
.row-actions {
  flex-shrink: 0;
}

/* VPS Info in row */
.row-vps-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-shrink: 0;
  flex-wrap: wrap;
}

.vps-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  background: rgba(52, 211, 153, 0.1);
  color: var(--color-success);
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

.vps-date {
  font-size: 11px;
  color: var(--color-text-muted);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: var(--space-md);
}

.modal {
  width: 100%;
  max-width: 480px;
  padding: var(--space-xl);
}

.modal h3 {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 18px;
  font-weight: 700;
  margin-bottom: var(--space-xs);
}

.modal-subtitle {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-lg);
}

.form-group {
  margin-bottom: var(--space-md);
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-xs);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
}

/* Toast */
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: var(--space-sm) var(--space-xl);
  border-radius: var(--radius-full);
  font-size: 14px;
  font-weight: 600;
  z-index: 4000;
  white-space: nowrap;
}

.toast-success {
  background: var(--color-success);
  color: #0f172a;
}

.toast-error {
  background: var(--color-error);
  color: white;
}

/* Fade */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Responsive */
@media (max-width: 768px) {
  .admin-header {
    flex-direction: column;
  }

  .admin-stats {
    width: 100%;
    justify-content: space-between;
  }

  .row-main {
    flex-direction: column;
    align-items: flex-start;
  }

  .row-actions {
    width: 100%;
    margin-top: var(--space-sm);
  }

  .row-actions .btn {
    width: 100%;
  }

  .row-vps-info {
    margin-top: var(--space-sm);
  }

  .tabs {
    overflow-x: auto;
  }
}
</style>
