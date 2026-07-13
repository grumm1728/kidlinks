# KidLinks Manual QA

Use the browser phone preview at `http://localhost:8081/`.

## Core Workflows

- Confirm the app opens on the Graph tab and All My Kids remains available as an overview.
- Select one My Kid and confirm only Other Kids are plotted: the selected My Kid and all Grownups stay off the graph.
- Tap an Other Kid node and confirm Other Kid Detail opens with the selected My Kid's Contexts and Kid Relationship Level.
- Confirm changing Kid Relationship Level never changes when Contexts are added or removed.
- Select Ivy and confirm the three K/1/aftercare Other Kids form an automatic `3+ contexts` cluster.
- Add enough disjoint multi-Context data for two groups and confirm the graph renders two separate count-labeled clusters.
- Add, edit, and revisit a My Kid.
- Add and edit an Other Kid, linking one or more My Kids and reusable Contexts.
- Edit an Other Kid shared by two My Kids and confirm each Kid Relationship keeps its own Context selection after saving.
- Open an edit route directly and confirm stored values are present after local data finishes loading.
- Select Max and confirm single-person Contexts such as Spring Soccer and June Birthdays still position and label the related Other Kid.
- Add a placeholder Grownup from Other Kid Detail, then create a phone contact from the Grownup Link.
- Link a Grownup to an existing Contacts entry and confirm open, phone, and email actions read from the Contacts adapter.
- Confirm a linked Grownup's contact-card name is resolved from Contacts rather than copied into KidLinks data.
- Refresh contact references and confirm a missing entry changes External Contact Reference health without changing Grownup Link Status.
- Confirm Browse search reflects My Kid, Other Kid, Context, note, and school edits.
- Confirm Needs Attention filters by My Kid and Context and uses External Contact Reference health.
- Confirm Settings can add a Context, edit it, and delete only unused Contexts.
- Import a version 1 backup and confirm it opens in the new domain shape.
- Confirm exported version 2 data contains External Contact References but no copied phone numbers or email addresses.
- Confirm Reset Sample Data restores the demo set.

## Preview Checks

- Confirm the app is framed in the generic phone shell on web.
- Confirm compact list text does not overflow in the phone viewport.
- Confirm Graph pan/zoom stays bounded, nodes remain tappable, and the bottom selector remains visible.
