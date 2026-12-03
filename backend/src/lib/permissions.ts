/**
 * Staff roles (plan: "Staff roles"):
 *  owner   everything, including staff accounts, store settings and payouts
 *  manager products, prices, discounts, orders, refunds, customers, content
 *  sales   orders and stock only
 *  editor  texts, photos, banners, translations (no prices, no orders)
 *
 * Rules are matched by the longest path prefix. Anything not listed can be
 * read by every role and changed by the owner only, so a new Medusa route
 * added in an upgrade is closed for writes until someone opens it here.
 */
export type StaffRole = "owner" | "manager" | "sales" | "editor"

export const ROLES: StaffRole[] = ["owner", "manager", "sales", "editor"]

type Rule = { read: StaffRole[]; write: StaffRole[] }

const ALL: StaffRole[] = ["owner", "manager", "sales", "editor"]
const O: StaffRole[] = ["owner"]
const OM: StaffRole[] = ["owner", "manager"]
const OMS: StaffRole[] = ["owner", "manager", "sales"]
const OME: StaffRole[] = ["owner", "manager", "editor"]

const RULES: Record<string, Rule> = {
  // Staff accounts and money settings
  "/admin/invites": { read: O, write: O },
  "/admin/staff": { read: O, write: O },
  "/admin/api-keys": { read: OM, write: O },
  "/admin/audit": { read: OM, write: [] },
  "/admin/stores": { read: ALL, write: O },
  "/admin/regions": { read: ALL, write: O },
  "/admin/tax-regions": { read: ALL, write: O },
  "/admin/tax-rates": { read: ALL, write: O },
  "/admin/payments": { read: OMS, write: OM }, // capture and refund
  "/admin/payment-collections": { read: OMS, write: OM },
  "/admin/workflows-executions": { read: OM, write: O },
  "/admin/audit-logs": { read: OM, write: [] },
  "/admin/index": { read: O, write: O },
  // Global search returns order emails and customer names.
  "/admin/search": { read: OMS, write: [] },

  // Catalogue
  "/admin/products": { read: ALL, write: OME },
  "/admin/product-variants": { read: ALL, write: OME },
  "/admin/product-categories": { read: ALL, write: OME },
  "/admin/product-tags": { read: ALL, write: OME },
  "/admin/product-types": { read: ALL, write: OME },
  "/admin/product-options": { read: ALL, write: OME },
  "/admin/collections": { read: ALL, write: OME },
  "/admin/uploads": { read: ALL, write: OME },
  "/admin/translations": { read: ALL, write: OME },
  "/admin/pieces": { read: ALL, write: OME },
  // A product spreadsheet carries variant prices, so importing is a price change.
  "/admin/products/import": { read: OM, write: OM },
  "/admin/products/imports": { read: OM, write: OM },
  "/admin/inventory-items": { read: ALL, write: OMS },
  "/admin/reservations": { read: ALL, write: OMS },

  // Prices and discounts
  "/admin/price-lists": { read: OM, write: OM },
  "/admin/promotions": { read: OM, write: OM },
  "/admin/campaigns": { read: OM, write: OM },
  "/admin/price-preferences": { read: ALL, write: O },

  // Orders and customers
  "/admin/orders": { read: OMS, write: OMS },
  "/admin/fulfillments": { read: OMS, write: OMS },
  "/admin/order-changes": { read: OMS, write: OM },
  "/admin/order-edits": { read: OMS, write: OM },
  "/admin/returns": { read: OMS, write: OM },
  "/admin/claims": { read: OMS, write: OM },
  "/admin/exchanges": { read: OMS, write: OM },
  "/admin/draft-orders": { read: OMS, write: OM },
  "/admin/customers": { read: OMS, write: OM },
  "/admin/customer-groups": { read: OMS, write: OM },
  "/admin/appointments": { read: OMS, write: OMS },

  // Website content
  "/admin/content": { read: ALL, write: OME },

  // What the signed-in staff member may open, so the dashboard can leave out the rest
  "/admin/me": { read: ALL, write: [] },

  // Harmless per-user UI state in the dashboard
  "/admin/views": { read: ALL, write: ALL },

  // Medusa's notification log lists every email sent, with the customer's address
  // in `to`. Owner, manager and sales read it. Other roles may only make the two
  // list requests the dashboard bell sends, the feed list and the unread-dot poll
  // (see isBellList). Medusa has no admin route that changes a notification, so
  // writes stay with the owner.
  "/admin/notifications": { read: OMS, write: O },
}

/** Order routes that move money or cancel, which sales staff may not call. */
const MANAGER_ONLY_PATTERNS = [
  /^\/admin\/orders\/[^/]+\/cancel/,
  /^\/admin\/orders\/[^/]+\/refund/,
  /^\/admin\/orders\/[^/]+\/credit-lines/,
  /^\/admin\/orders\/[^/]+\/transfer/,
  /^\/admin\/orders\/[^/]+\/changes/,
]

