import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261201055338 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_appointment_request_created_at" ON "appointment_request" ("created_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_appointment_request_status_created_at" ON "appointment_request" ("status", "created_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_appointment_request_created_at";`);
    this.addSql(`drop index if exists "IDX_appointment_request_status_created_at";`);
  }

}
