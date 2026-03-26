<!--
  AuthModal Component
  Modal đăng nhập / đăng ký bằng Email + OTP
  Step 1: Nhập email → gửi OTP
  Step 2: Nhập mã OTP → xác thực
-->
<template>
  <Teleport to="body">
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header">
          <h2>{{ step === 'email' ? '🔐 Đăng nhập' : '📧 Nhập mã OTP' }}</h2>
          <button class="modal-close" @click="$emit('close')">✕</button>
        </div>

        <!-- Step 1: Email Input -->
        <div v-if="step === 'email'" class="auth-form">
          <p class="auth-desc">
            Nhập email để nhận mã xác thực OTP. Nếu bạn chưa có tài khoản, hệ thống sẽ tự động tạo mới.
          </p>

          <div class="form-group">
            <label class="form-label" for="auth-email">Email</label>
            <input
              id="auth-email"
              v-model="email"
              type="email"
              class="input"
              placeholder="your@email.com"
              :disabled="isLoading"
              @keyup.enter="handleSendOtp"
            />
          </div>

          <p v-if="error" class="error-text">{{ error }}</p>

          <button
            class="btn btn-primary btn-lg btn-block"
            :disabled="isLoading || !email"
            @click="handleSendOtp"
          >
            <span v-if="isLoading" class="spinner"></span>
            <span v-else>Gửi mã OTP</span>
          </button>
        </div>

        <!-- Step 2: OTP Input -->
        <div v-else class="auth-form">
          <p class="auth-desc">
            Mã OTP đã được gửi đến <strong>{{ email }}</strong>
          </p>

          <div class="form-group">
            <label class="form-label" for="auth-otp">Mã OTP (6 số)</label>
            <input
              id="auth-otp"
              v-model="otpCode"
              type="text"
              class="input otp-input"
              placeholder="000000"
              maxlength="6"
              :disabled="isLoading"
              @keyup.enter="handleVerifyOtp"
            />
          </div>

          <p v-if="error" class="error-text">{{ error }}</p>

          <button
            class="btn btn-primary btn-lg btn-block"
            :disabled="isLoading || otpCode.length !== 6"
            @click="handleVerifyOtp"
          >
            <span v-if="isLoading" class="spinner"></span>
            <span v-else>Xác nhận</span>
          </button>

          <div class="auth-footer">
            <button class="btn btn-ghost btn-sm" @click="step = 'email'; error = ''">
              ← Quay lại
            </button>
            <button
              class="btn btn-ghost btn-sm"
              :disabled="isLoading || resendCooldown > 0"
              @click="handleSendOtp"
            >
              {{ resendCooldown > 0 ? `Gửi lại (${resendCooldown}s)` : 'Gửi lại OTP' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const emit = defineEmits(['close', 'loggedIn'])

const { sendOtp, verifyOtp, isLoading } = useAuth()

const step = ref<'email' | 'otp'>('email')
const email = ref('')
const otpCode = ref('')
const error = ref('')
const resendCooldown = ref(0)
let cooldownInterval: ReturnType<typeof setInterval> | null = null

/**
 * Gửi OTP đến email
 */
async function handleSendOtp() {
  if (!email.value) return
  error.value = ''

  const result = await sendOtp(email.value)
  if (result.success) {
    step.value = 'otp'
    // Bắt đầu cooldown 60s cho nút "Gửi lại"
    startResendCooldown()
  } else {
    error.value = result.message || 'Có lỗi xảy ra'
  }
}

/**
 * Xác thực OTP
 */
async function handleVerifyOtp() {
  if (otpCode.value.length !== 6) return
  error.value = ''

  const result = await verifyOtp(email.value, otpCode.value)
  if (result.success) {
    emit('loggedIn')
    emit('close')
  } else {
    error.value = result.message || 'OTP không hợp lệ'
  }
}

/**
 * Cooldown 60s để tránh spam gửi OTP
 */
function startResendCooldown() {
  resendCooldown.value = 60
  if (cooldownInterval) clearInterval(cooldownInterval)
  cooldownInterval = setInterval(() => {
    resendCooldown.value--
    if (resendCooldown.value <= 0) {
      clearInterval(cooldownInterval!)
    }
  }, 1000)
}

// Cleanup interval khi component unmount
onUnmounted(() => {
  if (cooldownInterval) clearInterval(cooldownInterval)
})
</script>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.auth-desc {
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.auth-desc strong {
  color: var(--color-accent-primary);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.otp-input {
  text-align: center;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 8px;
  padding: var(--space-md);
}

.error-text {
  color: var(--color-danger);
  font-size: 13px;
  padding: var(--space-sm) var(--space-md);
  background: rgba(248, 113, 113, 0.1);
  border-radius: var(--radius-sm);
  border: 1px solid rgba(248, 113, 113, 0.2);
}

.auth-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
