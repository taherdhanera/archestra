import { RouteId } from "@shared";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { SiteNotificationModel } from "@/models";
import {
  ApiError,
  CreateSiteNotificationRequestSchema,
  constructResponseSchema,
  DeleteObjectResponseSchema,
  SelectSiteNotificationSchema,
  UpdateSiteNotificationRequestSchema,
  UuidIdSchema,
} from "@/types";

const siteNotificationRoutes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.get(
    "/api/site-notifications/active",
    {
      schema: {
        operationId: RouteId.GetActiveSiteNotification,
        description: "Get the active site notification for the organization",
        tags: ["Site Notifications"],
        response: constructResponseSchema(
          SelectSiteNotificationSchema.nullable(),
        ),
      },
    },
    async ({ organizationId }, reply) => {
      const notification =
        await SiteNotificationModel.findActiveForOrganization(organizationId);

      return reply.send(notification);
    },
  );

  fastify.get(
    "/api/site-notifications",
    {
      schema: {
        operationId: RouteId.GetSiteNotifications,
        description: "Get site notifications for the organization",
        tags: ["Site Notifications"],
        response: constructResponseSchema(
          z.array(SelectSiteNotificationSchema),
        ),
      },
    },
    async ({ organizationId }, reply) => {
      const notifications =
        await SiteNotificationModel.findByOrganizationId(organizationId);

      return reply.send(notifications);
    },
  );

  fastify.post(
    "/api/site-notifications",
    {
      schema: {
        operationId: RouteId.CreateSiteNotification,
        description: "Create a site notification for the organization",
        tags: ["Site Notifications"],
        body: CreateSiteNotificationRequestSchema,
        response: constructResponseSchema(SelectSiteNotificationSchema),
      },
    },
    async ({ body, organizationId, user }, reply) => {
      const notification = await SiteNotificationModel.create({
        organizationId,
        createdByUserId: user.id,
        messageMarkdown: body.messageMarkdown,
        expiresAt: body.expiresAt,
      });

      return reply.send(notification);
    },
  );

  fastify.put(
    "/api/site-notifications/:id",
    {
      schema: {
        operationId: RouteId.UpdateSiteNotification,
        description: "Update a site notification",
        tags: ["Site Notifications"],
        params: z.object({
          id: UuidIdSchema,
        }),
        body: UpdateSiteNotificationRequestSchema,
        response: constructResponseSchema(SelectSiteNotificationSchema),
      },
    },
    async ({ params: { id }, body, organizationId }, reply) => {
      const existingNotification =
        await SiteNotificationModel.findByIdForOrganization(id, organizationId);

      if (!existingNotification) {
        throw new ApiError(404, "Site notification not found");
      }

      const notification = await SiteNotificationModel.update(id, body);

      if (!notification) {
        throw new ApiError(404, "Site notification not found");
      }

      return reply.send(notification);
    },
  );

  fastify.delete(
    "/api/site-notifications/:id",
    {
      schema: {
        operationId: RouteId.DeleteSiteNotification,
        description: "Delete a site notification",
        tags: ["Site Notifications"],
        params: z.object({
          id: UuidIdSchema,
        }),
        response: constructResponseSchema(DeleteObjectResponseSchema),
      },
    },
    async ({ params: { id }, organizationId }, reply) => {
      const existingNotification =
        await SiteNotificationModel.findByIdForOrganization(id, organizationId);

      if (!existingNotification) {
        throw new ApiError(404, "Site notification not found");
      }

      const deleted = await SiteNotificationModel.delete(id);

      if (!deleted) {
        throw new ApiError(404, "Site notification not found");
      }

      return reply.send({ success: true });
    },
  );
};

export default siteNotificationRoutes;
