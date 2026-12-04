import { Migration } from "@medusajs/framework/mikro-orm/migrations";

// Security checklist items 81 and 82: certificate and stone details fields.
export class Migration20261204141500 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "piece" add column if not exists "stone_details" text null, add column if not exists "certificate" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "piece" drop column if exists "stone_details", drop column if exists "certificate";`);
  }

}
