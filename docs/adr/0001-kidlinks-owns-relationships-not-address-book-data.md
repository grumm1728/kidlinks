# KidLinks owns relationships, not address book data

KidLinks stores the family relationship graph: Users, My Kids, Other Kids, Grownups, and the relationships between them. Address book apps remain the source of truth for phone numbers, emails, and contact-card identity; KidLinks stores only an External Contact Reference when a Grownup should link to an address book entry. This avoids duplicating the user's contacts while still allowing KidLinks to create or open contact entries when needed.
