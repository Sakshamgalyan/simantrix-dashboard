import type { OrgAiAssistant } from "@/features/ai-assistants/types/api";
import type {
  AiContextScope,
  AiProviderType,
} from "@/features/ai-assistants/types/chat";

export type AiWorkspaceTab = "chat" | "studio";

export interface AiAssistantsState {
  activeTab: AiWorkspaceTab;
  searchQuery: string;
  archetypeFilter: string;
  isCreateModalOpen: boolean;
  editingAssistant: OrgAiAssistant | null;
  deletingAssistant: OrgAiAssistant | null;
  togglingId: string | null;
  isSaving: boolean;
  actionError: string | null;
  formName: string;
  formArchetype: string;
  formDescription: string;
  formModel: string;
  formSystemPrompt: string;
  formAutoJoin: boolean;
  formAssignedRoomIds: string[];
  selectedConversationId: string | null;
  selectedAssistantId: string;
  selectedProvider: AiProviderType | "";
  selectedScopes: AiContextScope[];
  draftPrompt: string;
  pendingUserPrompt: string | null;
  chatError: string | null;
}

export const INITIAL_AI_ASSISTANTS_STATE: AiAssistantsState = {
  activeTab: "chat",
  searchQuery: "",
  archetypeFilter: "ALL",
  isCreateModalOpen: false,
  editingAssistant: null,
  deletingAssistant: null,
  togglingId: null,
  isSaving: false,
  actionError: null,
  formName: "",
  formArchetype: "CUSTOM",
  formDescription: "",
  formModel: "gpt-4o-mini",
  formSystemPrompt: "",
  formAutoJoin: false,
  formAssignedRoomIds: [],
  selectedConversationId: null,
  selectedAssistantId: "",
  selectedProvider: "",
  selectedScopes: ["projects", "hrms", "spaces"],
  draftPrompt: "",
  pendingUserPrompt: null,
  chatError: null,
};
