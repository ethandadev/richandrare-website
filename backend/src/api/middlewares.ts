import { authenticate, defineMiddlewares, validateAndTransformBody } from "@medusajs/framework/http"
import { staffGuard } from "../lib/staff-guard"
import { rateLimit } from "../lib/rate-limit"
import { guardCartOwner } from "../lib/cart-owner"
import { requireCloudflareAccess } from "../lib/cf-access"
import { refuseSignedOutTokens } from "../lib/signed-out"
import { StoreAppointmentSchema } from "./store/appointments/route"
import { StoreWishlistAddSchema } from "./store/customers/me/wishlist/route"
import { AdminPieceSchema } from "./admin/pieces/[product_id]/route"
import { AdminAppointmentUpdateSchema } from "./admin/appointments/[id]/route"
import { AdminStaffRoleSchema } from "./admin/staff/[user_id]/route"

const MINUTE = 60_000

// Staff routes only answer requests that Cloudflare Access really signed in.
const cfAccess = requireCloudflareAccess()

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
    { matcher: "/auth/customer/emailpass", method: ["POST"], middlewares: [rateLimit("customer-login-ip", 100, 10 * MINUTE), rateLimit("customer-login", 10, 10 * MINUTE, { perEmail: true })] },
    { matcher: "/auth/customer/emailpass/register", method: ["POST"], middlewares: [rateLimit("customer-register", 5, 60 * MINUTE)] },
    { matcher: "/auth/customer/emailpass/reset-password", method: ["POST"], middlewares: [rateLimit("customer-reset-ip", 30, 60 * MINUTE), rateLimit("customer-reset", 3, 60 * MINUTE, { perEmail: true })] },
    { matcher: "/auth/user/emailpass", method: ["POST"], middlewares: [rateLimit("staff-login-ip", 30, 15 * MINUTE), rateLimit("staff-login", 10, 15 * MINUTE, { perEmail: true })] },
    { matcher: "/auth/user/emailpass/reset-password", method: ["POST"], middlewares: [rateLimit("staff-reset-ip", 20, 60 * MINUTE), rateLimit("staff-reset", 3, 60 * MINUTE, { perEmail: true })] },
    { matcher: "/store/customers", method: ["POST"], middlewares: [rateLimit("customer-create", 5, 60 * MINUTE)] },

    // Each payment session asks Stripe for a new PaymentIntent, and each bag is a database row.
    // Generous for shoppers, but stops one address from flooding Stripe or the database.
    { matcher: "/store/carts", method: ["POST"], middlewares: [rateLimit("cart-create", 60, 10 * MINUTE)] },
    { matcher: "/store/payment-collections", method: ["POST"], middlewares: [rateLimit("payment-collection", 30, 10 * MINUTE)] },
    { matcher: "/store/payment-collections/:id/payment-sessions", method: ["POST"], middlewares: [rateLimit("payment-session", 30, 10 * MINUTE)] },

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
