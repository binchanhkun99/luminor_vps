/**
 * API: POST /api/auth/logout
 * Đăng xuất - xóa cookie auth_token
 */
export default defineEventHandler(async (event) => {
  // Xóa cookie bằng cách set maxAge = 0
  setCookie(event, 'auth_token', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
  })

  return {
    success: true,
    message: 'Đăng xuất thành công',
  }
})
