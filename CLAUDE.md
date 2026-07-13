# KidLinks

## What This App Is

KidLinks is a local-first personal tool for organizing a family's relationship network on one phone. It is not a social network: there are no accounts, servers, sharing, or multi-user identity.

The primary experience is a graph centered on one My Kid at a time. It shows Other Kids through the Contexts that explain their connection, then helps the user find, create, or open that kid's Grownup contact in the phone's Contacts app.

## Domain Language

- **My Kid**: a child in the user's family.
- **Other Kid**: a child outside the user's family who can have one or more Kid Relationships.
- **Kid Relationship**: connects one My Kid to one Other Kid. Its user-controlled level is `acquaintance`, `friend`, or `bestie`; it defaults to `acquaintance` and is never inferred.
- **Context**: a reusable situation explaining a relationship, such as a school year, activity, neighborhood, or carpool.
- **Grownup**: an independent person who may be linked to one or more Other Kids.
- **Grownup Link**: connects an Other Kid to a Grownup. Status is only `placeholder` or `linked`.
- **External Contact Reference**: a pointer to a contact owned by the phone's Contacts app. Phone numbers, email, and contact-card identity stay external.

The older Child/Friend/ParentLink/Tag/ContactRef vocabulary is compatibility-only and belongs in `src/data/legacyMigration.ts`.

## Stack

- React Native + Expo SDK 53, with Expo Router v4
- TypeScript in strict mode, using `@/*` for `src/*`
- AsyncStorage for local persistence, with mock and personal data sources
- D3-Force + React Native SVG for the graph
- Web-first development, while preserving native paths

## Key Commands

```powershell
npm.cmd run web -- --offline
npm.cmd run typecheck
npm.cmd run check:seed
npm.cmd run build:web
```

## Architecture

### Data layer (`src/data/`)

- `store.tsx`: React Context store and CRUD boundary.
- `repository.ts`: AsyncStorage repository. Version 2 keys are current; version 1 keys are migrated on load.
- `legacyMigration.ts`: the one-way compatibility path for persisted version 1 data and backups.
- `seed.ts`: coherent graph-first demo data. Keep it valid with `check:seed`.

### Graph (`src/features/graph/`)

`buildRelationshipGraph` plots Other Kids only for a selected My Kid. The selected My Kid is the viewpoint, Grownups are never graphed, and Other Kid-to-Other Kid relationships are out of scope. Context Clusters are automatic, count-labeled groupings for multiple Other Kids sharing three or more Contexts.

`All My Kids` is an overview for switching and noticing shared Other Kids, not a separate global graph model.

### Contacts (`src/services/contacts/`)

Always use the contacts adapter. KidLinks stores only External Contact References; it may create, open, or resolve a contact through the adapter. Do not copy contact-card identity, phone numbers, or email into KidLinks-owned records.

### UI (`app/` and `src/components/`)

The graph is the primary route. Lists and forms exist to add, edit, and find graph data. Reuse the existing shared components and theme tokens before adding new UI primitives.

## Guardrails

- Keep KidLinks local-first and personal to the phone user.
- Do not infer Kid Relationship Level from Context overlap or cluster membership.
- Do not add manual cluster naming or detailed Grownup roles for the MVP.
- Keep compatibility code isolated to migration paths.
- There is no test framework. Verify with typecheck, seed checks, web export, and `docs/manual-qa.md`.
- Do not force dependency upgrades; Expo SDK pins are intentional.
