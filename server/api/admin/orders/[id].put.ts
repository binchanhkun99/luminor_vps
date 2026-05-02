/**
 * API: PUT /api/admin/orders/:id
 * Admin: Xác nhận thanh toán + gửi thông tin VPS cho user
 * Xác thực bằng JWT token + role admin
 *
 * Body: { ip, username, password, note? }
 */
import { Order } from '../../../models/order.model'

export default defineEventHandler(async (event) => {
  // Xác thực admin bằng JWT token
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  }

  const payload = verifyToken(token)
  if (!payload || payload.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Không có quyền truy cập' })
  }

  // Lấy order ID từ URL params
  const orderId = getRouterParam(event, 'id')
  if (!orderId) {
    throw createError({ statusCode: 400, message: 'Thiếu order ID' })
  }

  const body = await readBody(event)
  const { ip, username, password, note } = body

  if (!ip || !username || !password) {
    throw createError({
      statusCode: 400,
      message: 'Thiếu thông tin VPS (ip, username, password)',
    })
  }

  // Tính toán expiredAt dựa trên order.months (mặc định 1 tháng nếu ko có)
  const orderDoc = await Order.findById(orderId)
  if (!orderDoc) {
    throw createError({ statusCode: 404, message: 'Không tìm thấy order' })
  }

  const months = orderDoc.months || 1
  const expiredAt = new Date()
  expiredAt.setMonth(expiredAt.getMonth() + months)

  // Cập nhật order
  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      status: 'confirmed',
      vpsInfo: { ip, username, password, note: note || '' },
      confirmedAt: new Date(),
      expiredAt: expiredAt,
    },
    { new: true }
  )

  if (!order) {
    throw createError({ statusCode: 404, message: 'Không tìm thấy order' })
  }

  return {
    success: true,
    message: 'Đã xác nhận thanh toán và gửi thông tin VPS',
    order: {
      id: order._id,
      packageName: order.packageName,
      status: order.status,
      vpsInfo: order.vpsInfo,
      confirmedAt: order.confirmedAt,
      expiredAt: order.expiredAt,
      isRenewing: order.isRenewing,
    },
  }
})
