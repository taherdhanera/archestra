import { and, desc, eq, gt } from "drizzle-orm";
import db, { schema } from "@/database";
import logger from "@/logging";
import type {
  InsertSiteNotification,
  SiteNotification,
  UpdateSiteNotification,
} from "@/types";

class SiteNotificationModel {
  static async create(data: InsertSiteNotification): Promise<SiteNotification> {
    logger.debug(
      { organizationId: data.organizationId, expiresAt: data.expiresAt },
      "SiteNotificationModel.create: creating notification",
    );

    const [notification] = await db
      .insert(schema.siteNotificationsTable)
      .values(data)
      .returning();

    logger.debug(
      { notificationId: notification.id },
      "SiteNotificationModel.create: completed",
    );
    return notification;
  }

  static async findActiveForOrganization(
    organizationId: string,
    now = new Date(),
  ): Promise<SiteNotification | null> {
    const [notification] = await db
      .select()
      .from(schema.siteNotificationsTable)
      .where(
        and(
          eq(schema.siteNotificationsTable.organizationId, organizationId),
          gt(schema.siteNotificationsTable.expiresAt, now),
        ),
      )
      .orderBy(desc(schema.siteNotificationsTable.createdAt))
      .limit(1);

    return notification ?? null;
  }

  static async findByOrganizationId(
    organizationId: string,
  ): Promise<SiteNotification[]> {
    return db
      .select()
      .from(schema.siteNotificationsTable)
      .where(eq(schema.siteNotificationsTable.organizationId, organizationId))
      .orderBy(desc(schema.siteNotificationsTable.createdAt));
  }

  static async findByIdForOrganization(
    id: string,
    organizationId: string,
  ): Promise<SiteNotification | null> {
    const [notification] = await db
      .select()
      .from(schema.siteNotificationsTable)
      .where(
        and(
          eq(schema.siteNotificationsTable.id, id),
          eq(schema.siteNotificationsTable.organizationId, organizationId),
        ),
      )
      .limit(1);

    return notification ?? null;
  }

  static async update(
    id: string,
    data: Partial<UpdateSiteNotification>,
  ): Promise<SiteNotification | undefined> {
    const [notification] = await db
      .update(schema.siteNotificationsTable)
      .set(data)
      .where(eq(schema.siteNotificationsTable.id, id))
      .returning();

    return notification;
  }

  static async delete(id: string): Promise<boolean> {
    const deleted = await db
      .delete(schema.siteNotificationsTable)
      .where(eq(schema.siteNotificationsTable.id, id))
      .returning({ id: schema.siteNotificationsTable.id });

    return deleted.length > 0;
  }
}

export default SiteNotificationModel;
