export type FieldKind = "text" | "email" | "textarea" | "markdown" | "image" | "video" | "url" | "bool" | "number" | "select" | "datetime" | "date"

export type FieldDef = {
  key: string
  label: string
  kind: FieldKind
  required?: boolean
  translatable?: boolean
  options?: { value: string; label: string }[]
  hint?: string
  /** Fields with the same row name sit side by side; the first one's rowHint shows once under the row. */
  row?: string
  rowHint?: string
  /** May be left empty: an empty box is saved as null (numbers: instead of 0). */
  nullable?: boolean
  /** Number fields only: the input step (default 1). */
  step?: string
  /** Shown only when adding a row; existing rows keep their value. */
  createOnly?: boolean
  /** Never shown; the stored value is kept as it is. */
  hidden?: boolean
  /** Text the server accepts only in this shape: "slug" a-z 0-9 -, "key" a-z 0-9 _. */
  pattern?: "slug" | "key"
  /** Number fields only: the range the server accepts. */
  min?: number
  max?: number
}

export type TypeDef = {
  key: string
  entity: string
  titleKey: string
  subtitleKey?: string
  /** Rows show the Medusa collection title for this handle field instead of the raw handle. */
  collectionTitleFrom?: string
  /** No on/off switch: every row is shown on the site. */
  alwaysLive?: boolean
  fields: FieldDef[]
}

/** Labels are i18n keys under rr.fields.* so the admin reads in Chinese for staff. */
export const TYPES: TypeDef[] = [
  {
    key: "hero-slides",
    entity: "hero_slide",
    titleKey: "title",
    subtitleKey: "link",
    fields: [
      { key: "image_url", label: "image", kind: "image", required: true, hint: "hero_image" },
      { key: "mobile_image_url", label: "mobile_image", kind: "image", hint: "hero_mobile" },
      { key: "video_url", label: "video", kind: "video", hint: "hero_video" },
      { key: "mobile_video_url", label: "mobile_video", kind: "video", hint: "hero_mobile_video" },
      { key: "alt", label: "alt", kind: "text", translatable: true, hint: "alt" },
      { key: "title", label: "title", kind: "text", translatable: true },
      { key: "text", label: "text", kind: "textarea", translatable: true, nullable: true },
      { key: "button_label", label: "button_label", kind: "text", translatable: true, nullable: true },
      { key: "link", label: "link", kind: "url", hint: "link" },
      { key: "tone", label: "tone", kind: "select", options: [{ value: "light", label: "tone_light" }, { value: "dark", label: "tone_dark" }] },
      { key: "starts_at", label: "starts_at", kind: "datetime" },
      { key: "ends_at", label: "ends_at", kind: "datetime" },
      { key: "rank", label: "rank", kind: "number", min: 0, max: 1000 },
      { key: "is_active", label: "is_active", kind: "bool" },
      { key: "is_placeholder", label: "is_placeholder", kind: "bool", hint: "placeholder" },
    ],
  },
  {
    key: "collection-stories",
    entity: "collection_story",
    titleKey: "collection_handle",
    subtitleKey: "family",
    collectionTitleFrom: "collection_handle",
    alwaysLive: true,
    fields: [
      { key: "collection_handle", label: "collection_handle", kind: "text", required: true, pattern: "slug" },
      { key: "family", label: "family", kind: "select", options: [{ value: "rich", label: "family_rich" }, { value: "rare", label: "family_rare" }] },
      { key: "banner_url", label: "banner", kind: "image", hint: "banner" },
      { key: "thumbnail_url", label: "thumbnail", kind: "image" },
      { key: "story", label: "story", kind: "textarea", translatable: true },
      { key: "rank", label: "rank", kind: "number", min: 0, max: 1000 },
      { key: "is_placeholder", label: "is_placeholder", kind: "bool", hint: "placeholder" },
    ],
  },
  {
    key: "boutiques",
    entity: "boutique",
    titleKey: "name",
    subtitleKey: "address",
    fields: [
      { key: "handle", label: "handle", kind: "text", required: true, pattern: "slug" },
      { key: "name", label: "name", kind: "text", required: true, translatable: true },
      { key: "address", label: "address", kind: "textarea", required: true, translatable: true },
      { key: "hours", label: "hours", kind: "text", required: true, translatable: true },
      { key: "phone", label: "phone", kind: "text", nullable: true },
      { key: "contact_name", label: "contact_name", kind: "text", translatable: true, nullable: true },
      { key: "contact_phone", label: "contact_phone", kind: "text", nullable: true },
      { key: "email", label: "email", kind: "email", nullable: true },
      { key: "map_url", label: "map_url", kind: "url" },
      { key: "image_url", label: "image", kind: "image" },
      { key: "map_image_url", label: "map_image", kind: "image", hint: "map_image" },
      { key: "latitude", label: "latitude", kind: "number", nullable: true, step: "any", row: "coordinates", rowHint: "coordinates", min: -90, max: 90 },
      { key: "longitude", label: "longitude", kind: "number", nullable: true, step: "any", row: "coordinates", min: -180, max: 180 },
      { key: "accepts_pickup", label: "accepts_pickup", kind: "bool" },
      { key: "rank", label: "rank", kind: "number", min: 0, max: 1000 },
      { key: "is_active", label: "is_active", kind: "bool" },
    ],
  },
  {
    key: "pages",
    entity: "page",
    titleKey: "title",
    subtitleKey: "handle",
    fields: [
      { key: "handle", label: "handle", kind: "text", required: true, hint: "page_handle", pattern: "slug" },
      { key: "title", label: "title", kind: "text", required: true, translatable: true },
      { key: "body", label: "body", kind: "markdown", translatable: true, hint: "markdown" },
      { key: "seo_description", label: "seo_description", kind: "textarea", translatable: true, nullable: true },
      { key: "footer_group", label: "footer_group", kind: "select", options: [
        { value: "service", label: "footer_service" }, { value: "house", label: "footer_house" },
        { value: "legal", label: "footer_legal" }, { value: "none", label: "footer_none" },
      ] },
      { key: "rank", label: "rank", kind: "number", min: 0, max: 1000 },
      { key: "is_published", label: "is_published", kind: "bool" },
      { key: "needs_review", label: "needs_review", kind: "bool", hint: "needs_review" },
    ],
  },
  {
    key: "settings",
    entity: "site_setting",
    titleKey: "label",
    subtitleKey: "value",
    fields: [
      { key: "key", label: "key", kind: "text", required: true, createOnly: true, pattern: "key" },
      { key: "label", label: "name", kind: "text", required: true },
      { key: "value", label: "value", kind: "textarea", translatable: true },
      { key: "is_public", label: "is_public", kind: "bool", hidden: true },
    ],
  },
  {
    key: "press",
    entity: "press_item",
    titleKey: "publication",
    subtitleKey: "title",
    fields: [
      { key: "publication", label: "publication", kind: "text", required: true },
      { key: "title", label: "title", kind: "text", translatable: true },
      { key: "published_on", label: "published_on", kind: "date" },
      { key: "url", label: "link", kind: "url" },
      { key: "image_url", label: "image", kind: "image" },
      { key: "rank", label: "rank", kind: "number", min: 0, max: 1000 },
      { key: "is_active", label: "is_active", kind: "bool" },
    ],
  },
]
