export type Piece = {
  id: string
  product_id: string
  item_number: string | null
  family: "rich" | "rare"
  metal: string | null
  stones: string | null
  stone_details: string | null
  certificate: string | null
  dimensions: string | null
  care: string | null
  gold_weight_g: number | null
  lead_time_min_weeks: number
  lead_time_max_weeks: number
  price_on_request: boolean
  contains_antique: boolean
  appointment_only: boolean
  photos_are_placeholders: boolean
  model_3d_url: string | null
}

export type Price = { calculated_amount: number; currency_code: string } | null

export type Variant = {
  id: string
  title: string
  sku: string | null
  manage_inventory: boolean
  allow_backorder: boolean
  inventory_quantity?: number
  calculated_price?: Price
  options?: { id: string; value: string; option?: { title: string } }[]
}

export type Product = {
  id: string
  handle: string
  title: string
  subtitle: string | null
  description: string | null
  thumbnail: string | null
  images: { id: string; url: string }[]
  created_at: string
  metadata: Record<string, unknown> | null
  collection: { id: string; handle: string; title: string } | null
  categories: { id: string; handle: string; name: string }[]
  options: { id: string; title: string; values: { id: string; value: string }[] }[]
  variants: Variant[]
  piece?: Piece | null
}

export type Category = { id: string; handle: string; name: string; rank: number }
export type Collection = { id: string; handle: string; title: string; metadata: Record<string, unknown> | null }

export type CollectionStory = {
  id: string
  collection_handle: string
  family: "rich" | "rare"
  banner_url: string | null
  thumbnail_url: string | null
  story: string
  is_placeholder: boolean
  rank: number
}

export type HeroSlide = {
  id: string
  image_url: string
  mobile_image_url: string | null
  video_url: string | null
  mobile_video_url: string | null
  alt: string
  title: string
  text: string | null
  button_label: string | null
  link: string | null
  tone: "light" | "dark"
  is_placeholder: boolean
}

export type Boutique = {
  id: string
  handle: string
  name: string
  address: string
  hours: string
  phone: string | null
  contact_name: string | null
  contact_phone: string | null
  email: string | null
  map_url: string | null
  image_url: string | null
  /** A map picture uploaded by staff; shown instead of the drawn map. */
  map_image_url?: string | null
  /** WGS84 coordinates for the drawn map and the directions links. */
  latitude?: number | null
  longitude?: number | null
  accepts_pickup: boolean
}

export type Page = { id: string; handle: string; title: string; body: string; seo_description: string | null; footer_group: string }
export type PressItem = { id: string; publication: string; title: string; url: string | null; image_url: string | null }
