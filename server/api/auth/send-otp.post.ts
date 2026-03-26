/**
 * API: POST /api/auth/send-otp
 * Gửi mã OTP 6 số đến email người dùng
 */
import { Otp } from '../../models/otp.model'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email } = body

  // Validate email
  if (!email || !isValidEmail(email)) {
    throw createError({
      statusCode: 400,
      message: 'Email không hợp lệ',
    })
  }

  const config = useRuntimeConfig()

  // Tạo mã OTP 6 số ngẫu nhiên
  const otpCode = generateOTP()

  // Tính thời gian hết hạn
  const expiresAt = new Date(
    Date.now() + config.otpExpiryMinutes * 60 * 1000
  )

  // Xóa OTP cũ (nếu có) và lưu OTP mới
  await Otp.deleteMany({ email: email.toLowerCase() })
  await Otp.create({
    email: email.toLowerCase(),
    code: otpCode,
    expiresAt,
  })

  // Gửi email OTP
  try {
    await sendOtpEmail(email, otpCode)
  } catch (error) {
    console.error('Failed to send OTP:', error)
    throw createError({
      statusCode: 500,
      message: 'Không thể gửi email OTP. Vui lòng thử lại.',
    })
  }

  return {
    success: true,
    message: 'Mã OTP đã được gửi đến email của bạn',
  }
})

/**
 * Tạo mã OTP 6 số ngẫu nhiên
 */
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Validate định dạng email cơ bản
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}
