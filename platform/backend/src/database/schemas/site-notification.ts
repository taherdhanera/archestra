import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

const siteNotificationsTable = pgTable(
  "site_notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: text("organization_id").notNull(),
    messageMarkdown: text("message_markdown").notNull(),
    expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
    createdByUserId: text("created_by_user_id").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    organizationExpiresIdx: index(
      "site_notifications_organization_expires_idx",
    ).on(table.organizationId, table.expiresAt),
  }),
);

export default siteNotificationsTable;
