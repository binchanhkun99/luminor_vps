/**
 * API: POST /api/auth/verify-otp
 * Xác thực OTP và đăng nhập/đăng ký
 * - Nếu user chưa tồn tại → tạo mới
 * - Trả về JWT token qua HTTP-only cookie
 */
import { Otp } from '../../models/otp.model'
import { User } from '../../models/user.model'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, otp } = body

  if (!email || !otp) {
    throw createError({
      statusCode: 400,
      message: 'Email và mã OTP là bắt buộc',
    })
  }

  const normalizedEmail = email.toLowerCase()

  // Tìm OTP hợp lệ trong database
  const otpRecord = await Otp.findOne({
    email: normalizedEmail,
    code: otp,
    expiresAt: { $gt: new Date() }, // Chưa hết hạn
  })

  if (!otpRecord) {
    throw createError({
      statusCode: 400,
      message: 'Mã OTP không hợp lệ hoặc đã hết hạn',
    })
  }

  // Xóa OTP đã sử dụng
  await Otp.deleteMany({ email: normalizedEmail })

  // Tìm hoặc tạo user mới
  let user = await User.findOne({ email: normalizedEmail })
  if (!user) {
    user = await User.create({ email: normalizedEmail })
  }

  // Tạo JWT token
  const token = signToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role || 'user',
  })

  // Set HTTP-only cookie (bảo mật, không truy cập được từ JS)
  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure: false, // Set true trong production (HTTPS)
    maxAge: 60 * 60 * 24 * 7, // 7 ngày
    path: '/',
    sameSite: 'lax',
  })

  return {
    success: true,
    user: {
      id: user._id,
      email: user.email,
    },
  }
})
