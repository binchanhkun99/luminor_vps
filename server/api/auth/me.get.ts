/**
 * API: GET /api/auth/me
 * Lấy thông tin user hiện tại từ JWT cookie
 */
import { User } from '../../models/user.model'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token')

  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'Chưa đăng nhập',
    })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({
      statusCode: 401,
      message: 'Token không hợp lệ',
    })
  }

  const user = await User.findById(payload.userId)
  if (!user) {
    throw createError({
      statusCode: 404,
      message: 'Không tìm thấy người dùng',
    })
  }

  return {
    user: {
      id: user._id,
      email: user.email,
      role: (user as any).role || 'user',
    },
  }
})
