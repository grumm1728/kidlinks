import {
  APP_DATA_SCHEMA_VERSION,
  type AppData,
  type Context,
  type ExternalContactReference,
  type Grownup,
  type GrownupLink,
  type KidRelationship
} from "@/types/models";

interface LegacyChild {
  id: string;
  name: string;
  nickname?: string;
  school?: string;
}

interface LegacyFriend {
  id: string;
  name: string;
  notes?: string;
  childIds: string[];
  tagIds: string[];
}

interface LegacyParentLink {
  id: string;
  friendId: string;
  contactRefId?: string;
  displayName?: string;
  notes?: string;
  status: "placeholder" | "linked" | "missing_contact";
}

interface LegacyContactReference {
  id: string;
  source: "mock" | "apple" | "manual";
  externalIdentifier?: string;
  fullName: string;
}

interface LegacyTag {
  id: string;
  name: string;
  childId?: string;
  schoolYear?: string;
}

interface LegacyAppData {
  children: LegacyChild[];
  friends: LegacyFriend[];
  parentLinks: LegacyParentLink[];
  contacts: LegacyContactReference[];
  tags: LegacyTag[];
}

export const coerceAppData = (value: unknown): AppData | undefined => {
  const candidate = isRecord(value) && "data" in value ? value.data : value;
  if (isCurrentAppData(candidate)) return candidate;
  if (isLegacyAppData(candidate)) return migrateLegacyAppData(candidate);
  return undefined;
};

export const isCurrentAppData = (value: unknown): value is AppData =>
  isRecord(value) &&
  value.schemaVersion === APP_DATA_SCHEMA_VERSION &&
  Array.isArray(value.myKids) &&
  Array.isArray(value.otherKids) &&
  Array.isArray(value.kidRelationships) &&
  Array.isArray(value.contexts) &&
  Array.isArray(value.grownups) &&
  Array.isArray(value.grownupLinks) &&
  Array.isArray(value.externalContactReferences);

const isLegacyAppData = (value: unknown): value is LegacyAppData =>
  isRecord(value) &&
  Array.isArray(value.children) &&
  Array.isArray(value.friends) &&
  Array.isArray(value.parentLinks) &&
  Array.isArray(value.contacts) &&
  Array.isArray(value.tags);

const migrateLegacyAppData = (legacy: LegacyAppData): AppData => {
  const legacyContacts = new Map(legacy.contacts.map((contact) => [contact.id, contact]));
  const missingContactIds = new Set(
    legacy.parentLinks
      .filter((link) => link.status === "missing_contact" && link.contactRefId)
      .map((link) => link.contactRefId as string)
  );

  const externalContactReferences: ExternalContactReference[] = legacy.contacts.map((contact) => ({
    id: contact.id,
    source: contact.source === "apple" ? "apple" : "mock",
    externalIdentifier: contact.externalIdentifier || contact.id,
    health: missingContactIds.has(contact.id) ? "missing" : "unknown"
  }));

  legacy.parentLinks.forEach((link) => {
    if (
      link.contactRefId &&
      !externalContactReferences.some((reference) => reference.id === link.contactRefId)
    ) {
      externalContactReferences.push({
        id: link.contactRefId,
        source: "mock",
        externalIdentifier: link.contactRefId,
        health: "missing"
      });
    }
  });

  const contexts: Context[] = legacy.tags.map((tag) => ({
    id: tag.id,
    name: tag.name,
    scopedMyKidId: tag.childId,
    periodLabel: tag.schoolYear
  }));

  const kidRelationships: KidRelationship[] = legacy.friends.flatMap((friend) =>
    friend.childIds.map((myKidId) => ({
      id: `relationship-${myKidId}-${friend.id}`,
      myKidId,
      otherKidId: friend.id,
      contextIds: friend.tagIds.filter((contextId) => {
        const context = contexts.find((item) => item.id === contextId);
        return context && (!context.scopedMyKidId || context.scopedMyKidId === myKidId);
      }),
      level: "acquaintance" as const
    }))
  );

  const grownupsByKey = new Map<string, Grownup>();
  const grownupLinks: GrownupLink[] = legacy.parentLinks.map((link) => {
    const key = link.contactRefId ? `contact-${link.contactRefId}` : `link-${link.id}`;
    let grownup = grownupsByKey.get(key);
    if (!grownup) {
      const legacyContact = link.contactRefId ? legacyContacts.get(link.contactRefId) : undefined;
      grownup = {
        id: `grownup-${key}`,
        name: link.displayName || legacyContact?.fullName,
        externalContactReferenceId: link.contactRefId
      };
      grownupsByKey.set(key, grownup);
    }

    return {
      id: link.id,
      otherKidId: link.friendId,
      grownupId: grownup.id,
      status: link.status === "placeholder" ? "placeholder" : "linked",
      notes: link.notes
    };
  });

  return {
    schemaVersion: APP_DATA_SCHEMA_VERSION,
    myKids: legacy.children,
    otherKids: legacy.friends.map(({ id, name, notes }) => ({ id, name, notes })),
    kidRelationships,
    contexts,
    grownups: Array.from(grownupsByKey.values()),
    grownupLinks,
    externalContactReferences
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
