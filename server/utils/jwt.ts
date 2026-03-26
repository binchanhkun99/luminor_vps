/**
 * JWT Utility
 * Tạo và xác thực JSON Web Token cho authentication
 */
import jwt from 'jsonwebtoken'

interface JwtPayload {
  userId: string
  email: string
  role: string
}

/**
 * Tạo JWT token
 * @param payload - Thông tin user cần mã hóa
 * @returns JWT token string
 */
export function signToken(payload: JwtPayload): string {
  const config = useRuntimeConfig()
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' })
}

/**
 * Xác thực JWT token
 * @param token - JWT token cần verify
 * @returns Decoded payload hoặc null nếu invalid
 */
export function verifyToken(token: string): JwtPayload | null {
  const config = useRuntimeConfig()
  try {
    return jwt.verify(token, config.jwtSecret) as JwtPayload
  } catch {
    return null
  }
}
