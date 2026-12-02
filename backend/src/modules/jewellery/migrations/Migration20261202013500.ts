import { Migration } from "@medusajs/framework/mikro-orm/migrations";

// Ethan, 2026-12-02: the photos already on the site are the final set.
export class Migration20261202013500 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "piece" alter column "photos_are_placeholders" set default false;`);
    this.addSql(`update "piece" set "photos_are_placeholders" = false where "photos_are_placeholders" = true;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "piece" alter column "photos_are_placeholders" set default true;`);
  }

}
