import { model } from "@medusajs/framework/utils"

/**
 * Jewellery facts that Medusa's product model does not hold.
 * One row per product, joined through the link in src/links/product-piece.ts.
 */
const Piece = model
  .define("piece", {
    id: model.id({ prefix: "pce" }).primaryKey(),
    product_id: model.text(),
    item_number: model.text().nullable(),
    // "rare" is high jewellery (Collector, Artisan, Black); "rich" is everyday.
    family: model.enum(["rich", "rare"]).default("rich"),
    metal: model.text().translatable().nullable(),
    stones: model.text().translatable().nullable(),
    // Stone origin, treatments and natural or lab-grown status, and the certificate or grading report that comes with the piece. Staff write them; nothing is filled in for them.
    stone_details: model.text().translatable().nullable(),
    certificate: model.text().translatable().nullable(),
    dimensions: model.text().translatable().nullable(),
    care: model.text().translatable().nullable(),
    gold_weight_g: model.float().nullable(),
    // Shown when stock is 0. Every piece stays orderable (Ethan, 30 Nov 2026).
    lead_time_min_weeks: model.number().default(3),
    lead_time_max_weeks: model.number().default(4),
    price_on_request: model.boolean().default(false),
    // Genuine antique coins: Alipay does not allow antiques.
    contains_antique: model.boolean().default(false),
    appointment_only: model.boolean().default(false),
    // Set by staff when a piece is shown with stand-in photos.
    photos_are_placeholders: model.boolean().default(false),
    model_3d_url: model.text().nullable(),
    model_3d_signed_off_by: model.text().nullable(),
    model_3d_signed_off_at: model.dateTime().nullable(),
  })
  .indexes([{ on: ["product_id"], unique: true, where: "deleted_at IS NULL" }])

export default Piece
