"use client";

import { archestraApiSdk, type archestraApiTypes } from "@shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { handleApiError } from "./utils";

const {
  getActiveSiteNotification,
  getSiteNotifications,
  createSiteNotification,
  updateSiteNotification,
  deleteSiteNotification,
} = archestraApiSdk;

export const siteNotificationKeys = {
  all: ["site-notifications"] as const,
  active: () => [...siteNotificationKeys.all, "active"] as const,
};

export type SiteNotification =
  archestraApiTypes.GetSiteNotificationsResponses["200"][number];
export type CreateSiteNotificationInput =
  archestraApiTypes.CreateSiteNotificationData["body"];
export type UpdateSiteNotificationInput =
  archestraApiTypes.UpdateSiteNotificationData["path"] &
    archestraApiTypes.UpdateSiteNotificationData["body"];

export function useActiveSiteNotification() {
  return useQuery({
    queryKey: siteNotificationKeys.active(),
    queryFn: async () => {
      const { data, error } = await getActiveSiteNotification();
      if (error) {
        handleApiError(error);
        return null;
      }
      return data ?? null;
    },
    staleTime: 60 * 1000,
  });
}

export function useSiteNotifications() {
  return useQuery<SiteNotification[]>({
    queryKey: siteNotificationKeys.all,
    queryFn: async () => {
      const { data, error } = await getSiteNotifications();
      if (error) {
        handleApiError(error);
        return [];
      }
      return data ?? [];
    },
  });
}

export function useCreateSiteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: CreateSiteNotificationInput) => {
      const { data, error } = await createSiteNotification({ body });
      if (error) {
        handleApiError(error);
        return null;
      }
      return data;
    },
    onSuccess: async (data) => {
      if (!data) return;
      toast.success("Site notification created");
      await queryClient.invalidateQueries({
        queryKey: siteNotificationKeys.all,
      });
    },
  });
}

export function useUpdateSiteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...body }: UpdateSiteNotificationInput) => {
      const { data, error } = await updateSiteNotification({
        path: { id },
        body,
      });
      if (error) {
        handleApiError(error);
        return null;
      }
      return data;
    },
    onSuccess: async (data) => {
      if (!data) return;
      toast.success("Site notification updated");
      await queryClient.invalidateQueries({
        queryKey: siteNotificationKeys.all,
      });
    },
  });
}

export function useDeleteSiteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await deleteSiteNotification({ path: { id } });
      if (error) {
        handleApiError(error);
        return null;
      }
      return { success: true };
    },
    onSuccess: async (data) => {
      if (!data) return;
      toast.success("Site notification deleted");
      await queryClient.invalidateQueries({
        queryKey: siteNotificationKeys.all,
      });
    },
  });
}
