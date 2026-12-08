import type { OrgAiAssistant } from "@/features/ai-assistants/types/api";
import type {
  AiContextScope,
  AiProviderType,
} from "@/features/ai-assistants/types/chat";
import type { AiWorkspaceTab } from "@/features/ai-assistants/types/state";

export type AiAssistantsAction =
  | { type: "SET_ACTIVE_TAB"; payload: AiWorkspaceTab }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "SET_ARCHETYPE_FILTER"; payload: string }
  | { type: "RESET_FILTERS" }
  | { type: "OPEN_CREATE_MODAL" }
  | { type: "CLOSE_CREATE_MODAL" }
  | { type: "OPEN_EDIT_MODAL"; payload: OrgAiAssistant }
  | { type: "CLOSE_EDIT_MODAL" }
  | { type: "OPEN_DELETE_MODAL"; payload: OrgAiAssistant }
  | { type: "CLOSE_DELETE_MODAL" }
  | { type: "SET_TOGGLING_ID"; payload: string | null }
  | { type: "SET_IS_SAVING"; payload: boolean }
  | { type: "SET_ACTION_ERROR"; payload: string | null }
  | { type: "SET_FORM_NAME"; payload: string }
  | { type: "SET_FORM_ARCHETYPE"; payload: string }
  | { type: "SET_FORM_DESCRIPTION"; payload: string }
  | { type: "SET_FORM_MODEL"; payload: string }
  | { type: "SET_FORM_SYSTEM_PROMPT"; payload: string }
  | { type: "SET_FORM_AUTO_JOIN"; payload: boolean }
  | { type: "SET_FORM_ASSIGNED_ROOMS"; payload: string[] }
  | { type: "SET_SELECTED_CONVERSATION"; payload: string | null }
  | { type: "SET_SELECTED_ASSISTANT"; payload: string }
  | { type: "SET_SELECTED_PROVIDER"; payload: AiProviderType | "" }
  | { type: "TOGGLE_CONTEXT_SCOPE"; payload: AiContextScope }
  | { type: "SET_DRAFT_PROMPT"; payload: string }
  | { type: "SET_PENDING_USER_PROMPT"; payload: string | null }
  | { type: "SET_CHAT_ERROR"; payload: string | null };
