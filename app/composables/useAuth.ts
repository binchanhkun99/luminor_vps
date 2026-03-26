/**
 * Composable: useAuth
 * Quản lý trạng thái đăng nhập của user
 */
interface AuthUser {
  id: string
  email: string
  role: string
}

// State dùng chung giữa các component (singleton pattern)
const user = ref<AuthUser | null>(null)
const isLoggedIn = computed(() => !!user.value)
const isAdmin = computed(() => user.value?.role === 'admin')
const isLoading = ref(false)
const isInitialized = ref(false)

export function useAuth() {
  /**
   * Lấy thông hiện tại từ server
   */
  async function fetchUser() {
    try {
      const data = await $fetch<{ user: AuthUser }>('/api/auth/me')
      user.value = data.user
    } catch {
      user.value = null
    } finally {
      isInitialized.value = true
    }
  }

  /**
   * Gửi OTP đến email
   */
  async function sendOtp(email: string) {
    isLoading.value = true
    try {
      await $fetch('/api/auth/send-otp', {
        method: 'POST',
        body: { email },
      })
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.message || 'Có lỗi xảy ra',
      }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Xác thực OTP và đăng nhập
   */
  async function verifyOtp(email: string, otp: string) {
    isLoading.value = true
    try {
      const data = await $fetch<{ user: AuthUser }>('/api/auth/verify-otp', {
        method: 'POST',
        body: { email, otp },
      })
      user.value = data.user
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        message: error.data?.message || 'OTP không hợp lệ',
      }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Đăng xuất
   */
  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
    }
  }

  return {
    user: readonly(user),
    isLoggedIn,
    isAdmin,
    isLoading: readonly(isLoading),
    isInitialized: readonly(isInitialized),
    fetchUser,
    sendOtp,
    verifyOtp,
    logout,
  }
}
