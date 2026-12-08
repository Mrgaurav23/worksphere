import { useQuery } from "@tanstack/react-query";
import { getOrganizationMembers } from "@/services/organizations/organization.service";

export const organizationMemberKeys = {
  all: ["organization-members"] as const,

  list: (organizationId: string) =>
    [...organizationMemberKeys.all, organizationId] as const,
};

export function useOrganizationMembers(organizationId: string) {
  return useQuery({
    queryKey: organizationMemberKeys.list(organizationId),

    queryFn: () => getOrganizationMembers(organizationId),

    enabled: !!organizationId,
  });
}