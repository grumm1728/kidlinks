import {
  APP_DATA_SCHEMA_VERSION,
  type AppData,
  type Context,
  type KidRelationship,
  type OtherKid
} from "@/types/models";

const contexts: Context[] = [
  { id: "context-daycare", name: "Daycare" },
  { id: "context-aftercare", name: "Aftercare" },
  {
    id: "context-ella-kindergarten",
    name: "Kindergarten",
    scopedMyKidId: "my-kid-ella",
    periodLabel: "2023-2024"
  },
  {
    id: "context-ella-first-grade",
    name: "First Grade",
    scopedMyKidId: "my-kid-ella",
    periodLabel: "2024-2025"
  },
  {
    id: "context-ella-second-grade",
    name: "Second Grade",
    scopedMyKidId: "my-kid-ella",
    periodLabel: "2025-2026"
  },
  {
    id: "context-ivy-kindergarten",
    name: "Kindergarten",
    scopedMyKidId: "my-kid-ivy",
    periodLabel: "2023-2024"
  },
  {
    id: "context-ivy-first-grade",
    name: "First Grade",
    scopedMyKidId: "my-kid-ivy",
    periodLabel: "2024-2025"
  },
  {
    id: "context-ivy-second-grade",
    name: "Second Grade",
    scopedMyKidId: "my-kid-ivy",
    periodLabel: "2025-2026"
  },
  { id: "context-soccer", name: "Spring Soccer" },
  { id: "context-ballet", name: "Ballet" },
  { id: "context-carpool", name: "Friday Carpool" },
  { id: "context-neighborhood", name: "Maple Street" },
  { id: "context-birthday", name: "June Birthdays" }
];

interface OtherKidGroup {
  key: string;
  names: string[];
  contextIds: string[];
  note: string;
}

const ellaGroups: OtherKidGroup[] = [
  {
    key: "daycare",
    names: ["Avery Stone", "Mia Brooks", "Leo Nguyen", "Sofia Reed"],
    contextIds: ["context-daycare"],
    note: "Knew Ella from daycare before Lincoln Elementary."
  },
  {
    key: "kindergarten",
    names: ["Zoe Kim", "Noah Patel", "Emma Wilson", "Liam Chen", "Harper Davis", "Ethan Moore", "Isabella Cruz", "Mason Clark"],
    contextIds: ["context-ella-kindergarten"],
    note: "Knew Ella from kindergarten at Lincoln Elementary."
  },
  {
    key: "kindergarten-aftercare",
    names: ["Grace Young", "Henry Adams"],
    contextIds: ["context-ella-kindergarten", "context-aftercare"],
    note: "Overlapped with Ella in kindergarten and aftercare."
  },
  {
    key: "aftercare",
    names: ["Ruby Rivera", "Jack Turner", "Chloe Bennett", "Owen Price", "Nora Hayes"],
    contextIds: ["context-aftercare"],
    note: "Knew Ella from aftercare."
  },
  {
    key: "first-grade",
    names: ["Amelia Foster", "Benjamin Hill", "Lily Ward", "Caleb Ross", "Aria Coleman", "Wyatt Morgan", "Ella Murphy", "Julian Bell"],
    contextIds: ["context-ella-first-grade"],
    note: "Knew Ella from first grade."
  },
  {
    key: "first-grade-aftercare",
    names: ["Violet Cox", "Miles Perry"],
    contextIds: ["context-ella-first-grade", "context-aftercare"],
    note: "Overlapped with Ella in first grade and aftercare."
  },
  {
    key: "second-grade",
    names: ["Samantha Long", "Theo Bryant", "Hannah Cooper", "Nathan Bailey", "Claire Hughes", "Eli Watson", "Audrey Flores"],
    contextIds: ["context-ella-second-grade"],
    note: "Knew Ella from second grade."
  },
  {
    key: "second-grade-aftercare",
    names: ["Finn Simmons"],
    contextIds: ["context-ella-second-grade", "context-aftercare"],
    note: "Overlapped with Ella in second grade and aftercare."
  }
];

const ivyGroups: OtherKidGroup[] = [
  {
    key: "daycare",
    names: ["Ada Pierce", "Beau Wallace", "Cora Nguyen", "Dylan Hart", "Evie Ramos", "Felix Gray", "Gemma Brooks", "Hugo Lane", "Iris Walsh"],
    contextIds: ["context-daycare"],
    note: "Knew Ivy from daycare before Lincoln Elementary."
  },
  {
    key: "daycare-kindergarten-first-grade",
    names: ["June Park"],
    contextIds: ["context-daycare", "context-ivy-kindergarten", "context-ivy-first-grade"],
    note: "Overlapped with Ivy in daycare and the looping kindergarten/first-grade group."
  },
  {
    key: "kindergarten-first-grade",
    names: ["Kai Morgan", "Lena Ortiz", "Milo Reed", "Nina Shah", "Omar Blake"],
    contextIds: ["context-ivy-kindergarten", "context-ivy-first-grade"],
    note: "Overlapped with Ivy in the looping kindergarten and first-grade class."
  },
  {
    key: "kindergarten-first-grade-aftercare",
    names: ["Piper Chen", "Quinn Foster", "Remy Cole"],
    contextIds: ["context-ivy-kindergarten", "context-ivy-first-grade", "context-aftercare"],
    note: "Overlapped with Ivy in the looping K/1 class and aftercare."
  },
  {
    key: "kindergarten",
    names: ["Sage Miller"],
    contextIds: ["context-ivy-kindergarten"],
    note: "Knew Ivy from kindergarten."
  },
  {
    key: "first-grade",
    names: ["Theo James"],
    contextIds: ["context-ivy-first-grade"],
    note: "Knew Ivy from first grade."
  },
  {
    key: "aftercare",
    names: ["Uma Flores", "Vera Bennett", "Wesley Price", "Xander Hayes"],
    contextIds: ["context-aftercare"],
    note: "Knew Ivy from aftercare."
  },
  {
    key: "second-grade",
    names: ["Yara Simmons", "Zane Murphy", "Alice Grant", "Bennett Cruz", "Clara Bell", "Dean Ross", "Elsie Ward"],
    contextIds: ["context-ivy-second-grade"],
    note: "Knew Ivy from second grade."
  },
  {
    key: "second-grade-aftercare",
    names: ["Finnley Moore", "Greta Long"],
    contextIds: ["context-ivy-second-grade", "context-aftercare"],
    note: "Overlapped with Ivy in second grade and aftercare."
  },
  {
    key: "ballet",
    names: ["Hazel Stone", "Luca Rivera"],
    contextIds: ["context-ballet"],
    note: "Knew Ivy from ballet at another school."
  }
];

