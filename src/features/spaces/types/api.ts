export type RoomType =
  | "LOBBY"
  | "OPEN_WORKSPACE"
  | "MEETING"
  | "CONFERENCE"
  | "BREAK_ROOM"
  | "FOCUS_ROOM"
  | "CABIN"
  | "CAFETERIA";

export interface RoomZoneBounds {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface OrgRoomItem {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  occupantCount: number;
  isPrivate: boolean;
  allowedRoleIds?: string[];
  zoneBounds?: RoomZoneBounds | null;
  zoneId?: string | null;
  departmentId?: string | null;
  equipment?: string[];
  isActive?: boolean;
  isBookable?: boolean;
  officeId: string;
  createdAt: string;
}

export interface CreateRoomPayload {
  name: string;
  type: RoomType;
  capacity?: number;
  isPrivate?: boolean;
  allowedRoleIds?: string[];
  zoneId?: string;
  departmentId?: string;
  equipment?: string[];
  zoneBounds?: RoomZoneBounds;
  isActive?: boolean;
  isBookable?: boolean;
}

export interface UpdateRoomPayload {
  name?: string;
  type?: RoomType;
  capacity?: number;
  isPrivate?: boolean;
  allowedRoleIds?: string[];
  zoneId?: string | null;
  departmentId?: string | null;
  equipment?: string[];
  zoneBounds?: RoomZoneBounds | null;
  isActive?: boolean;
  isBookable?: boolean;
}

export interface OfficeZoneItem {
  id: string;
  officeId: string;
  name: string;
  zoneType: string;
  description?: string | null;
  departmentId?: string | null;
  capacity: number;
  bounds?: RoomZoneBounds | null;
  isRestricted: boolean;
  allowedRoles?: string[] | null;
  isActive: boolean;
  isDraft: boolean;
  _count?: { rooms: number };
}

export interface OfficeWorldRevisionItem {
  id: string;
  version: number;
  status: string;
  notes?: string | null;
  createdAt: string;
}

export interface OfficeWorldState {
  id: string;
  name: string;
  mapAssetKey: string;
  maxCapacity: number;
  publishedVersion: number;
  publishedAt?: string | null;
  layoutSettings?: Record<string, unknown> | null;
  draftLayoutSettings?: Record<string, unknown> | null;
  zones: OfficeZoneItem[];
  rooms: OrgRoomItem[];
  revisions: OfficeWorldRevisionItem[];
}

export interface OfficeLayoutSettings {
  theme?: string;
  defaultDimension?: "3d" | "2d";
  allow2dMode?: boolean;
  allow3dMode?: boolean;
  proximityVoiceRadius?: number;
  ambientSound?: string;
  ambientSoundVolume?: number;
  collisionPhysics?: boolean;
  welcomeBroadcast?: string;
  enableGuestAccess?: boolean;
  [key: string]: unknown;
}

export interface OrgOfficeConfig {
  id: string;
  name: string;
  mapAssetKey: string;
  maxCapacity: number;
  layoutSettings?: {
    officeConfig?: OfficeLayoutSettings;
    [key: string]: unknown;
  } | null;
  roomCount: number;
  occupantCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateOrgOfficePayload {
  name?: string;
  mapAssetKey?: string;
  maxCapacity?: number;
  layoutSettings?: Record<string, unknown>;
}
