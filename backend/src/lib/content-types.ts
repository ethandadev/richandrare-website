import { z } from "@medusajs/framework/zod"

// A full http(s) address, or a path on our own site. "//host" and "/\\host" are
// read by browsers as links to another site, so they are not accepted as paths.
const url = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v) || /^\/(?![\/\\])[^\s]*$/.test(v), "Must be a web address or a path starting with /")
const nurl = url.nullable().optional()
const text = (max = 500) => z.string().max(max)

/** Each editable kind of website content, with the fields staff may set. */
export const CONTENT_TYPES = {
  "hero-slides": {
    list: "listAndCountHeroSlides",
    retrieve: "retrieveHeroSlide",
    create: "createHeroSlides",
    update: "updateHeroSlides",
    remove: "deleteHeroSlides",
    entity: "hero_slide",
    schema: z.object({
      image_url: url,
      mobile_image_url: nurl,
      video_url: nurl,
      mobile_video_url: nurl,
      alt: text(300).optional(),
      title: text(200).optional(),
      text: text(600).nullable().optional(),
      button_label: text(60).nullable().optional(),
      link: nurl,
      tone: z.enum(["light", "dark"]).optional(),
      is_placeholder: z.boolean().optional(),
      is_active: z.boolean().optional(),
      rank: z.number().int().min(0).max(1000).optional(),
      starts_at: z.coerce.date().nullable().optional(),
      ends_at: z.coerce.date().nullable().optional(),
    }),
  },
  boutiques: {
    list: "listAndCountBoutiques",
    retrieve: "retrieveBoutique",
    create: "createBoutiques",
    update: "updateBoutiques",
    remove: "deleteBoutiques",
    entity: "boutique",
    schema: z.object({
      handle: z.string().regex(/^[a-z0-9-]{1,60}$/),
      name: text(120),
      address: text(500),
      hours: text(300),
      phone: text(40).nullable().optional(),
      contact_name: text(120).nullable().optional(),
      contact_phone: text(40).nullable().optional(),
      email: z.string().email().max(200).nullable().optional(),
      map_url: nurl,
      image_url: nurl,
      map_image_url: nurl,
      latitude: z.number().min(-90).max(90).nullable().optional(),
      longitude: z.number().min(-180).max(180).nullable().optional(),
      accepts_pickup: z.boolean().optional(),
      is_active: z.boolean().optional(),
      rank: z.number().int().min(0).max(1000).optional(),
    }),
  },
  pages: {
    list: "listAndCountPages",
    retrieve: "retrievePage",
    create: "createPages",
    update: "updatePages",
    remove: "deletePages",
    entity: "page",
    schema: z.object({
      handle: z.string().regex(/^[a-z0-9-]{1,80}$/),
      title: text(200),
      body: text(100_000).optional(),
      seo_description: text(300).nullable().optional(),
      is_published: z.boolean().optional(),
      needs_review: z.boolean().optional(),
      footer_group: z.enum(["service", "house", "legal", "none"]).optional(),
      rank: z.number().int().min(0).max(1000).optional(),
    }),
  },
  "collection-stories": {
    list: "listAndCountCollectionStories",
    retrieve: "retrieveCollectionStory",
    create: "createCollectionStories",
    update: "updateCollectionStories",
    remove: "deleteCollectionStories",
    entity: "collection_story",
    schema: z.object({
      collection_handle: z.string().regex(/^[a-z0-9-]{1,60}$/),
      family: z.enum(["rich", "rare"]).optional(),
      banner_url: nurl,
      thumbnail_url: nurl,
      story: text(4000).optional(),
      is_placeholder: z.boolean().optional(),
      rank: z.number().int().min(0).max(1000).optional(),
    }),
  },
  settings: {
    list: "listAndCountSiteSettings",
    retrieve: "retrieveSiteSetting",
    create: "createSiteSettings",
    update: "updateSiteSettings",
    remove: "deleteSiteSettings",
    entity: "site_setting",
    schema: z.object({
      key: z.string().regex(/^[a-z0-9_]{1,60}$/),
      label: text(120),
      value: text(4000),
      is_public: z.boolean().optional(),
    }),
  },
  press: {
    list: "listAndCountPressItems",
    retrieve: "retrievePressItem",
    create: "createPressItems",
    update: "updatePressItems",
    remove: "deletePressItems",
    entity: "press_item",
    schema: z.object({
      publication: text(120),
      title: text(300).optional(),
      published_on: z.coerce.date().nullable().optional(),
      url: nurl,
      image_url: nurl,
      is_active: z.boolean().optional(),
      rank: z.number().int().min(0).max(1000).optional(),
    }),
  },
} as const

export type ContentTypeKey = keyof typeof CONTENT_TYPES

export function contentType(key: string) {
  return (CONTENT_TYPES as Record<string, (typeof CONTENT_TYPES)[ContentTypeKey]>)[key]
}
