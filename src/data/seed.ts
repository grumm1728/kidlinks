import type { AppData } from "@/types/models";

export const seedData: AppData = {
  children: [
    { id: "child-ella", name: "Ella", nickname: "Ellie", school: "Lincoln Elementary" },
    { id: "child-max", name: "Max", school: "Lincoln Elementary" }
  ],
  tags: [
    { id: "tag-school", name: "Lincoln Elementary", category: "school" },
    { id: "tag-class", name: "Mrs. Chen - 3rd", category: "class" },
    { id: "tag-soccer", name: "Spring Soccer", category: "sport" },
    { id: "tag-carpool", name: "Friday Carpool", category: "carpool" },
    { id: "tag-neighborhood", name: "Maple Street", category: "neighborhood" },
    { id: "tag-birthday", name: "June Birthdays", category: "birthday" },
    { id: "tag-ballet", name: "Saturday Ballet", category: "activity" }
  ],
  contacts: [
    {
      id: "contact-maya",
      source: "mock",
      externalIdentifier: "mock-contact-1",
      fullName: "Maya Patel",
      phoneNumbers: ["(415) 555-0101"],
      emails: ["maya.patel@example.com"],
      lastSyncedAt: new Date().toISOString()
    },
    {
      id: "contact-chris",
      source: "mock",
      externalIdentifier: "mock-contact-2",
      fullName: "Chris Kim",
      phoneNumbers: ["(415) 555-0102"],
      emails: ["chris.kim@example.com"],
      lastSyncedAt: new Date().toISOString()
    },
    {
      id: "contact-elena",
      source: "mock",
      externalIdentifier: "mock-contact-3",
      fullName: "Elena Garcia",
      phoneNumbers: ["(415) 555-0103"],
      emails: ["elena.garcia@example.com"],
      lastSyncedAt: new Date().toISOString()
    },
    {
      id: "contact-jordan",
      source: "mock",
      externalIdentifier: "mock-contact-4",
      fullName: "Jordan Lee",
      phoneNumbers: ["(415) 555-0104"],
      emails: ["jordan.lee@example.com"],
      lastSyncedAt: new Date().toISOString()
    }
  ],
  friends: [
    {
      id: "friend-zoe",
      name: "Zoe Kim",
      notes: "Met at back-to-school night. Ella says they play imaginative games together.",
      childIds: ["child-ella"],
      tagIds: ["tag-school", "tag-class", "tag-soccer"]
    },
    {
      id: "friend-noah",
      name: "Noah Patel",
      notes: "Lives nearby and often joins weekend playdates.",
      childIds: ["child-ella", "child-max"],
      tagIds: ["tag-school", "tag-neighborhood", "tag-carpool"]
    },
    {
      id: "friend-lucas",
      name: "Lucas Garcia",
      notes: "Summer camp friend who now overlaps with soccer.",
      childIds: ["child-max"],
      tagIds: ["tag-soccer", "tag-birthday"]
    },
    {
      id: "friend-ava",
      name: "Ava Lee",
      notes: "Ballet friend. Parent details still unknown.",
      childIds: ["child-ella"],
      tagIds: ["tag-ballet"]
    }
  ],
  parentLinks: [
    {
      id: "parent-zoe-dad",
      friendId: "friend-zoe",
      role: "dad",
      contactRefId: "contact-chris",
      displayName: "Chris Kim",
      notes: "Usually handles pickup on Tuesdays.",
      status: "linked"
    },
    {
      id: "parent-noah-mom",
      friendId: "friend-noah",
      role: "mom",
      contactRefId: "contact-maya",
      displayName: "Maya Patel",
      notes: "Lives three houses down.",
      householdGroupId: "patel-household",
      status: "linked"
    },
    {
      id: "parent-lucas-mom",
      friendId: "friend-lucas",
      role: "mom",
      contactRefId: "contact-elena",
      displayName: "Elena Garcia",
      notes: "Planning a joint birthday party.",
      status: "linked"
    },
    {
      id: "parent-ava-unknown",
      friendId: "friend-ava",
      role: "other",
      displayName: "Ava's parent",
      notes: "Need to ask at Saturday ballet.",
      status: "placeholder"
    }
  ]
};
