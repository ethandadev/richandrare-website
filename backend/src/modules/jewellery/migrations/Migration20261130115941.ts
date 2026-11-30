import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261130115941 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "piece" drop constraint if exists "piece_product_id_unique";`);
    this.addSql(`create table if not exists "piece" ("id" text not null, "product_id" text not null, "item_number" text null, "family" text check ("family" in ('rich', 'rare')) not null default 'rich', "metal" text null, "stones" text null, "dimensions" text null, "care" text null, "gold_weight_g" real null, "lead_time_min_weeks" integer not null default 3, "lead_time_max_weeks" integer not null default 4, "price_on_request" boolean not null default false, "contains_antique" boolean not null default false, "appointment_only" boolean not null default false, "photos_are_placeholders" boolean not null default true, "model_3d_url" text null, "model_3d_signed_off_by" text null, "model_3d_signed_off_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "piece_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_piece_deleted_at" ON "piece" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_piece_product_id_unique" ON "piece" ("product_id") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "piece" cascade;`);
  }

}
