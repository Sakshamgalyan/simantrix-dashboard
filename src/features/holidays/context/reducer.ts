import type {
  BroadcastFormState,
  HolidayFormState,
  HolidaysState,
} from "@/features/holidays/types";
import type { HolidaysAction } from "@/features/holidays/context/action";

const INITIAL_HOLIDAY_FORM: HolidayFormState = {
  id: undefined,
  name: "",
  date: new Date().toISOString().slice(0, 10),
  locationId: "",
  isOptional: false,
  description: "",
  notifyOrganization: true,
};

const INITIAL_BROADCAST_FORM: BroadcastFormState = {
  title: "",
  body: "",
  type: "ORG_ANNOUNCEMENT",
  channel: "IN_APP",
  category: "workspace",
  priority: "normal",
  targetAll: true,
  targetRoles: [],
  department: "",
  actionLabel: "",
  actionUrl: "",
};

export const initialHolidaysState: HolidaysState = {
  activeTab: "holidays",
  selectedYear: new Date().getFullYear(),
  filterType: "all",
  searchQuery: "",
  isHolidayModalOpen: false,
  holidayForm: INITIAL_HOLIDAY_FORM,
  deleteTarget: null,
  broadcastForm: INITIAL_BROADCAST_FORM,
  lastBroadcastResult: null,
  formError: null,
};

export const holidaysReducer = (
  state: HolidaysState,
  action: HolidaysAction,
): HolidaysState => {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, activeTab: action.payload, formError: null };
    case "SET_YEAR":
      return { ...state, selectedYear: action.payload };
    case "SET_FILTER_TYPE":
      return { ...state, filterType: action.payload };
    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload };
    case "OPEN_HOLIDAY_MODAL": {
      const target = action.payload;
      return {
        ...state,
        isHolidayModalOpen: true,
        formError: null,
        holidayForm: target
          ? {
              id: target.id,
              name: target.name,
              date: String(target.date).slice(0, 10),
              locationId: target.locationId ?? "",
              isOptional: Boolean(target.isOptional),
              description: target.description ?? "",
              notifyOrganization: false,
            }
          : {
              ...INITIAL_HOLIDAY_FORM,
              date: `${state.selectedYear}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`,
            },
      };
    }
    case "CLOSE_HOLIDAY_MODAL":
      return {
        ...state,
        isHolidayModalOpen: false,
        holidayForm: INITIAL_HOLIDAY_FORM,
        formError: null,
      };
    case "PATCH_HOLIDAY_FORM":
      return {
        ...state,
        holidayForm: { ...state.holidayForm, ...action.payload },
      };
    case "SET_DELETE_TARGET":
      return { ...state, deleteTarget: action.payload };
    case "PATCH_BROADCAST_FORM":
      return {
        ...state,
        broadcastForm: { ...state.broadcastForm, ...action.payload },
      };
    case "RESET_BROADCAST_FORM":
      return {
        ...state,
        broadcastForm: INITIAL_BROADCAST_FORM,
        formError: null,
      };
    case "SET_LAST_BROADCAST":
      return { ...state, lastBroadcastResult: action.payload };
    case "SET_FORM_ERROR":
      return { ...state, formError: action.payload };
    default:
      return state;
  }
};
