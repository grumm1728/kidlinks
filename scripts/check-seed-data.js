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
      failures.push(`Missing ${label} friend group "${key}"`);
      continue;
    }

    const actualCount = [...match[1].matchAll(/"[^"]+"/g)].length;
    if (actualCount !== expectedCount) {
      failures.push(`Expected ${expectedCount} friends for ${label} "${key}", found ${actualCount}`);
    }
  }
};

checkGroups("Ella", getSection("const ellaFriendGroups", "const ellaFriends"), expectedEllaGroups);
checkGroups("Ivy", getSection("const ivyFriendGroups", "const ivyFriends"), expectedIvyGroups);

if (!seed.includes('childIds: ["child-ella", "child-max"]')) {
  failures.push("Expected at least one shared Ella/Max friend in seed data");
}

if (!seed.includes('{ id: "child-ivy", name: "Ivy", school: "Lincoln Elementary" }')) {
  failures.push("Expected Ivy to be present as the third child");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Seed data sanity checks passed.");