const EDITOR_FORBIDDEN_KEYS = ["prices", "amount", "price_on_request"]

/**
 * The dashboard bell makes two list requests, and every role needs both.
 * The drawer asks for channel=feed. Our own emails are on the "email" channel,
 * so that list is safe. It must have one plain channel=feed: no channel, an
 * array, an operator such as channel[$ne]=x or a repeated channel is refused.
 * The unread dot, every minute, asks for the newest notification's time with
 * exactly limit=1, offset=0 and fields=created_at, and no channel. That leaks
 * only when the last notification was made, so it is allowed with no other key.
 * Both are GETs of the list, never of one notification.
 */
function isBellList(method: string, path: string, query: Record<string, unknown> | undefined): boolean {
  if (method !== "GET" || path !== "/admin/notifications" || !query) return false
  const keys = Object.keys(query)
  if (query.channel === "feed") {
    // channel[] or channel.x are not the plain key, but another query parser could read them as a channel filter.
    return keys.every((k) => k === "channel" || !k.toLowerCase().startsWith("channel"))
  }
  return keys.length === 3 && query.limit === "1" && query.offset === "0" && query.fields === "created_at"
}

const DEFAULT_RULE: Rule = { read: ALL, write: O }

function ruleFor(path: string): Rule {
  let best: string | undefined
  for (const prefix of Object.keys(RULES)) {
    if (path === prefix || path.startsWith(prefix + "/")) {
      if (!best || prefix.length > best.length) best = prefix
    }
  }
  return best ? RULES[best] : DEFAULT_RULE
}

function containsKey(value: unknown, key: string, depth = 0): boolean {
  if (!value || typeof value !== "object" || depth > 8) return false
  if (Array.isArray(value)) return value.some((v) => containsKey(v, key, depth + 1))
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (k === key) return true
    if (containsKey(v, key, depth + 1)) return true
  }
  return false
}

/**
 * Express matches routes without regard to letter case, so /admin/Orders
 * reaches the orders route. Compare in lower case, with repeated and trailing
 * slashes removed, so the rules cannot be stepped around.
 */
export function normalizePath(raw: string): string {
  return raw.split("?")[0].split("#")[0].toLowerCase().replace(/\/{2,}/g, "/").replace(/\/+$/, "")
}

export type Decision = { allowed: boolean; reason?: string }

export function decide(opts: {
  role: StaffRole | undefined
  method: string
  path: string
  actorId: string
  body?: unknown
  /** The parsed query string. Only the notification bell's list rule reads it. */
  query?: Record<string, unknown>
}): Decision {
  const { role, method, actorId } = opts
  const path = normalizePath(opts.path)
  const me = actorId.toLowerCase()
  const isRead = method === "GET" || method === "HEAD" || method === "OPTIONS"

  // Everyone signed in may read and edit their own profile.
  if (path === "/admin/users/me" && isRead) return { allowed: true }
  if (path === `/admin/users/${me}` && (isRead || method === "POST")) {
    return { allowed: true }
  }

  if (!role) return { allowed: false, reason: "This account has no staff role yet. Ask the owner to give you one." }

  if (path.startsWith("/admin/users")) {
    if (isRead) return { allowed: true }
    return role === "owner" ? { allowed: true } : { allowed: false, reason: "Only the owner can change staff accounts." }
  }

  const rule = ruleFor(path)
  const allowedRoles = isRead ? rule.read : rule.write
  if (!allowedRoles.includes(role) && !isBellList(method, path, opts.query)) {
    return { allowed: false, reason: `The ${role} role cannot ${isRead ? "view" : "change"} this.` }
  }

  if (!isRead && role === "sales" && MANAGER_ONLY_PATTERNS.some((r) => r.test(path))) {
    return { allowed: false, reason: "Cancelling, refunding or changing an order needs a manager." }
  }

  // Content editors work on words and photos, not prices. Taking a piece off
  // "price on request" puts it on sale online at whatever price it last had.
  if (!isRead && role === "editor" && EDITOR_FORBIDDEN_KEYS.some((k) => containsKey(opts.body, k))) {
    return { allowed: false, reason: "Content editors cannot change prices or whether a piece is sold online." }
  }

  return { allowed: true }
}

/** The house screens the dashboard shows, and whether this role may use each one. */
export function accessFor(role: StaffRole | undefined, actorId: string) {
  const can = (method: string, path: string) => decide({ role, method, path, actorId }).allowed
  return {
    role: role ?? null,
    staff_roles: can("GET", "/admin/staff"),
    change_log: can("GET", "/admin/audit"),
    appointments: can("GET", "/admin/appointments"),
    content_edit: can("POST", "/admin/content/pages"),
  }
}
