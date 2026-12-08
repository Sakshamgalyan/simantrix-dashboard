import type { OrgRole } from "@/types/dashboard";
import type {
  OrgCustomRoleRecord,
  TeamMemberRecord,
} from "@/features/users/types/api";
import type {
  RemoveDialogState,
  UsersHubTab,
} from "@/features/users/types/state";

export type UsersAction =
  | { type: "SET_ACTIVE_TAB"; payload: UsersHubTab }
  | { type: "SET_INVITE_FILTER_SEARCH"; payload: string }
  | { type: "SET_INVITE_FILTER_STATUS"; payload: string }
  | { type: "SET_INVITE_FILTER_PAGE"; payload: number }
  | { type: "SET_REVOKING_INVITATION"; payload: string | null }
  | { type: "OPEN_CUSTOM_ROLE_MODAL"; payload?: OrgCustomRoleRecord | null }
  | { type: "CLOSE_CUSTOM_ROLE_MODAL" }
  | { type: "SET_CUSTOM_ROLE_NAME"; payload: string }
  | { type: "SET_CUSTOM_ROLE_DESCRIPTION"; payload: string }
  | { type: "SET_CUSTOM_ROLE_SLOT"; payload: number }
  | { type: "TOGGLE_CUSTOM_ROLE_PERMISSION"; payload: string }
  | { type: "SET_CUSTOM_ROLE_DEFAULT"; payload: boolean }
  | { type: "SET_SAVING_CUSTOM_ROLE"; payload: boolean }
  | { type: "SET_CUSTOM_ROLE_ERROR"; payload: string | null }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "APPLY_SEARCH"; payload: string }
  | { type: "SET_ROLE_FILTER"; payload: string }
  | { type: "SET_STATUS_FILTER"; payload: string }
  | { type: "SET_PAGE"; payload: number }
  | { type: "SET_REFRESHING"; payload: boolean }
  | { type: "SET_ACTION_ERROR"; payload: string | null }
  | { type: "OPEN_INVITE_DIALOG" }
  | { type: "CLOSE_INVITE_DIALOG" }
  | { type: "SET_INVITE_TAB"; payload: "link" | "direct" }
  | { type: "SET_INVITE_EMAIL"; payload: string }
  | { type: "SET_DIRECT_NAME"; payload: string }
  | { type: "SET_DIRECT_PASSWORD"; payload: string }
  | { type: "TOGGLE_INVITE_SHOW_PASSWORD" }
  | { type: "SET_INVITE_ROLE"; payload: OrgRole }
  | { type: "SET_INVITE_DEPARTMENT"; payload: string }
  | { type: "SET_INVITING"; payload: boolean }
  | { type: "SET_INVITE_RESULT"; payload: { inviteUrl: string } | null }
  | {
      type: "SET_DIRECT_RESULT";
      payload: { fullName: string; email: string } | null;
    }
  | { type: "SET_COPIED_LINK"; payload: boolean }
  | { type: "SET_INVITE_ERROR"; payload: string | null }
  | { type: "OPEN_SETTINGS_DIALOG"; payload: TeamMemberRecord }
  | { type: "CLOSE_SETTINGS_DIALOG" }
  | { type: "SET_SETTINGS_ROLE"; payload: OrgRole }
  | { type: "SET_SETTINGS_CUSTOM_ROLE"; payload: string }
  | { type: "SET_SETTINGS_STATUS"; payload: string }
  | { type: "SET_SAVING_SETTINGS"; payload: boolean }
  | { type: "SET_SETTINGS_ERROR"; payload: string | null }
  | { type: "OPEN_REMOVE_DIALOG"; payload: RemoveDialogState }
  | { type: "CLOSE_REMOVE_DIALOG" };
