import type { AppData, Friend, ParentLink, Tag } from "@/types/models";

const tags: Tag[] = [
  { id: "tag-daycare", name: "Daycare", category: "other" },
  { id: "tag-aftercare", name: "Aftercare", category: "activity" },
  { id: "tag-ella-kindergarten", name: "Kindergarten", category: "class", childId: "child-ella", schoolYear: "2023-2024" },
  { id: "tag-ella-first-grade", name: "First Grade", category: "class", childId: "child-ella", schoolYear: "2024-2025" },
  { id: "tag-ella-second-grade", name: "Second Grade", category: "class", childId: "child-ella", schoolYear: "2025-2026" },
  { id: "tag-ivy-kindergarten", name: "Kindergarten", category: "class", childId: "child-ivy", schoolYear: "2023-2024" },
  { id: "tag-ivy-first-grade", name: "First Grade", category: "class", childId: "child-ivy", schoolYear: "2024-2025" },
  { id: "tag-ivy-second-grade", name: "Second Grade", category: "class", childId: "child-ivy", schoolYear: "2025-2026" },
  { id: "tag-soccer", name: "Spring Soccer", category: "sport" },
  { id: "tag-ballet", name: "Ballet", category: "activity" },
  { id: "tag-carpool", name: "Friday Carpool", category: "carpool" },
  { id: "tag-neighborhood", name: "Maple Street", category: "neighborhood" },
  { id: "tag-birthday", name: "June Birthdays", category: "birthday" }
];

const ellaFriendGroups: Array<{
  key: string;
  names: string[];
  tagIds: string[];
  note: string;
}> = [
  {
    key: "daycare",
    names: ["Avery Stone", "Mia Brooks", "Leo Nguyen", "Sofia Reed"],
    tagIds: ["tag-daycare"],
    note: "Daycare friend from before Lincoln Elementary."
  },
  {
    key: "kindergarten",
    names: ["Zoe Kim", "Noah Patel", "Emma Wilson", "Liam Chen", "Harper Davis", "Ethan Moore", "Isabella Cruz", "Mason Clark"],
    tagIds: ["tag-ella-kindergarten"],
    note: "Kindergarten friend at Lincoln Elementary."
  },
  {
    key: "kindergarten-aftercare",
    names: ["Grace Young", "Henry Adams"],
    tagIds: ["tag-ella-kindergarten", "tag-aftercare"],
    note: "Kindergarten friend who also overlapped with aftercare."
  },
  {
    key: "aftercare",
    names: ["Ruby Rivera", "Jack Turner", "Chloe Bennett", "Owen Price", "Nora Hayes"],
    tagIds: ["tag-aftercare"],
    note: "Additional aftercare friend."
  },
  {
    key: "first-grade",
    names: ["Amelia Foster", "Benjamin Hill", "Lily Ward", "Caleb Ross", "Aria Coleman", "Wyatt Morgan", "Ella Murphy", "Julian Bell"],
    tagIds: ["tag-ella-first-grade"],
    note: "New first grade friend."
  },
  {
    key: "first-grade-aftercare",
    names: ["Violet Cox", "Miles Perry"],
    tagIds: ["tag-ella-first-grade", "tag-aftercare"],
    note: "New first grade friend who also overlapped with aftercare."
  },
  {
    key: "second-grade",
    names: ["Samantha Long", "Theo Bryant", "Hannah Cooper", "Nathan Bailey", "Claire Hughes", "Eli Watson", "Audrey Flores"],
    tagIds: ["tag-ella-second-grade"],
    note: "New second grade friend."
  },
  {
    key: "second-grade-aftercare",
    names: ["Finn Simmons"],
    tagIds: ["tag-ella-second-grade", "tag-aftercare"],
    note: "New second grade friend who also overlapped with aftercare."
  }
];

const ellaFriends: Friend[] = ellaFriendGroups.flatMap((group) =>
  group.names.map((name, index) => ({
    id: `friend-ella-${group.key}-${index + 1}`,
    name,
    notes: group.note,
    childIds: ["child-ella"],
    tagIds: group.tagIds
  }))
);

const maxFriends: Friend[] = [
  {
    id: "friend-max-lucas",
    name: "Lucas Garcia",
    notes: "Max knows Lucas from soccer and birthday parties.",
    childIds: ["child-max"],
    tagIds: ["tag-soccer", "tag-birthday"]
  },
  {
    id: "friend-max-noah",
    name: "Noah Patel",
    notes: "Shared friend who overlaps with Ella and Max through the neighborhood.",
    childIds: ["child-ella", "child-max"],
    tagIds: ["tag-ella-kindergarten", "tag-neighborhood", "tag-carpool"]
  }
];

