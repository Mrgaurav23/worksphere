"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createOrganization,
  getUserOrganizations,
  type CreateOrganizationRequest,
} from "@/services/organizations/organization.service";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";

import {
  setOrganizations,
  setActiveOrganization,
  setOrganizationLoading,
  setOrganizationError,
} from "@/redux/slices/organizationSlice";

export const organizationKeys = {
  all: ["organizations"] as const,
  list: () => [...organizationKeys.all, "list"] as const,
};

export function useOrganizations() {
  const dispatch = useAppDispatch();

  const userId = useAppSelector((state) => state.auth.user?.id ?? null);
  const activeOrganizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const query = useQuery({
    queryKey: organizationKeys.list(),
    queryFn: getUserOrganizations,
  });

  // Sync loading state with Redux
  useEffect(() => {
    dispatch(setOrganizationLoading(query.isLoading));
  }, [query.isLoading, dispatch]);

  // Restore previously selected organization
  useEffect(() => {
    if (!query.data || !userId) return;

    const organizations = query.data.data;
    const storageKey = `worksphere:active-organization:${userId}`;
    const savedOrganizationId = localStorage.getItem(storageKey);

    dispatch(setOrganizations(organizations));

    const savedOrganizationExists = organizations.some(
      (org) => org.id === savedOrganizationId
    );

    if (savedOrganizationExists && savedOrganizationId) {
      dispatch(setActiveOrganization(savedOrganizationId));
    }
  }, [query.data, userId, dispatch]);

  // Persist active organization
  useEffect(() => {
    if (!userId || !activeOrganizationId) return;

    const storageKey = `worksphere:active-organization:${userId}`;
    localStorage.setItem(storageKey, activeOrganizationId);
  }, [activeOrganizationId, userId]);

  // Sync errors with Redux
  useEffect(() => {
    if (query.error) {
      dispatch(
        setOrganizationError(
          query.error instanceof Error
            ? query.error.message
            : "Failed to fetch organizations"
        )
      );
    }
  }, [query.error, dispatch]);

  return query;
}

export function useCreateOrganization() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationRequest) =>
      createOrganization(payload),

    onSuccess: async (response) => {
      const organizations = await queryClient.fetchQuery({
        queryKey: organizationKeys.list(),
        queryFn: getUserOrganizations,
      });

      dispatch(setOrganizations(organizations.data));
      dispatch(setActiveOrganization(response.data.id));
    },
  });
}
