import "server-only"
import { cookies } from "next/headers"
import { AUTH_COOKIE, CART_COOKIE } from "../medusa"

const secure = process.env.NODE_ENV === "production"

export async function getCartId() {
  return (await cookies()).get(CART_COOKIE)?.value
}
export async function setCartId(id: string) {
  ;(await cookies()).set(CART_COOKIE, id, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 })
}
export async function clearCartId() {
  ;(await cookies()).delete(CART_COOKIE)
}
export async function getAuthToken() {
  return (await cookies()).get(AUTH_COOKIE)?.value
}
export async function setAuthToken(token: string) {
  ;(await cookies()).set(AUTH_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 })
}
export async function clearAuthToken() {
  ;(await cookies()).delete(AUTH_COOKIE)
}
