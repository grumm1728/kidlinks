import type { ParentRole } from "@/types/models";

export interface ChildFormValues {
  name: string;
  nickname: string;
  school: string;
}

export interface FriendFormValues {
  name: string;
  childIds: string[];
  notes: string;
  selectedExistingTagIds: string[];
  newTagName: string;
}

export interface ParentFormValues {
  friendId: string;
  role: ParentRole;
  mode: "placeholder" | "linked";
  displayName: string;
  phone: string;
  email: string;
  notes: string;
  householdGroupId: string;
  contactRefId: string;
}
