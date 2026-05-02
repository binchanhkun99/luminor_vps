/**
 * API: POST /api/orders/:id/request-renew
 * User: Yêu cầu gia hạn VPS (sau khi đã thanh toán)
 */
import { Order } from '../../../models/order.model'
import { sendTelegramMessage } from '../../../utils/telegram'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token không hợp lệ' })
  }

  const orderId = getRouterParam(event, 'id')
  if (!orderId) {
    throw createError({ statusCode: 400, message: 'Thiếu order ID' })
  }

  const order = await Order.findOne({ _id: orderId, userId: payload.id })
  if (!order) {
    throw createError({ statusCode: 404, message: 'Không tìm thấy đơn hàng hoặc không có quyền' })
  }

  if (order.isRenewing) {
    throw createError({ statusCode: 400, message: 'Đơn hàng này đang chờ duyệt gia hạn rồi' })
  }

  // Update order
  order.isRenewing = true
  await order.save()

  // Gửi thông báo Telegram
  const formatPrice = (n: number) => n.toLocaleString('vi-VN')
  const message = `
🔔 <b>YÊU CẦU GIA HẠN VPS</b>
📦 Gói: ${order.packageName}
👤 User: ${payload.email || payload.id}
💰 Số tiền: ${formatPrice(order.totalAmount || order.amount)} VNĐ
🗓 Chu kỳ: ${order.months || 1} tháng
🖥 IP: ${order.vpsInfo?.ip || 'N/A'}
✅ Nội dung CK: Gia han VPS ${order._id.toString().slice(-6)}

👉 Vui lòng vào admin dashboard để kiểm tra và duyệt gia hạn.
  `.trim()

  sendTelegramMessage(message).catch((err) => console.error('[Telegram] Error:', err))

  return { success: true, message: 'Đã gửi yêu cầu gia hạn thành công' }
})
