import jwt from "jsonwebtoken"
import { secretOrFail } from "./config-checks"

/**
 * The link in a sign-up email. It carries the details typed on the form and is signed,
 * so the account can only be finished by someone who can read that inbox.
 */
export type SignupClaims = { email: string; first_name: string; last_name: string; locale: string }

const PURPOSE = "rr-signup"
export const SIGNUP_TTL_SECONDS = 24 * 60 * 60

export function makeSignupToken(c: SignupClaims, secret = secretOrFail("JWT_SECRET")): string {
  return jwt.sign({ ...c, purpose: PURPOSE }, secret, { expiresIn: SIGNUP_TTL_SECONDS, algorithm: "HS256" })
}

export function readSignupToken(token: string, secret = secretOrFail("JWT_SECRET")): SignupClaims | null {
  try {
    const p = jwt.verify(token, secret, { algorithms: ["HS256"] }) as any
    if (p?.purpose !== PURPOSE || typeof p.email !== "string") return null
    return { email: p.email, first_name: String(p.first_name ?? ""), last_name: String(p.last_name ?? ""), locale: String(p.locale ?? "en") }
  } catch {
    return null
  }
}