const buildGroupRecords = (myKidId: string, prefix: string, groups: OtherKidGroup[]) => {
  const otherKids: OtherKid[] = [];
  const relationships: KidRelationship[] = [];

  groups.forEach((group) => {
    group.names.forEach((name, index) => {
      const otherKidId = `other-kid-${prefix}-${group.key}-${index + 1}`;
      otherKids.push({ id: otherKidId, name, notes: group.note });
      relationships.push({
        id: `relationship-${myKidId}-${otherKidId}`,
        myKidId,
        otherKidId,
        contextIds: group.contextIds,
        level: "acquaintance"
      });
    });
  });

  return { otherKids, relationships };
};

const ella = buildGroupRecords("my-kid-ella", "ella", ellaGroups);
const ivy = buildGroupRecords("my-kid-ivy", "ivy", ivyGroups);

const maxOtherKids: OtherKid[] = [
  {
    id: "other-kid-max-lucas",
    name: "Lucas Garcia",
    notes: "Max knows Lucas from soccer and birthday parties."
  },
  {
    id: "other-kid-shared-noah",
    name: "Noah Patel",
    notes: "Ella and Max both know Noah through school and the neighborhood."
  }
];

const maxRelationships: KidRelationship[] = [
  {
    id: "relationship-my-kid-max-other-kid-max-lucas",
    myKidId: "my-kid-max",
    otherKidId: "other-kid-max-lucas",
    contextIds: ["context-soccer", "context-birthday"],
    level: "acquaintance"
  },
  {
    id: "relationship-my-kid-ella-other-kid-shared-noah",
    myKidId: "my-kid-ella",
    otherKidId: "other-kid-shared-noah",
    contextIds: ["context-ella-kindergarten", "context-neighborhood", "context-carpool"],
    level: "acquaintance"
  },
  {
    id: "relationship-my-kid-max-other-kid-shared-noah",
    myKidId: "my-kid-max",
    otherKidId: "other-kid-shared-noah",
    contextIds: ["context-neighborhood", "context-carpool"],
    level: "acquaintance"
  }
];

export const seedData: AppData = {
  schemaVersion: APP_DATA_SCHEMA_VERSION,
  myKids: [
    { id: "my-kid-ella", name: "Ella", nickname: "Ellie", school: "Lincoln Elementary" },
    { id: "my-kid-max", name: "Max", school: "Lincoln Elementary" },
    { id: "my-kid-ivy", name: "Ivy", school: "Lincoln Elementary" }
  ],
  contexts,
  otherKids: [...ella.otherKids, ...maxOtherKids, ...ivy.otherKids],
  kidRelationships: [...ella.relationships, ...maxRelationships, ...ivy.relationships],
  externalContactReferences: [
    {
      id: "external-contact-maya",
      source: "mock",
      externalIdentifier: "mock-contact-1",
      health: "available"
    },
    {
      id: "external-contact-chris",
      source: "mock",
      externalIdentifier: "mock-contact-2",
      health: "available"
    },
    {
      id: "external-contact-elena",
      source: "mock",
      externalIdentifier: "mock-contact-3",
      health: "available"
    }
  ],
  grownups: [
    {
      id: "grownup-chris",
      name: "Chris Kim",
      externalContactReferenceId: "external-contact-chris"
    },
    {
      id: "grownup-maya",
      name: "Maya Patel",
      externalContactReferenceId: "external-contact-maya"
    },
    {
      id: "grownup-elena",
      name: "Elena Garcia",
      externalContactReferenceId: "external-contact-elena"
    },
    { id: "grownup-ruby", name: "Ruby's grownup" }
  ],
  grownupLinks: [
    {
      id: "grownup-link-zoe",
      otherKidId: "other-kid-ella-kindergarten-1",
      grownupId: "grownup-chris",
      notes: "Usually handles pickup on Tuesdays.",
      status: "linked"
    },
    {
      id: "grownup-link-noah",
      otherKidId: "other-kid-shared-noah",
      grownupId: "grownup-maya",
      notes: "Lives three houses down.",
      status: "linked"
    },
    {
      id: "grownup-link-lucas",
      otherKidId: "other-kid-max-lucas",
      grownupId: "grownup-elena",
      notes: "Planning a joint birthday party.",
      status: "linked"
    },
    {
      id: "grownup-link-ruby",
      otherKidId: "other-kid-ella-aftercare-1",
      grownupId: "grownup-ruby",
      notes: "Need to ask at aftercare pickup.",
      status: "placeholder"
    }
  ]
};
