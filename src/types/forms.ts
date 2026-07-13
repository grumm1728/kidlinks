import type { GrownupLinkStatus, KidRelationshipLevel } from "@/types/models";

export interface MyKidFormValues {
  name: string;
  nickname: string;
  school: string;
}

export interface OtherKidFormValues {
  name: string;
  myKidIds: string[];
  notes: string;
  selectedContextIds: string[];
  contextIdsByMyKidId?: Record<string, string[]>;
  newContextName: string;
  relationshipLevel?: KidRelationshipLevel;
}

export interface GrownupLinkFormValues {
  otherKidId: string;
  status: GrownupLinkStatus;
  name: string;
  notes: string;
  externalContactIdentifier: string;
}
