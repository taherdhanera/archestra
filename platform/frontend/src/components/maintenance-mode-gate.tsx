"use client";

import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import { usePublicConfig } from "@/lib/config/config.query";

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="text-sm text-muted-foreground">{children}</p>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-foreground underline underline-offset-4"
    >
      {children}
    </a>
  ),
};

export function MaintenanceModeGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: publicConfig, isPending } = usePublicConfig();
  const maintenanceMode = publicConfig?.maintenanceMode;

  if (isPending) return null;

  if (!maintenanceMode?.enabled) {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <section className="w-full max-w-lg space-y-4 rounded-lg border bg-card p-6 text-card-foreground shadow-sm">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Maintenance mode</h1>
          <ReactMarkdown components={markdownComponents}>
            {maintenanceMode.message}
          </ReactMarkdown>
        </div>
      </section>
    </main>
  );
}
