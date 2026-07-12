# KidLinks Redesign Plan

KidLinks should move from the current MVP record shape toward the graph-first model captured in `CONTEXT.md` and `docs/adr/`. The redesign should preserve the value of the existing graph while removing product concepts that no longer fit.

## Slice 1: Target Domain Types

Introduce target model types without changing screens yet:

- `MyKid`
- `OtherKid`
- `Grownup`
- `KidRelationship`
- `GrownupLink`
- `Context`
- `ExternalContactReference`

Map the current MVP concepts into those types:

- `Child` becomes `MyKid`
- `Friend` becomes `OtherKid` plus one or more `KidRelationship`s
- `ParentLink` becomes `Grownup` plus `GrownupLink`
- `ContactRef` becomes `ExternalContactReference`
- `Tag` becomes `Context`

Keep `KidRelationshipLevel` as a user-controlled secondary field that defaults to `acquaintance`; do not infer it from shared Contexts.

## Slice 2: Graph Data Model

Build the graph from one selected `MyKid` at a time:

- Plot `OtherKid` nodes only.
- Do not plot the selected `MyKid`.
- Do not plot `Grownup` nodes.
- Do not model or draw `OtherKid` to `OtherKid` relationships.
- Use reusable `Context`s to position and group `OtherKid`s.
- Compute automatic `ContextCluster`s for readable multi-context groupings, with labels like `3+ contexts`.

Keep `All My Kids` as an overview mode for switching and noticing shared `OtherKid`s, not as a separate global graph model.

## Slice 3: Other Kid Detail

Make the graph tap path answer: "Who is this kid, why do they matter to my kid, and how do I contact their grownup?"

The detail view should show:

- `OtherKid` name and light notes
- Shared `Context`s for the selected `MyKid`
- Optional `KidRelationshipLevel`
- `GrownupLink`s
- `ExternalContactReference` actions to open, create, or link the phone contact

Grownup role detail is intentionally out of scope for the MVP; the important concept is "that kid's grownup."

## Slice 4: Contact Boundary

Keep KidLinks focused on relationship memory:

- KidLinks owns people, relationships, Contexts, Notes, and references to phone contacts.
- The phone contacts app owns phone numbers, email addresses, and contact-card identity.
- Missing or stale external contacts should be handled as reference health, not as `GrownupLink` status.

## Slice 5: UI Cleanup

Redesign around the graph-first workflow rather than preserving every current CRUD surface:

- Make the My Kid context graph the primary value surface.
- Keep lists/forms only where they help create, edit, or find graph data.
- Replace "tag" language with "context" language.
- Replace "parent" language with "grownup" language.
- Avoid introducing social-network concepts: accounts, shared profiles, friend requests, or multi-user identity.

## Verification

For each slice, preserve or update manual QA around:

- Creating My Kids, Other Kids, Contexts, and Grownup Links
- Seeing Other Kids appear in the selected My Kid graph
- Seeing multi-context clusters appear when data calls for them
- Opening Other Kid Detail from the graph
- Opening, creating, or linking a grownup's phone contact
