import type { UsersAction } from "@/features/users/types/actions";
import type { UsersUiState } from "@/features/users/types/state";

export const initialUsersUiState: UsersUiState = {
  activeTab: "members",
  search: "",
  appliedSearch: "",
  roleFilter: "ALL",
  statusFilter: "ALL",
  page: 1,
  refreshing: false,
  actionError: null,
  inviteDialog: {
    isOpen: false,
    tab: "link",
    email: "",
    fullName: "",
    password: "",
    showPassword: false,
    role: "MEMBER",
    department: "Engineering",
    isInviting: false,
    inviteResult: null,
    directResult: null,
    copiedLink: false,
    error: null,
  },
  settingsDialog: {
    member: null,
    role: "MEMBER",
    customRoleId: "",
    status: "ACTIVE",
    isSaving: false,
    error: null,
  },
  removeDialog: null,
  invitations: {
    search: "",
    status: "ALL",
    page: 1,
    revokingId: null,
  },
  customRoleDialog: {
    isOpen: false,
    editing: null,
    name: "",
    description: "",
    slotNumber: 1,
    permissions: ["workspace:read"],
    isDefault: false,
    isSaving: false,
    error: null,
  },
};

export function usersReducer(
  state: UsersUiState,
  action: UsersAction,
): UsersUiState {
  switch (action.type) {
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };

    case "SET_INVITE_FILTER_SEARCH":
      return {
        ...state,
        invitations: { ...state.invitations, search: action.payload, page: 1 },
      };

    case "SET_INVITE_FILTER_STATUS":
      return {
        ...state,
        invitations: { ...state.invitations, status: action.payload, page: 1 },
      };

    case "SET_INVITE_FILTER_PAGE":
      return {
        ...state,
        invitations: { ...state.invitations, page: action.payload },
      };

    case "SET_REVOKING_INVITATION":
      return {
        ...state,
        invitations: { ...state.invitations, revokingId: action.payload },
      };

    case "OPEN_CUSTOM_ROLE_MODAL": {
      const role = action.payload ?? null;
      return {
        ...state,
        customRoleDialog: {
          isOpen: true,
          editing: role,
          name: role?.name ?? "",
          description: role?.description ?? "",
          slotNumber: role?.slotNumber ?? 1,
          permissions: role?.permissions ?? ["workspace:read"],
          isDefault: role?.isDefault ?? false,
          isSaving: false,
          error: null,
        },
      };
    }

    case "CLOSE_CUSTOM_ROLE_MODAL":
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          isOpen: false,
          error: null,
        },
      };

    case "SET_CUSTOM_ROLE_NAME":
      return {
        ...state,
        customRoleDialog: { ...state.customRoleDialog, name: action.payload },
      };

    case "SET_CUSTOM_ROLE_DESCRIPTION":
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          description: action.payload,
        },
      };

    case "SET_CUSTOM_ROLE_SLOT":
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          slotNumber: action.payload,
        },
      };

    case "TOGGLE_CUSTOM_ROLE_PERMISSION": {
      const has = state.customRoleDialog.permissions.includes(action.payload);
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          permissions: has
            ? state.customRoleDialog.permissions.filter(
                (p) => p !== action.payload,
              )
            : [...state.customRoleDialog.permissions, action.payload],
        },
      };
    }

    case "SET_CUSTOM_ROLE_DEFAULT":
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          isDefault: action.payload,
        },
      };

    case "SET_SAVING_CUSTOM_ROLE":
      return {
        ...state,
        customRoleDialog: {
          ...state.customRoleDialog,
          isSaving: action.payload,
        },
      };

    case "SET_CUSTOM_ROLE_ERROR":
      return {
        ...state,
        customRoleDialog: { ...state.customRoleDialog, error: action.payload },
      };

    case "SET_SEARCH":
      return { ...state, search: action.payload };

    case "APPLY_SEARCH":
      return action.payload === state.appliedSearch
        ? state
        : { ...state, appliedSearch: action.payload, page: 1 };

    case "SET_ROLE_FILTER":
      return { ...state, roleFilter: action.payload, page: 1 };

    case "SET_STATUS_FILTER":
      return { ...state, statusFilter: action.payload, page: 1 };

    case "SET_PAGE":
      return { ...state, page: action.payload };

    case "SET_REFRESHING":
      return { ...state, refreshing: action.payload };

    case "SET_ACTION_ERROR":
      return { ...state, actionError: action.payload };

    case "OPEN_INVITE_DIALOG":
      return {
        ...state,
        inviteDialog: {
          ...state.inviteDialog,
          isOpen: true,
          error: null,
          inviteResult: null,
          directResult: null,
          email: "",
          fullName: "",
          password: "",
          showPassword: false,
          copiedLink: false,
        },
      };

    case "CLOSE_INVITE_DIALOG":
      return {
        ...state,
        inviteDialog: {
          ...state.inviteDialog,
          isOpen: false,
          error: null,
          inviteResult: null,
          directResult: null,
          email: "",
          fullName: "",
          password: "",
          showPassword: false,
          copiedLink: false,
        },
      };

    case "SET_INVITE_TAB":
      return {
        ...state,
        inviteDialog: {
          ...state.inviteDialog,
          tab: action.payload,
          error: null,
        },
      };

    case "SET_INVITE_EMAIL":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, email: action.payload },
      };

    case "SET_DIRECT_NAME":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, fullName: action.payload },
      };

    case "SET_DIRECT_PASSWORD":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, password: action.payload },
      };

    case "TOGGLE_INVITE_SHOW_PASSWORD":
      return {
        ...state,
        inviteDialog: {
          ...state.inviteDialog,
          showPassword: !state.inviteDialog.showPassword,
        },
      };

    case "SET_INVITE_ROLE":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, role: action.payload },
      };

    case "SET_INVITE_DEPARTMENT":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, department: action.payload },
      };

    case "SET_INVITING":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, isInviting: action.payload },
      };

    case "SET_INVITE_RESULT":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, inviteResult: action.payload },
      };

    case "SET_DIRECT_RESULT":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, directResult: action.payload },
      };

    case "SET_COPIED_LINK":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, copiedLink: action.payload },
      };

    case "SET_INVITE_ERROR":
      return {
        ...state,
        inviteDialog: { ...state.inviteDialog, error: action.payload },
      };

    case "OPEN_SETTINGS_DIALOG":
      return {
        ...state,
        settingsDialog: {
          member: action.payload,
          role: action.payload.role,
          customRoleId: action.payload.customRoleId ?? "",
          status: action.payload.status,
          isSaving: false,
          error: null,
        },
      };

    case "CLOSE_SETTINGS_DIALOG":
      return {
        ...state,
        settingsDialog: {
          member: null,
          role: "MEMBER",
          customRoleId: "",
          status: "ACTIVE",
          isSaving: false,
          error: null,
        },
      };

    case "SET_SETTINGS_ROLE":
      return {
        ...state,
        settingsDialog: { ...state.settingsDialog, role: action.payload },
      };

    case "SET_SETTINGS_CUSTOM_ROLE":
      return {
        ...state,
        settingsDialog: {
          ...state.settingsDialog,
          customRoleId: action.payload,
        },
      };

    case "SET_SETTINGS_STATUS":
      return {
        ...state,
        settingsDialog: { ...state.settingsDialog, status: action.payload },
      };

    case "SET_SAVING_SETTINGS":
      return {
        ...state,
        settingsDialog: { ...state.settingsDialog, isSaving: action.payload },
      };

    case "SET_SETTINGS_ERROR":
      return {
        ...state,
        settingsDialog: { ...state.settingsDialog, error: action.payload },
      };

    case "OPEN_REMOVE_DIALOG":
      return {
        ...state,
        removeDialog: action.payload,
      };

    case "CLOSE_REMOVE_DIALOG":
      return {
        ...state,
        removeDialog: null,
      };

    default:
      return state;
  }
}
