const fs = require("node:fs");
const path = require("node:path");

const seedPath = path.join(__dirname, "..", "src", "data", "seed.ts");
const seed = fs.readFileSync(seedPath, "utf8");

const expectedGroups = {
  daycare: 4,
  kindergarten: 8,
  "kindergarten-aftercare": 2,
  aftercare: 5,
  "first-grade": 8,
  "first-grade-aftercare": 2,
  "second-grade": 7,
  "second-grade-aftercare": 1
};

const failures = [];

for (const [key, expectedCount] of Object.entries(expectedGroups)) {
  const pattern = new RegExp(`key: "${key}",\\s+names: \\[(.*?)\\]`, "s");
  const match = seed.match(pattern);
  if (!match) {
    failures.push(`Missing Ella friend group "${key}"`);
    continue;
  }

  const actualCount = [...match[1].matchAll(/"[^"]+"/g)].length;
  if (actualCount !== expectedCount) {
    failures.push(`Expected ${expectedCount} friends for "${key}", found ${actualCount}`);
  }
}

if (!seed.includes('childIds: ["child-ella", "child-max"]')) {
  failures.push("Expected at least one shared Ella/Max friend in seed data");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Seed data sanity checks passed.");
