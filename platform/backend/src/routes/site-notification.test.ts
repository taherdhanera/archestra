import { SiteNotificationModel } from "@/models";
import type { FastifyInstanceWithZod } from "@/server";
import { createFastifyInstance } from "@/server";
import { afterEach, beforeEach, describe, expect, test } from "@/test";
import type { User } from "@/types";

describe("site notification routes", () => {
  let app: FastifyInstanceWithZod;
  let user: User;
  let organizationId: string;

  beforeEach(async ({ makeOrganization, makeUser }) => {
    user = await makeUser();
    const organization = await makeOrganization();
    organizationId = organization.id;

    app = createFastifyInstance();
    app.addHook("onRequest", async (request) => {
      (request as typeof request & { user: User }).user = user;
      (
        request as typeof request & {
          organizationId: string;
        }
      ).organizationId = organizationId;
    });

    const { default: siteNotificationRoutes } = await import(
      "./site-notification"
    );
    await app.register(siteNotificationRoutes);
  });

  afterEach(async () => {
    await app.close();
  });

  test("creates and lists notifications scoped to the active organization", async ({
    makeOrganization,
  }) => {
    const expiresAt = new Date(Date.now() + 60_000).toISOString();

    const response = await app.inject({
      method: "POST",
      url: "/api/site-notifications",
      payload: {
        messageMarkdown: "Planned maintenance at [status](https://example.com)",
        expiresAt,
      },
    });

    expect(response.statusCode).toBe(200);
    const created = response.json();
    expect(created).toMatchObject({
      organizationId,
      messageMarkdown: "Planned maintenance at [status](https://example.com)",
      createdByUserId: user.id,
    });

    await SiteNotificationModel.create({
      organizationId: (await makeOrganization()).id,
      createdByUserId: user.id,
      messageMarkdown: "Other org",
      expiresAt: new Date(Date.now() + 60_000),
    });

    const listResponse = await app.inject({
      method: "GET",
      url: "/api/site-notifications",
    });

    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json().map((item: { id: string }) => item.id)).toEqual([
      created.id,
    ]);
  });

  test("returns only the newest unexpired active notification", async () => {
    await SiteNotificationModel.create({
      organizationId,
      createdByUserId: user.id,
      messageMarkdown: "Expired",
      expiresAt: new Date(Date.now() - 60_000),
    });
    await SiteNotificationModel.create({
      organizationId,
      createdByUserId: user.id,
      messageMarkdown: "Older active",
      expiresAt: new Date(Date.now() + 60_000),
    });
    const newestActive = await SiteNotificationModel.create({
      organizationId,
      createdByUserId: user.id,
      messageMarkdown: "Newest active",
      expiresAt: new Date(Date.now() + 120_000),
    });

    const response = await app.inject({
      method: "GET",
      url: "/api/site-notifications/active",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      id: newestActive.id,
      messageMarkdown: "Newest active",
    });
  });

  test("updates and deletes a notification in the active organization", async () => {
    const notification = await SiteNotificationModel.create({
      organizationId,
      createdByUserId: user.id,
      messageMarkdown: "Initial",
      expiresAt: new Date(Date.now() + 60_000),
    });

    const updateResponse = await app.inject({
      method: "PUT",
      url: `/api/site-notifications/${notification.id}`,
      payload: {
        messageMarkdown: "Updated",
      },
    });

    expect(updateResponse.statusCode).toBe(200);
    expect(updateResponse.json()).toMatchObject({
      id: notification.id,
      messageMarkdown: "Updated",
    });

    const deleteResponse = await app.inject({
      method: "DELETE",
      url: `/api/site-notifications/${notification.id}`,
    });

    expect(deleteResponse.statusCode).toBe(200);
    expect(deleteResponse.json()).toEqual({ success: true });

    const activeResponse = await app.inject({
      method: "GET",
      url: "/api/site-notifications/active",
    });
    expect(activeResponse.json()).toBeNull();
  });
});
