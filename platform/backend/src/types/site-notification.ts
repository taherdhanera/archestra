import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { schema } from "@/database";

export const SiteNotificationMarkdownSchema = z
  .string()
  .trim()
  .min(1, "Message is required")
  .max(2000, "Message must be 2000 characters or fewer");

export const SelectSiteNotificationSchema = createSelectSchema(
  schema.siteNotificationsTable,
  {
    messageMarkdown: SiteNotificationMarkdownSchema,
  },
);

export const InsertSiteNotificationSchema = createInsertSchema(
  schema.siteNotificationsTable,
  {
    messageMarkdown: SiteNotificationMarkdownSchema,
    expiresAt: z.coerce.date(),
  },
);

export const UpdateSiteNotificationSchema = createUpdateSchema(
  schema.siteNotificationsTable,
  {
    messageMarkdown: SiteNotificationMarkdownSchema.optional(),
    expiresAt: z.coerce.date().optional(),
  },
);

export const CreateSiteNotificationRequestSchema =
  InsertSiteNotificationSchema.pick({
    messageMarkdown: true,
    expiresAt: true,
  });

export const UpdateSiteNotificationRequestSchema =
  UpdateSiteNotificationSchema.pick({
    messageMarkdown: true,
    expiresAt: true,
  })
    .partial()
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field is required",
    });

export type SiteNotification = z.infer<typeof SelectSiteNotificationSchema>;
export type InsertSiteNotification = z.infer<
  typeof InsertSiteNotificationSchema
>;
export type UpdateSiteNotification = z.infer<
  typeof UpdateSiteNotificationSchema
>;
