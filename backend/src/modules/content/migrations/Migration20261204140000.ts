import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261204140000 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "page" add column if not exists "needs_review" boolean not null default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "page" drop column if exists "needs_review";`);
  }

}
