# KidLinks

KidLinks is a phone-local Expo React Native tool for remembering the relationship network around the user's kids and finding the right grownup in the phone's Contacts app.

## What This Build Includes

- A graph-first view centered on one My Kid at a time
- Other Kids positioned by reusable Contexts, with automatic multi-Context clusters
- Kid Relationships with a user-controlled acquaintance, friend, or bestie level
- Other Kid Detail with Grownup Links and contact lookup actions
- Local-first persistence for My Kids, Other Kids, relationships, Contexts, notes, and External Contact References
- A mock Contacts adapter that owns phone numbers, email addresses, and contact-card identity
- A one-way compatibility migration for version 1 persisted data and backups

## Product Boundary

- KidLinks is a personal tool on the user's phone, not a multi-user social network.
- KidLinks stores references to phone contacts rather than duplicating the address book.
- Grownups do not appear in the Relationship Graph.
- The selected My Kid is the viewpoint and does not appear as a node in their graph.
- Relationships between Other Kids are outside the product's scope.

## Run

```bash
npm install
npm run web
```

## Checks

```bash
npm run typecheck
npm run check:seed
```

Manual QA lives in `docs/manual-qa.md`.

## Dependency Notes

Do not use `npm audit fix --force` for routine Expo audit warnings. It can move Expo packages across incompatible SDK versions. Prefer targeted Expo upgrades when the native/runtime stack is ready.

## Native-Later TODOs

- Swap the mock Contacts adapter for a native Apple Contacts implementation
- Add native create, choose, and open-contact handoffs
- Move persistence to Expo SQLite if the local graph needs a relational store
- Detect merged contacts and refine stale-reference health
