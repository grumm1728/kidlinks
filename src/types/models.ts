export type ParentRole =
  | "mom"
  | "dad"
  | "guardian"
  | "stepparent"
  | "grandparent"
  | "nanny"
  | "other";

export type ParentLinkStatus = "placeholder" | "linked" | "missing_contact";

export interface Child {
  id: string;
  name: string;
  nickname?: string;
  school?: string;
}

export interface Friend {
  id: string;
  name: string;
  notes?: string;
  childIds: string[];
  tagIds: string[];
}

export interface ParentLink {
  id: string;
  friendId: string;
  role: ParentRole;
  contactRefId?: string;
  displayName?: string;
  phone?: string;
  email?: string;
  notes?: string;
  householdGroupId?: string;
  status: ParentLinkStatus;
}

export interface ContactRef {
  id: string;
  source: "mock" | "apple" | "manual";
  externalIdentifier?: string;
  fullName: string;
  phoneNumbers: string[];
  emails: string[];
  imageUri?: string;
  lastSyncedAt?: string;
}

export interface Tag {
  id: string;
  name: string;
  childId?: string;
  schoolYear?: string;
}

export interface AppData {
  children: Child[];
  friends: Friend[];
  parentLinks: ParentLink[];
  contacts: ContactRef[];
  tags: Tag[];
}

export interface ChildNetworkSummary {
  child: Child;
  friends: Friend[];
  parentCount: number;
  tagCount: number;
}
