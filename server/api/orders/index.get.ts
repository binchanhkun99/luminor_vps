/**
 * API: GET /api/orders
 * Lấy danh sách đơn hàng của user hiện tại (bao gồm cấu hình và VPS info)
 */
import { Order } from '../../models/order.model'

export default defineEventHandler(async (event) => {
  // Kiểm tra authentication
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token không hợp lệ' })
  }

  const orders = await Order.find({ userId: payload.userId })
    .sort({ createdAt: -1 })
    .lean()

  return {
    orders: orders.map((order: any) => ({
      id: order._id,
      packageId: order.packageId,
      packageName: order.packageName,
      amount: order.amount,
      os: order.os,
      extraRam: order.extraRam,
      extraStorage: order.extraStorage,
      extraCpu: order.extraCpu,
      totalAmount: order.totalAmount,
      transferContent: order.transferContent,
      status: order.status,
      vpsInfo: order.status === 'confirmed' ? order.vpsInfo : null,
      confirmedAt: order.confirmedAt,
      createdAt: order.createdAt,
      expiredAt: order.expiredAt,
      isRenewing: order.isRenewing,
    })),
  }
})
