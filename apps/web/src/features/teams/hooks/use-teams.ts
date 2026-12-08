import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getOrganizationTeams,
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamMembers,
  addTeamMember,
  removeTeamMember,
} from "@/services/teams/team.service";

import type {
  CreateTeamRequest,
  UpdateTeamRequest,
  TeamMemberRequest,
} from "@/services/teams/team.service";

// Query keys
export const teamKeys = {
  all: ["teams"] as const,

  lists: () => [...teamKeys.all, "list"] as const,

  list: (organizationId: string) =>
    [...teamKeys.lists(), organizationId] as const,

  members: () => [...teamKeys.all, "members"] as const,

  memberList: (teamId: string, organizationId: string) =>
    [...teamKeys.members(), teamId, organizationId] as const,
};

// GET organization teams
export function useTeams(organizationId: string) {
  return useQuery({
    queryKey: teamKeys.list(organizationId),
    queryFn: () => getOrganizationTeams(organizationId),
    enabled: !!organizationId,
  });
}

// CREATE team
export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeamRequest) => createTeam(payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.list(variables.organizationId),
      });
    },
  });
}

// UPDATE team
export function useUpdateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: UpdateTeamRequest;
    }) => updateTeam(teamId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.list(variables.payload.organizationId),
      });

      queryClient.invalidateQueries({
        queryKey: teamKeys.memberList(
          variables.teamId,
          variables.payload.organizationId
        ),
      });
    },
  });
}

// DELETE team
export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      organizationId,
    }: {
      teamId: string;
      organizationId: string;
    }) => deleteTeam(teamId, organizationId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.list(variables.organizationId),
      });

      queryClient.removeQueries({
        queryKey: teamKeys.memberList(
          variables.teamId,
          variables.organizationId
        ),
      });
    },
  });
}

// GET team members
export function useTeamMembers(
  teamId: string,
  organizationId: string
) {
  return useQuery({
    queryKey: teamKeys.memberList(teamId, organizationId),
    queryFn: () => getTeamMembers(teamId, organizationId),
    enabled: !!teamId && !!organizationId,
  });
}

// ADD team member
export function useAddTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: TeamMemberRequest;
    }) => addTeamMember(teamId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.memberList(
          variables.teamId,
          variables.payload.organizationId
        ),
      });

      queryClient.invalidateQueries({
        queryKey: teamKeys.list(variables.payload.organizationId),
      });
    },
  });
}

// REMOVE team member
export function useRemoveTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      payload,
    }: {
      teamId: string;
      payload: TeamMemberRequest;
    }) => removeTeamMember(teamId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: teamKeys.memberList(
          variables.teamId,
          variables.payload.organizationId
        ),
      });

      queryClient.invalidateQueries({
        queryKey: teamKeys.list(variables.payload.organizationId),
      });
    },
  });
}
