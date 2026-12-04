import { authenticate, defineMiddlewares, validateAndTransformBody, type MedusaRequest, type MedusaResponse } from "@medusajs/framework/http"
import { staffGuard } from "../lib/staff-guard"
import { rateLimit } from "../lib/rate-limit"
import { guardCartOwner } from "../lib/cart-owner"
import { requireCloudflareAccess } from "../lib/cf-access"
import { requireTurnstile } from "../lib/turnstile"
import { requireStrongPassword } from "../lib/password-policy"
import { refuseSignedOutTokens } from "../lib/signed-out"
import { StoreAppointmentSchema } from "./store/appointments/route"
import { StoreAccountRequestSchema } from "./store/account-requests/route"
import { StoreAccountCompleteSchema } from "./store/account-requests/complete/route"
import { StoreWishlistAddSchema } from "./store/customers/me/wishlist/route"
import { AdminPieceSchema } from "./admin/pieces/[product_id]/route"
import { AdminAppointmentUpdateSchema } from "./admin/appointments/[id]/route"
import { AdminStaffRoleSchema } from "./admin/staff/[user_id]/route"

const MINUTE = 60_000

const closed = (_req: MedusaRequest, res: MedusaResponse) => {
  res.status(404).json({ type: "not_found", message: "Not found" })
}

// Staff routes only answer requests that Cloudflare Access really signed in.
const cfAccess = requireCloudflareAccess()

// Cloudflare Turnstile: the storefront sends the visitor's token in x-turnstile-token.
const turnstile = requireTurnstile()

export default defineMiddlewares({
  routes: [
    // Every admin request: signed-in staff with a role that allows it. Changes are logged.
    {
      matcher: "/admin*",
      middlewares: [
        cfAccess,
        authenticate("user", ["session", "bearer", "api-key"], { allowUnregistered: true }),
        staffGuard,
      ],
    },
    { matcher: "/auth/user*", middlewares: [cfAccess] },
    { matcher: "/auth/session*", middlewares: [cfAccess] },

    // Medusa's role-management routes live outside /admin. Same staff check.
    {
      matcher: "/rbac*",
      middlewares: [cfAccess, authenticate("user", ["session", "bearer"]), staffGuard],
    },

    // Sign-in, sign-up and password reset: slow down guessing.
    { matcher: "/auth/customer/emailpass", method: ["POST"], middlewares: [rateLimit("customer-login-ip", 100, 10 * MINUTE), rateLimit("customer-login", 10, 10 * MINUTE, { perEmail: true }), turnstile] },
    // Accounts are made through /store/account-requests, which never says whether an email is taken.
    // Medusa's own sign-up answers "already exists", so it is closed to the public.
    { matcher: "/auth/customer/emailpass/register", method: ["POST"], middlewares: [closed] },
    {
      matcher: "/store/account-requests",
      method: ["POST"],
      middlewares: [rateLimit("account-request-ip", 10, 60 * MINUTE), rateLimit("account-request", 3, 60 * MINUTE, { perEmail: true }), turnstile, validateAndTransformBody(StoreAccountRequestSchema)],
    },
    {
      matcher: "/store/account-requests/complete",
      method: ["POST"],
      middlewares: [rateLimit("account-complete", 10, 60 * MINUTE), validateAndTransformBody(StoreAccountCompleteSchema)],
    },
    { matcher: "/auth/customer/emailpass/reset-password", method: ["POST"], middlewares: [rateLimit("customer-reset-ip", 30, 60 * MINUTE), rateLimit("customer-reset", 3, 60 * MINUTE, { perEmail: true }), turnstile] },
    { matcher: "/auth/user/emailpass", method: ["POST"], middlewares: [rateLimit("staff-login-ip", 30, 15 * MINUTE), rateLimit("staff-login", 10, 15 * MINUTE, { perEmail: true })] },
    { matcher: "/auth/user/emailpass/reset-password", method: ["POST"], middlewares: [rateLimit("staff-reset-ip", 20, 60 * MINUTE), rateLimit("staff-reset", 3, 60 * MINUTE, { perEmail: true })] },
    // Setting a new password: at least 10 characters and not in a known breach list.
    { matcher: "/auth/customer/emailpass/update", method: ["POST"], middlewares: [requireStrongPassword] },
    { matcher: "/auth/user/emailpass/update", method: ["POST"], middlewares: [requireStrongPassword] },
    { matcher: "/store/customers", method: ["POST"], middlewares: [rateLimit("customer-create", 5, 60 * MINUTE)] },

    // Each payment session asks Stripe for a new PaymentIntent, and each bag is a database row.
    // Generous for shoppers, but stops one address from flooding Stripe or the database.
    { matcher: "/store/carts", method: ["POST"], middlewares: [rateLimit("cart-create", 60, 10 * MINUTE)] },
    { matcher: "/store/payment-collections", method: ["POST"], middlewares: [rateLimit("payment-collection", 30, 10 * MINUTE)] },
    { matcher: "/store/payment-collections/:id/payment-sessions", method: ["POST"], middlewares: [rateLimit("payment-session", 30, 10 * MINUTE), turnstile] },

    // Public forms
    {
      matcher: "/store/appointments",
      method: ["POST"],
      middlewares: [rateLimit("appointments", 5, 60 * MINUTE), validateAndTransformBody(StoreAppointmentSchema)],
    },

    // A bag that belongs to one account cannot be moved to another
    {
      matcher: "/store/carts/:id/customer",
      method: ["POST"],
      middlewares: [authenticate("customer", ["session", "bearer"]), guardCartOwner],
    },

    // A sign-in token made before the customer signed out no longer works.
    { matcher: "/store/customers/me*", middlewares: [authenticate("customer", ["session", "bearer"]), refuseSignedOutTokens] },
    { matcher: "/store/orders", method: ["GET"], middlewares: [authenticate("customer", ["session", "bearer"]), refuseSignedOutTokens] },

    // Wish list belongs to the signed-in customer
    { matcher: "/store/customers/me/wishlist*", middlewares: [authenticate("customer", ["session", "bearer"])] },
    { matcher: "/store/customers/me/wishlist", method: ["POST"], middlewares: [validateAndTransformBody(StoreWishlistAddSchema)] },

    // Admin bodies
    { matcher: "/admin/pieces/:product_id", method: ["POST"], middlewares: [validateAndTransformBody(AdminPieceSchema)] },
    { matcher: "/admin/appointments/:id", method: ["POST"], middlewares: [validateAndTransformBody(AdminAppointmentUpdateSchema)] },
    { matcher: "/admin/staff/:user_id", method: ["POST"], middlewares: [validateAndTransformBody(AdminStaffRoleSchema)] },
  ],
})
