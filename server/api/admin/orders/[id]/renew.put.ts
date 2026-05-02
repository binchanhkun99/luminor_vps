/**
 * API: PUT /api/admin/orders/:id/renew
 * Admin: Duyệt gia hạn VPS
 * Xác thực bằng JWT token + role admin
 *
 * Body: { expiredAt } (ISO string date)
 */
import { Order } from '../../../../models/order.model'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  }

  const payload = verifyToken(token)
  if (!payload || payload.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Không có quyền truy cập' })
  }

  const orderId = getRouterParam(event, 'id')
  if (!orderId) {
    throw createError({ statusCode: 400, message: 'Thiếu order ID' })
  }

  const body = await readBody(event)
  const { expiredAt } = body

  if (!expiredAt) {
    throw createError({ statusCode: 400, message: 'Thiếu thông tin ngày hết hạn (expiredAt)' })
  }

  const parsedDate = new Date(expiredAt)
  if (isNaN(parsedDate.getTime())) {
    throw createError({ statusCode: 400, message: 'Ngày hết hạn không hợp lệ' })
  }

  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      expiredAt: parsedDate,
      isRenewing: false,
    },
    { new: true }
  )

  if (!order) {
    throw createError({ statusCode: 404, message: 'Không tìm thấy order' })
  }

  return {
    success: true,
    message: 'Đã duyệt gia hạn VPS thành công',
    order: {
      id: order._id,
      expiredAt: order.expiredAt,
      isRenewing: order.isRenewing,
    },
  }
})
