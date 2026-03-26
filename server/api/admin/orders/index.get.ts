/**
 * API: GET /api/admin/orders
 * Admin: Lấy tất cả orders
 * Xác thực bằng header x-admin-key
 */
import { Order } from '../../../models/order.model'
import { User } from '../../../models/user.model'

export default defineEventHandler(async (event) => {
  // Xác thực admin bằng secret key
  const adminKey = getHeader(event, 'x-admin-key')
  const config = useRuntimeConfig()

  if (!adminKey || adminKey !== config.adminKey) {
    throw createError({ statusCode: 403, message: 'Không có quyền truy cập' })
  }

  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .lean()

  // Lấy email user cho mỗi order
  const userIds = [...new Set(orders.map((o: any) => o.userId.toString()))]
  const users = await User.find({ _id: { $in: userIds } }).lean()
  const userMap = new Map(users.map((u: any) => [u._id.toString(), u.email]))

  return {
    orders: orders.map((order: any) => ({
      id: order._id,
      userEmail: userMap.get(order.userId.toString()) || 'N/A',
      packageName: order.packageName,
      packageId: order.packageId,
      amount: order.amount,
      os: order.os,
      extraRam: order.extraRam,
      extraStorage: order.extraStorage,
      extraCpu: order.extraCpu,
      totalAmount: order.totalAmount,
      transferContent: order.transferContent,
      status: order.status,
      vpsInfo: order.vpsInfo,
      confirmedAt: order.confirmedAt,
      createdAt: order.createdAt,
    })),
  }
})
