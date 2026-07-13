const fs = require("node:fs");
const path = require("node:path");

const seedPath = path.join(__dirname, "..", "src", "data", "seed.ts");
const seed = fs.readFileSync(seedPath, "utf8");

const expectedEllaGroups = {
  daycare: 4,
  kindergarten: 8,
  "kindergarten-aftercare": 2,
  aftercare: 5,
  "first-grade": 8,
  "first-grade-aftercare": 2,
  "second-grade": 7,
  "second-grade-aftercare": 1
};

const expectedIvyGroups = {
  daycare: 9,
  "daycare-kindergarten-first-grade": 1,
  "kindergarten-first-grade": 5,
  "kindergarten-first-grade-aftercare": 3,
  kindergarten: 1,
  "first-grade": 1,
  aftercare: 4,
  "second-grade": 7,
  "second-grade-aftercare": 2,
  ballet: 2
};

const failures = [];

const getSection = (startMarker, endMarker) => {
  const start = seed.indexOf(startMarker);
  const end = seed.indexOf(endMarker);
  if (start === -1 || end === -1 || end <= start) return "";
  return seed.slice(start, end);
};

const checkGroups = (label, source, expectedGroups) => {
  for (const [key, expectedCount] of Object.entries(expectedGroups)) {
    const pattern = new RegExp(`key: "${key}",\\s+names: \\[(.*?)\\]`, "s");
    const match = source.match(pattern);
    if (!match) {
      failures.push(`Missing ${label} Other Kid group "${key}"`);
      continue;
    }

    const actualCount = [...match[1].matchAll(/"[^"]+"/g)].length;
    if (actualCount !== expectedCount) {
      failures.push(`Expected ${expectedCount} Other Kids for ${label} "${key}", found ${actualCount}`);
    }
  }
};

checkGroups("Ella", getSection("const ellaGroups", "const ivyGroups"), expectedEllaGroups);
checkGroups("Ivy", getSection("const ivyGroups", "const buildGroupRecords"), expectedIvyGroups);

if (
  !seed.includes('id: "relationship-my-kid-ella-other-kid-shared-noah"') ||
  !seed.includes('id: "relationship-my-kid-max-other-kid-shared-noah"')
) {
  failures.push("Expected at least one Other Kid shared by Ella and Max");
}

if (!seed.includes('{ id: "my-kid-ivy", name: "Ivy", school: "Lincoln Elementary" }')) {
  failures.push("Expected Ivy to be present as the third My Kid");
}

if (!seed.includes('level: "acquaintance"')) {
  failures.push("Expected seeded Kid Relationships to default to acquaintance");
}

if (seed.includes("phoneNumbers:") || seed.includes("emails:")) {
  failures.push("App-owned seed data must not contain phone numbers or email addresses");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Seed data sanity checks passed.");
