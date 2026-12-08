import type { IntegrationsState } from "@/features/integrations/types/state";
import type { IntegrationsAction } from "@/features/integrations/types/actions";

export const initialIntegrationsState: IntegrationsState = {
  page: 1,
  isCreateOpen: false,
  keyName: "",
  selectedScopes: ["analytics:read", "projects:read"],
  creating: false,
  newKeySecret: null,
  copiedKey: false,
  revokeTarget: null,
  revoking: false,
  actionError: null,
  deleteRepoTarget: null,
  deletingRepo: false,
  showSecret: false,
  rotatedGithubSecret: null,
  copiedWebhook: false,
  copiedSecret: false,
  confirmRotateOpen: false,
  rotatingSecret: false,
  activeTab: "all",
  activeToolGuide: null,
  webhookName: "",
  webhookTargetUrl: "",
  webhookEvents: ["MEMBER_ADDED", "PROJECT_MILESTONE_COMPLETED"],
  newWebhookSecret: null,
  selectedWebhookLogsId: null,
  activeConnectionProvider: null,
  connectionWebhookUrl: "",
  connectionSecretToken: "",
};

export function integrationsReducer(
  state: IntegrationsState,
  action: IntegrationsAction,
): IntegrationsState {
  switch (action.type) {
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "OPEN_CREATE_MODAL":
      return {
        ...state,
        isCreateOpen: true,
        keyName: "",
        selectedScopes: ["analytics:read", "projects:read"],
        newKeySecret: null,
        copiedKey: false,
        actionError: null,
      };
    case "CLOSE_CREATE_MODAL":
      return {
        ...state,
        isCreateOpen: false,
        keyName: "",
        newKeySecret: null,
        copiedKey: false,
        actionError: null,
      };
    case "SET_CREATE_OPEN":
      return {
        ...state,
        isCreateOpen: action.payload,
        keyName: action.payload ? "" : "",
        newKeySecret: action.payload ? null : null,
        copiedKey: false,
        actionError: null,
      };
    case "SET_KEY_NAME":
      return { ...state, keyName: action.payload };
    case "TOGGLE_API_KEY_SCOPE": {
      const exists = state.selectedScopes.includes(action.payload);
      return {
        ...state,
        selectedScopes: exists
          ? state.selectedScopes.filter((s) => s !== action.payload)
          : [...state.selectedScopes, action.payload],
      };
    }
    case "SET_ROTATED_GITHUB_SECRET":
      return { ...state, rotatedGithubSecret: action.payload };
    case "SET_CREATING":
      return { ...state, creating: action.payload };
    case "SET_NEW_KEY_SECRET":
      return { ...state, newKeySecret: action.payload };
    case "SET_COPIED_KEY":
      return { ...state, copiedKey: action.payload };
    case "SET_REVOKE_TARGET":
      return { ...state, revokeTarget: action.payload, actionError: null };
    case "SET_REVOKING":
      return { ...state, revoking: action.payload };
    case "SET_ACTION_ERROR":
      return { ...state, actionError: action.payload };
    case "SET_DELETE_REPO_TARGET":
      return { ...state, deleteRepoTarget: action.payload, actionError: null };
    case "SET_DELETING_REPO":
      return { ...state, deletingRepo: action.payload };
    case "SET_SHOW_SECRET":
      return { ...state, showSecret: action.payload };
    case "SET_COPIED_WEBHOOK":
      return { ...state, copiedWebhook: action.payload };
    case "SET_COPIED_SECRET":
      return { ...state, copiedSecret: action.payload };
    case "SET_CONFIRM_ROTATE_OPEN":
      return { ...state, confirmRotateOpen: action.payload };
    case "SET_ROTATING_SECRET":
      return { ...state, rotatingSecret: action.payload };
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_ACTIVE_TOOL_GUIDE":
      return { ...state, activeToolGuide: action.payload };
    case "SET_WEBHOOK_NAME":
      return { ...state, webhookName: action.payload };
    case "SET_WEBHOOK_TARGET_URL":
      return { ...state, webhookTargetUrl: action.payload };
    case "TOGGLE_WEBHOOK_EVENT": {
      const exists = state.webhookEvents.includes(action.payload);
      return {
        ...state,
        webhookEvents: exists
          ? state.webhookEvents.filter((e) => e !== action.payload)
          : [...state.webhookEvents, action.payload],
      };
    }
    case "SET_NEW_WEBHOOK_SECRET":
      return { ...state, newWebhookSecret: action.payload };
    case "SET_SELECTED_WEBHOOK_LOGS":
      return { ...state, selectedWebhookLogsId: action.payload };
    case "SET_ACTIVE_CONNECTION_PROVIDER":
      return {
        ...state,
        activeConnectionProvider: action.payload,
        connectionWebhookUrl: "",
        connectionSecretToken: "",
      };
    case "SET_CONNECTION_CONFIG_URL":
      return { ...state, connectionWebhookUrl: action.payload };
    case "SET_CONNECTION_SECRET_TOKEN":
      return { ...state, connectionSecretToken: action.payload };
    default:
      return state;
  }
}
