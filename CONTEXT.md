# KidLinks

KidLinks helps a parent remember and organize the relationship network around their children: friends, the adults connected to those friends, and the situations where those relationships matter.

## Language

**Grownup Link**:
A relationship record connecting an Other Kid to one of that kid's Grownups for identification, contact, or coordination. KidLinks does not need detailed grownup roles for the MVP.
_Avoid_: Parent Link, parent role, adult contact

**Grownup Link Status**:
A fixed completeness value for a Grownup Link. The allowed statuses are placeholder and linked; missing external contacts are handled by External Contact Reference health, not by the Grownup Link.
_Avoid_: Missing contact, contact status

**Friend**:
Relationship language for how a My Kid relates to an Other Kid. Friend should not be used as the canonical term for the Other Kid person.
_Avoid_: Classmate, peer, kid contact

**My Kid**:
A child in the User's family whose relationship network KidLinks is organizing. My Kid profile details should stay light: name, optional nickname, and maybe current school as a convenience field. Historical or relationship-explaining details belong in Contexts and relationships.
_Avoid_: Child, student, owner child

**Other Kid**:
A child outside the User's family who may have a relationship with one or more My Kids. Other Kid profile details should stay light; relationship-specific details belong on Kid Relationships, Grownup Links, and Contexts.
_Avoid_: Friend, classmate, peer, kid contact

**User**:
The person using KidLinks on their own phone to organize their family's relationship network. User is implicit for the MVP; KidLinks is not a multi-user social network.
_Avoid_: Parent, account owner

**Grownup**:
An adult outside the User's family who may be related to one or more Other Kids or useful for coordination. A Grownup is independent from any single Grownup Link and may reference an external contact entry.
_Avoid_: Parent, adult contact, guardian

**External Contact Reference**:
A pointer from KidLinks to an address book entry owned by an external contacts app. KidLinks may use this reference to open, read, or create a contact entry, but the address book remains the source of truth for contact details.
_Avoid_: Contact, copied contact, contact record

**Kid Relationship**:
A relationship between a My Kid and an Other Kid, with a level such as acquaintance, friend, or bestie.
_Avoid_: Friend record, classmate record, peer link

**Kid Relationship Level**:
A fixed, user-controlled closeness value for a Kid Relationship. The allowed levels are acquaintance, friend, and bestie; new Kid Relationships default to acquaintance, and KidLinks should not infer stronger levels from Context overlap. Relationship level is a secondary feature, like a highly structured Note.
_Avoid_: Inferred friendship strength, custom friendship type, tag, context

**Context**:
A reusable, canonical situation, setting, or shared circumstance that explains why people in KidLinks are connected, such as a school year, class, activity, neighborhood, carpool, or event. Contexts primarily explain relationships and attach to people only when the context is truly a person attribute; one-off free-text details belong in Notes. Context types may be added later, but are not part of the MVP model.
_Avoid_: Tag, label, group

**Note**:
A user-written memory scoped to the specific person, relationship, or Context it describes. Notes should live where the remembered fact is true, rather than being collected on a single catch-all record.
_Avoid_: Global note, unscoped note

**Relationship Graph**:
The My Kid-centered graph KidLinks uses to show Other Kids plotted by the Contexts that explain their relationship to the selected My Kid. The selected My Kid is the viewpoint and does not need to appear as a plotted node; Grownups are not plotted in the graph, and relationships between Other Kids are out of scope. Data-derived Context Clusters keep the graph readable when an appropriately sized group of Other Kids share many Contexts with the selected My Kid.
_Avoid_: Social graph, tag graph, peer graph

**All My Kids Graph**:
An overview graph mode that helps the User switch between My Kids and notice Other Kids shared across the family. It is a convenience overlay; the core Relationship Graph remains centered on one My Kid at a time.
_Avoid_: Family social graph, global graph

**Context Cluster**:
A data-derived grouping of Other Kids who share many Contexts with the selected My Kid. Context Clusters are automatic, may appear as multiple separate clusters in one graph, reduce visual complexity by avoiding the need to draw every intersection between Contexts, and do not automatically change Kid Relationship Level. MVP labels should describe the number of shared Contexts, such as "3+ contexts", rather than trying to name the cluster.
_Avoid_: Manual cluster, visual overlap, inferred friendship strength

**Other Kid Detail**:
The contact-oriented view opened from an Other Kid in the Relationship Graph. It helps the User understand who the Other Kid is, why they matter to the selected My Kid, and how to find or create the relevant Grownup contact in the phone's contacts app.
_Avoid_: Friend detail, profile page
