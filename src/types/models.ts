export const APP_DATA_SCHEMA_VERSION = 2 as const;

export type KidRelationshipLevel = "acquaintance" | "friend" | "bestie";
export type GrownupLinkStatus = "placeholder" | "linked";
export type ExternalContactSource = "mock" | "apple";
export type ExternalContactReferenceHealth = "unknown" | "available" | "missing" | "stale";

export interface MyKid {
  id: string;
  name: string;
  nickname?: string;
  school?: string;
}

export interface OtherKid {
  id: string;
  name: string;
  notes?: string;
}

export interface KidRelationship {
  id: string;
  myKidId: string;
  otherKidId: string;
  contextIds: string[];
  level: KidRelationshipLevel;
  notes?: string;
}

export interface Context {
  id: string;
  name: string;
  scopedMyKidId?: string;
  periodLabel?: string;
}

export interface Grownup {
  id: string;
  // A KidLinks-owned placeholder or alias; linked contact-card identity stays external.
  name?: string;
  notes?: string;
  externalContactReferenceId?: string;
}

export interface GrownupLink {
  id: string;
  otherKidId: string;
  grownupId: string;
  status: GrownupLinkStatus;
  notes?: string;
}

export interface ExternalContactReference {
  id: string;
  source: ExternalContactSource;
  externalIdentifier: string;
  health: ExternalContactReferenceHealth;
  lastCheckedAt?: string;
}

export interface AppData {
  schemaVersion: typeof APP_DATA_SCHEMA_VERSION;
  myKids: MyKid[];
  otherKids: OtherKid[];
  kidRelationships: KidRelationship[];
  contexts: Context[];
  grownups: Grownup[];
  grownupLinks: GrownupLink[];
  externalContactReferences: ExternalContactReference[];
}

export interface MyKidNetworkSummary {
  myKid: MyKid;
  otherKids: OtherKid[];
  grownupLinkCount: number;
  contextCount: number;
}
