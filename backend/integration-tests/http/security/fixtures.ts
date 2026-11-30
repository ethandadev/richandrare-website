import jwt from "jsonwebtoken"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"
import { STAFF_MODULE } from "../../../src/modules/staff"
import { JEWELLERY_MODULE } from "../../../src/modules/jewellery"

// The test server runs without JWT_SECRET, so it signs with the development fallback.
export const TEST_JWT_SECRET = process.env.JWT_SECRET || "dev-only-jwt-secret"

export type Role = "owner" | "manager" | "sales" | "editor" | "none"

export function tokenFor(actorId: string, actorType: "user" | "customer") {
  return jwt.sign(
    { actor_id: actorId, actor_type: actorType, auth_identity_id: "", app_metadata: {} },
    TEST_JWT_SECRET,
    { expiresIn: "1h" }
  )
}

export async function createStaff(container: any, role: Role) {
  const users = container.resolve(Modules.USER)
  const user = await users.createUsers({ email: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local` })
  if (role !== "none") {
    const staff: any = container.resolve(STAFF_MODULE)
    await staff.createStaffRoles({ user_id: user.id, role })
  }
  return { user, headers: { authorization: `Bearer ${tokenFor(user.id, "user")}` } }
}

export async function createCustomer(container: any, email: string) {
  const customers = container.resolve(Modules.CUSTOMER)
  const customer = await customers.createCustomers({ email, has_account: true })
  return { customer, token: tokenFor(customer.id, "customer") }
}

/** A minimal shop: one HKD region, one free delivery option, three products. */
export async function createShop(container: any, opts: { paymentProvider?: string } = {}) {
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const jewellery: any = container.resolve(JEWELLERY_MODULE)

  const { result: [channel] } = await createSalesChannelsWorkflow(container).run({
    input: { salesChannelsData: [{ name: "Website" }] },
  })
  const { result: [region] } = await createRegionsWorkflow(container).run({
    input: {
      regions: [{ name: "Worldwide", currency_code: "hkd", countries: ["hk", "gb"], payment_providers: [opts.paymentProvider ?? "pp_system_default"] }],
    },
  })
  const { result: [location] } = await createStockLocationsWorkflow(container).run({
    input: { locations: [{ name: "Boutique", address: { address_1: "1 Test St", city: "Central", country_code: "HK" } }] },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({ input: { id: location.id, add: [channel.id] } })
  const { result: [profile] } = await createShippingProfilesWorkflow(container).run({
    input: { data: [{ name: "Jewellery", type: "default" }] },
  })
  const set = await fulfillment.createFulfillmentSets({
    name: "Courier",
    type: "shipping",
    service_zones: [{ name: "All", geo_zones: [{ type: "country", country_code: "hk" }, { type: "country", country_code: "gb" }] }],
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: set.id },
  })
  const { result: [shippingOption] } = await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Free insured delivery",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: set.service_zones[0].id,
        shipping_profile_id: profile.id,
        type: { label: "Insured", description: "Insured", code: "insured" },
        prices: [{ currency_code: "hkd", amount: 0 }, { region_id: region.id, amount: 0 }],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" },
          { attribute: "is_return", value: "false", operator: "eq" },
        ],
      },
    ],
  })
  const { result: [key] } = await createApiKeysWorkflow(container).run({
    input: { api_keys: [{ title: "Storefront", type: "publishable", created_by: "" }] },
  })
  await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: key.id, add: [channel.id] } })

  const makeProduct = async (handle: string, piece: Record<string, unknown>) => {
    const { result: [product] } = await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: handle,
            handle,
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: profile.id,
            sales_channels: [{ id: channel.id }],
            options: [{ title: "Piece", values: ["Standard"] }],
            variants: [
              {
                title: "Standard",
                sku: handle.toUpperCase(),
                options: { Piece: "Standard" },
                manage_inventory: true,
                allow_backorder: true,
                prices: [{ currency_code: "hkd", amount: 50000 }],
              },
            ],
          },
        ],
      },
    })
    const p = await jewellery.createPieces({ product_id: product.id, family: "rich", ...piece })
    await link.create({ [Modules.PRODUCT]: { product_id: product.id }, [JEWELLERY_MODULE]: { piece_id: p.id } })
    return product
  }

  const ring = await makeProduct("ring", {})
  const onRequest = await makeProduct("on-request", { price_on_request: true })
  const byAppointment = await makeProduct("by-appointment", { appointment_only: true })

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: items } = await query.graph({ entity: "inventory_item", fields: ["id"] })
  await createInventoryLevelsWorkflow(container).run({
    input: { inventory_levels: items.map((it: any) => ({ location_id: location.id, inventory_item_id: it.id, stocked_quantity: 1 })) },
  })

  return { channel, region, shippingOption, key: key.token as string, ring, onRequest, byAppointment }
}

export const ADDRESS = {
  first_name: "Test",
  last_name: "Buyer",
  address_1: "1 Queen's Road",
  city: "Central",
  country_code: "hk",
  phone: "+85200000000",
}
