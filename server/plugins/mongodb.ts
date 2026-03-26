/**
 * Nitro Plugin - Kết nối MongoDB khi server khởi động
 */
import { connectDB } from '../utils/mongodb'

export default defineNitroPlugin(async () => {
  await connectDB()
})
