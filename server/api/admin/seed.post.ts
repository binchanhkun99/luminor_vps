/**
 * API: POST /api/admin/seed
 * Seed admin role cho user cụ thể
 * Chỉ chạy 1 lần để set admin cho hotrodhv58@gmail.com
 */
import { User } from '../../models/user.model'

const ADMIN_EMAILS = ['hotrodhv58@gmail.com']

export default defineEventHandler(async () => {
  const results = []

  for (const email of ADMIN_EMAILS) {
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    )

    if (user) {
      results.push({ email, status: 'updated to admin' })
    } else {
      results.push({ email, status: 'user not found - will be set on first login' })
    }
  }

  return { success: true, results }
})
