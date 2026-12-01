import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261201055330 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_audit_entry_created_at" ON "audit_entry" ("created_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_audit_entry_actor_email_created_at" ON "audit_entry" ("actor_email", "created_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_audit_entry_created_at";`);
    this.addSql(`drop index if exists "IDX_audit_entry_actor_email_created_at";`);
  }

}
