import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  role: "OWNER" | "ORG_ADMIN" | "PROJECT_MANAGER" | "TEAM_MEMBER" | "AUDITOR";
}

interface OrganizationState {
  organizations: Organization[];
  activeOrganizationId: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: OrganizationState = {
  organizations: [],
  activeOrganizationId: null,
  isLoading: false,
  error: null,
};

const organizationSlice = createSlice({
  name: "organization",
  initialState,
  reducers: {
    setOrganizations: (
      state,
      action: PayloadAction<Organization[]>
    ) => {
      state.organizations = action.payload;

      if (
        !state.activeOrganizationId ||
        !action.payload.some(
          (org) => org.id === state.activeOrganizationId
        )
      ) {
        state.activeOrganizationId = action.payload[0]?.id ?? null;
      }

      state.error = null;
      state.isLoading = false;
    },

    setActiveOrganization: (
      state,
      action: PayloadAction<string>
    ) => {
      const organizationExists = state.organizations.some(
        (org) => org.id === action.payload
      );

      if (organizationExists) {
        state.activeOrganizationId = action.payload;
        state.error = null;
      }
    },

    clearOrganizations: (state) => {
      state.organizations = [];
      state.activeOrganizationId = null;
      state.isLoading = false;
      state.error = null;
    },

    setOrganizationLoading: (
      state,
      action: PayloadAction<boolean>
    ) => {
      state.isLoading = action.payload;
    },

    setOrganizationError: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setOrganizations,
  setActiveOrganization,
  clearOrganizations,
  setOrganizationLoading,
  setOrganizationError,
} = organizationSlice.actions;

export default organizationSlice.reducer;
