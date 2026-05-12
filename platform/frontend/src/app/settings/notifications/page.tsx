"use client";

import type { Permissions } from "@shared";
import { CalendarClock, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  SettingsBlock,
  SettingsSectionStack,
} from "@/components/settings/settings-block";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PermissionButton } from "@/components/ui/permission-button";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateSiteNotification,
  useDeleteSiteNotification,
  useSiteNotifications,
} from "@/lib/site-notification.query";

const CREATE_PERMISSIONS: Permissions = { siteNotification: ["create"] };
const DELETE_PERMISSIONS: Permissions = { siteNotification: ["delete"] };

export default function NotificationsSettingsPage() {
  const { data: notifications, isPending } = useSiteNotifications();
  const createNotification = useCreateSiteNotification();
  const deleteNotification = useDeleteSiteNotification();
  const [messageMarkdown, setMessageMarkdown] = useState("");
  const [expiresAt, setExpiresAt] = useState(() => getDefaultExpiryValue());

  useEffect(() => {
    if (!createNotification.isSuccess) return;
    setMessageMarkdown("");
    setExpiresAt(getDefaultExpiryValue());
  }, [createNotification.isSuccess]);

  const activeNotification = useMemo(
    () => (notifications ?? []).find((notification) => isActive(notification)),
    [notifications],
  );

  const canCreate =
    messageMarkdown.trim().length > 0 &&
    expiresAt.length > 0 &&
    new Date(expiresAt).getTime() > Date.now();

  const handleCreate = async () => {
    if (!canCreate) return;

    await createNotification.mutateAsync({
      messageMarkdown,
      expiresAt: new Date(expiresAt).toISOString(),
    });
  };

  const handleDelete = async (id: string) => {
    await deleteNotification.mutateAsync(id);
  };

  return (
    <SettingsSectionStack>
      <SettingsBlock
        title="Site notification"
        description="Show one thin announcement across the authenticated app until its expiration time."
        control={
          activeNotification ? (
            <Badge variant="secondary">Active</Badge>
          ) : (
            <Badge variant="outline">Inactive</Badge>
          )
        }
      >
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">
            <Textarea
              value={messageMarkdown}
              onChange={(event) => setMessageMarkdown(event.target.value)}
              placeholder="Planned maintenance starts at 21:00 UTC. See [status](https://status.example.com)."
              className="min-h-32"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-xs flex-1">
                <CalendarClock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(event) => setExpiresAt(event.target.value)}
                  className="pl-9"
                />
              </div>
              <PermissionButton
                permissions={CREATE_PERMISSIONS}
                onClick={handleCreate}
                disabled={!canCreate || createNotification.isPending}
              >
                {createNotification.isPending ? "Publishing..." : "Publish"}
              </PermissionButton>
            </div>
          </div>

          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="mb-2 text-sm font-medium">Preview</p>
            {messageMarkdown.trim() ? (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown>{messageMarkdown}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Markdown links are supported.
              </p>
            )}
          </div>
        </div>
      </SettingsBlock>

      <SettingsBlock
        title="History"
        description="Expired notifications are retained for review and can be removed."
        control={null}
      >
        {isPending ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : notifications?.length ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={isActive(notification) ? "default" : "secondary"}
                    >
                      {isActive(notification) ? "Active" : "Expired"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Expires {formatDate(notification.expiresAt)}
                    </span>
                  </div>
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown>
                      {notification.messageMarkdown}
                    </ReactMarkdown>
                  </div>
                </div>
                <PermissionButton
                  permissions={DELETE_PERMISSIONS}
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(notification.id)}
                  disabled={deleteNotification.isPending}
                  tooltip="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </PermissionButton>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            No notifications yet.
          </div>
        )}
      </SettingsBlock>
    </SettingsSectionStack>
  );
}

function getDefaultExpiryValue() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return toDateTimeLocalValue(date);
}

function toDateTimeLocalValue(date: Date) {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function isActive(notification: { expiresAt: string | Date }) {
  return new Date(notification.expiresAt).getTime() > Date.now();
}

function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
