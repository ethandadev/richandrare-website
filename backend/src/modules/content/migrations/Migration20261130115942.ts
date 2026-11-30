import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261130115942 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "site_setting" drop constraint if exists "site_setting_key_unique";`);
    this.addSql(`alter table if exists "page" drop constraint if exists "page_handle_unique";`);
    this.addSql(`alter table if exists "collection_story" drop constraint if exists "collection_story_collection_handle_unique";`);
    this.addSql(`alter table if exists "boutique" drop constraint if exists "boutique_handle_unique";`);
    this.addSql(`create table if not exists "appointment_request" ("id" text not null, "name" text not null, "email" text not null, "phone" text null, "preferred_contact" text check ("preferred_contact" in ('email', 'phone', 'whatsapp', 'wechat')) not null default 'email', "boutique_handle" text null, "kind" text check ("kind" in ('boutique', 'video', 'enquiry')) not null default 'boutique', "product_id" text null, "preferred_date" text null, "message" text null, "locale" text null, "status" text check ("status" in ('new', 'contacted', 'booked', 'closed')) not null default 'new', "staff_note" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "appointment_request_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_appointment_request_deleted_at" ON "appointment_request" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "boutique" ("id" text not null, "handle" text not null, "name" text not null, "address" text not null, "hours" text not null, "phone" text null, "contact_name" text null, "contact_phone" text null, "email" text null, "map_url" text null, "image_url" text null, "accepts_pickup" boolean not null default false, "is_active" boolean not null default true, "rank" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "boutique_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_boutique_handle_unique" ON "boutique" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_boutique_deleted_at" ON "boutique" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "collection_story" ("id" text not null, "collection_handle" text not null, "family" text check ("family" in ('rich', 'rare')) not null default 'rich', "banner_url" text null, "thumbnail_url" text null, "story" text not null default '', "is_placeholder" boolean not null default true, "rank" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "collection_story_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_collection_story_collection_handle_unique" ON "collection_story" ("collection_handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_collection_story_deleted_at" ON "collection_story" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "hero_slide" ("id" text not null, "image_url" text not null, "mobile_image_url" text null, "alt" text not null default '', "title" text not null default '', "text" text null, "button_label" text null, "link" text null, "tone" text check ("tone" in ('light', 'dark')) not null default 'light', "is_placeholder" boolean not null default false, "is_active" boolean not null default true, "rank" integer not null default 0, "starts_at" timestamptz null, "ends_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "hero_slide_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_hero_slide_deleted_at" ON "hero_slide" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "page" ("id" text not null, "handle" text not null, "title" text not null, "body" text not null default '', "seo_description" text null, "is_published" boolean not null default false, "footer_group" text check ("footer_group" in ('service', 'house', 'legal', 'none')) not null default 'none', "rank" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "page_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_page_handle_unique" ON "page" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_page_deleted_at" ON "page" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "press_item" ("id" text not null, "publication" text not null, "title" text not null default '', "published_on" timestamptz null, "url" text null, "image_url" text null, "is_active" boolean not null default true, "rank" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "press_item_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_press_item_deleted_at" ON "press_item" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "site_setting" ("id" text not null, "key" text not null, "label" text not null, "value" text not null default '', "is_public" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "site_setting_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_site_setting_key_unique" ON "site_setting" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_site_setting_deleted_at" ON "site_setting" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "appointment_request" cascade;`);

    this.addSql(`drop table if exists "boutique" cascade;`);

    this.addSql(`drop table if exists "collection_story" cascade;`);

    this.addSql(`drop table if exists "hero_slide" cascade;`);

    this.addSql(`drop table if exists "page" cascade;`);

    this.addSql(`drop table if exists "press_item" cascade;`);

    this.addSql(`drop table if exists "site_setting" cascade;`);
  }

}
