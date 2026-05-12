"use client";

import { Megaphone } from "lucide-react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import { useActiveSiteNotification } from "@/lib/site-notification.query";

const markdownComponents: Components = {
  p: ({ children }) => <span>{children}</span>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium underline underline-offset-4"
    >
      {children}
    </a>
  ),
};

export function SiteNotificationBanner() {
  const { data: notification } = useActiveSiteNotification();

  if (!notification) return null;

  return (
    <div className="border-b border-amber-300/40 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-100">
      <div className="flex min-h-9 items-center gap-2 px-4 py-2 text-sm">
        <Megaphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1 truncate">
          <ReactMarkdown components={markdownComponents}>
            {notification.messageMarkdown}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
