import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261201013037 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "boutique" add column if not exists "map_image_url" text null, add column if not exists "latitude" real null, add column if not exists "longitude" real null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "boutique" drop column if exists "map_image_url", drop column if exists "latitude", drop column if exists "longitude";`);
  }

}
