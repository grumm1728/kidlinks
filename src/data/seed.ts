import type { AppData, Friend, ParentLink, Tag } from "@/types/models";

const tags: Tag[] = [
  { id: "tag-school", name: "Lincoln Elementary", category: "school" },
  { id: "tag-daycare", name: "Daycare", category: "other" },
  { id: "tag-kindergarten", name: "Kindergarten", category: "class" },
  { id: "tag-aftercare", name: "Aftercare", category: "activity" },
  { id: "tag-first-grade", name: "First Grade", category: "class" },
  { id: "tag-second-grade", name: "Second Grade", category: "class" },
  { id: "tag-soccer", name: "Spring Soccer", category: "sport" },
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
    tagIds: ["tag-kindergarten", "tag-school"],
    note: "Kindergarten friend at Lincoln Elementary."
  },
  {
    key: "kindergarten-aftercare",
    names: ["Grace Young", "Henry Adams"],
    tagIds: ["tag-kindergarten", "tag-aftercare", "tag-school"],
    note: "Kindergarten friend who also overlapped with aftercare."
  },
  {
    key: "aftercare",
    names: ["Ruby Rivera", "Jack Turner", "Chloe Bennett", "Owen Price", "Nora Hayes"],
    tagIds: ["tag-aftercare", "tag-school"],
    note: "Additional aftercare friend."
  },
  {
    key: "first-grade",
    names: ["Amelia Foster", "Benjamin Hill", "Lily Ward", "Caleb Ross", "Aria Coleman", "Wyatt Morgan", "Ella Murphy", "Julian Bell"],
    tagIds: ["tag-first-grade", "tag-school"],
    note: "New first grade friend."
  },
  {
    key: "first-grade-aftercare",
    names: ["Violet Cox", "Miles Perry"],
    tagIds: ["tag-first-grade", "tag-aftercare", "tag-school"],
    note: "New first grade friend who also overlapped with aftercare."
  },
  {
    key: "second-grade",
    names: ["Samantha Long", "Theo Bryant", "Hannah Cooper", "Nathan Bailey", "Claire Hughes", "Eli Watson", "Audrey Flores"],
    tagIds: ["tag-second-grade", "tag-school"],
    note: "New second grade friend."
  },
  {
    key: "second-grade-aftercare",
    names: ["Finn Simmons"],
    tagIds: ["tag-second-grade", "tag-aftercare", "tag-school"],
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
    tagIds: ["tag-kindergarten", "tag-neighborhood", "tag-carpool", "tag-school"]
  }
];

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
    { id: "child-max", name: "Max", school: "Lincoln Elementary" }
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
  friends: [...ellaFriends, ...maxFriends],
  parentLinks
};
