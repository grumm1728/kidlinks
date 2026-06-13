# KidLinks — CLAUDE.md

## What This App Is

KidLinks is a **local-first parent tool** for viewing and organizing contact information for the parents of their children's friends. It is not a social network. There is no server, no accounts, no sharing. Parents use it to keep track of "who is Maya's mom and how do I reach her?" — the kind of quiet organizational knowledge that otherwise lives in scattered texts and mental notes.

Core concept: a **Child** has **Friends**; each Friend has one or more **ParentLinks** (a parent/guardian with contact info). Parents can tag friends, add notes, and visualize their network.

## Stack

- **React Native + Expo SDK 53** (file-based routing via Expo Router v4)
- **TypeScript** (strict mode, path alias `@/*` → `src/*`)
- **AsyncStorage** — sole persistence layer; no SQLite, no server, no auth
- **D3-Force + React Native SVG** — graph visualization tab
- **Web-first dev** — `npm run web` opens the browser preview; native is preserved but secondary

## Key Commands

```bash
npm run web          # Start web dev server (primary dev target)
npm run typecheck    # TypeScript check (runs in CI)
npm run check:seed   # Validate seed data integrity
npm run build:web    # Export static web build (deployed to GitHub Pages)
```

CI runs `typecheck` + `check:seed` + `build:web` on every push via `.github/workflows/pages.yml`.

## Architecture

### Data layer (`src/data/`)

- **`store.tsx`** — React Context store; single source of truth; all CRUD lives here
- **`repository.ts`** — `LocalRelationshipRepository` using AsyncStorage with two named data sources: `"mock"` (seed data) and `"personal"` (user's real data). Keys: `kidlinks-mock-data-v1`, `kidlinks-personal-data-v1`, `kidlinks-settings-v1`
- **`seed.ts`** — Realistic demo data: 3 children (Ella, Max, Ivy), 50+ friends, full ParentLink/ContactRef records

### Domain models (`src/types/models.ts`)

```
Child          { id, name, nickname, school }
Friend         { id, name, notes, childIds[], tagIds[] }
ParentLink     { id, friendId, role, contactRefId, displayName, phone, email, notes, householdGroupId, status }
ContactRef     { id, source, externalIdentifier, fullName, phoneNumbers[], emails[], imageUri, lastSyncedAt }
Tag            { id, name, childId?, schoolYear? }
AppData        { children, friends, parentLinks, contactRefs, tags }
```

### Contacts adapter (`src/services/contacts/`)

A seam for future Apple Contacts integration. Today only `mockContactsAdapter` is used. Do not couple app logic directly to native contact APIs — go through this adapter layer.

### Routing (`app/`)

Expo Router file-based routes:
- `(tabs)/` — Home, Browse, Graph, Settings tabs
- `kids/`, `friends/`, `parents/`, `tags/` — add/edit forms
- `[id].tsx` variants — detail pages

### Components (`src/components/`)

Shared UI: `Screen`, `EntityRow`, `CompactRows`, `SectionCard`, `FormField`, `Chip`, `SearchInput`, `EmptyState`, `TagMarkers`, `KidLinksButton`, `LoadingView`.

Use these before reaching for new primitives.

### Theme (`src/theme/`)

`colors.ts`, `spacing.ts`, `familyColors.ts` — use these tokens; don't hardcode colors or spacing values.

## What to Keep in Mind

- **Local-first**: all state is in AsyncStorage. There is no API to call, no auth token to manage.
- **No test framework**: correctness is validated via TypeScript + `check:seed` + manual QA (`docs/manual-qa.md`). Don't add Jest without a conversation about it.
- **No `npm audit fix --force`**: Expo SDK pins are intentional; forced upgrades break the build.
- **Mock data is not just placeholder**: the seed data in `seed.ts` is the primary demo experience and must stay coherent (validated by `check:seed`).
- **Native path is preserved**: avoid web-only APIs that would break iOS/Android builds.
- **Deferred intentionally**: SQLite migration, real Apple Contacts sync, and Apple Contacts Notes access are known future work — don't add them unless the task specifically calls for it.