const ivyFriendGroups: Array<{
  key: string;
  names: string[];
  tagIds: string[];
  note: string;
}> = [
  {
    key: "daycare",
    names: ["Ada Pierce", "Beau Wallace", "Cora Nguyen", "Dylan Hart", "Evie Ramos", "Felix Gray", "Gemma Brooks", "Hugo Lane", "Iris Walsh"],
    tagIds: ["tag-daycare"],
    note: "Daycare friend from before Lincoln Elementary."
  },
  {
    key: "daycare-kindergarten-first-grade",
    names: ["June Park"],
    tagIds: ["tag-daycare", "tag-ivy-kindergarten", "tag-ivy-first-grade"],
    note: "Daycare friend who also came to Lincoln Elementary for the looping K/1 group."
  },
  {
    key: "kindergarten-first-grade",
    names: ["Kai Morgan", "Lena Ortiz", "Milo Reed", "Nina Shah", "Omar Blake"],
    tagIds: ["tag-ivy-kindergarten", "tag-ivy-first-grade"],
    note: "Looping Kindergarten and first grade classmate."
  },
  {
    key: "kindergarten-first-grade-aftercare",
    names: ["Piper Chen", "Quinn Foster", "Remy Cole"],
    tagIds: ["tag-ivy-kindergarten", "tag-ivy-first-grade", "tag-aftercare"],
    note: "Looping K/1 classmate who also overlapped in aftercare."
  },
  {
    key: "kindergarten",
    names: ["Sage Miller"],
    tagIds: ["tag-ivy-kindergarten"],
    note: "Kindergarten classmate from the non-looping edge of the group."
  },
  {
    key: "first-grade",
    names: ["Theo James"],
    tagIds: ["tag-ivy-first-grade"],
    note: "First grade classmate from the non-looping edge of the group."
  },
  {
    key: "aftercare",
    names: ["Uma Flores", "Vera Bennett", "Wesley Price", "Xander Hayes"],
    tagIds: ["tag-aftercare"],
    note: "Aftercare friend from another teacher group."
  },
  {
    key: "second-grade",
    names: ["Yara Simmons", "Zane Murphy", "Alice Grant", "Bennett Cruz", "Clara Bell", "Dean Ross", "Elsie Ward"],
    tagIds: ["tag-ivy-second-grade"],
    note: "Second grade classmate from a mostly distinct class group."
  },
  {
    key: "second-grade-aftercare",
    names: ["Finnley Moore", "Greta Long"],
    tagIds: ["tag-ivy-second-grade", "tag-aftercare"],
    note: "Second grade friend who also overlapped with aftercare."
  },
  {
    key: "ballet",
    names: ["Hazel Stone", "Luca Rivera"],
    tagIds: ["tag-ballet"],
    note: "Ballet friend from another school."
  }
];

const ivyFriends: Friend[] = ivyFriendGroups.flatMap((group) =>
  group.names.map((name, index) => ({
    id: `friend-ivy-${group.key}-${index + 1}`,
    name,
    notes: group.note,
    childIds: ["child-ivy"],
    tagIds: group.tagIds
  }))
);

const parentLinks: ParentLink[] = [
  {
    id: "parent-ella-kindergarten-1-dad",
    friendId: "friend-ella-kindergarten-1",
    role: "dad",
    contactRefId: "contact-chris",
    displayName: "Chris Kim",
    notes: "Usually handles pickup on Tuesdays.",
    status: "linked"
  },
  {
    id: "parent-max-noah-mom",
    friendId: "friend-max-noah",
    role: "mom",
    contactRefId: "contact-maya",
    displayName: "Maya Patel",
    notes: "Lives three houses down.",
    householdGroupId: "patel-household",
    status: "linked"
  },
  {
    id: "parent-max-lucas-mom",
    friendId: "friend-max-lucas",
    role: "mom",
    contactRefId: "contact-elena",
    displayName: "Elena Garcia",
    notes: "Planning a joint birthday party.",
    status: "linked"
  },
  {
    id: "parent-ella-aftercare-1-unknown",
    friendId: "friend-ella-aftercare-1",
    role: "other",
    displayName: "Ruby's grownup",
    notes: "Need to ask at aftercare pickup.",
    status: "placeholder"
  }
];

export const seedData: AppData = {
  children: [
    { id: "child-ella", name: "Ella", nickname: "Ellie", school: "Lincoln Elementary" },
    { id: "child-max", name: "Max", school: "Lincoln Elementary" },
    { id: "child-ivy", name: "Ivy", school: "Lincoln Elementary" }
  ],
  tags,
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
    }
  ],
  friends: [...ellaFriends, ...maxFriends, ...ivyFriends],
  parentLinks
};
