# KidLinks

KidLinks is a browser-testable Expo React Native MVP for organizing who your kids' friends' parents are.

## What This Build Includes

- Expo Router app that runs on web first and keeps a path to iPhone later
- Local-first persisted data using an app-owned repository
- First-class records for kids, friends, parent links, contacts, and tags
- Mock contacts adapter with a seam for later Apple Contacts integration
- Add child, add friend, add parent flows
- Browse, search, and graph views
- Placeholder parent records for unknown parent details

## Browser-First Notes

- This MVP does **not** use Apple Contacts Notes.
- The app stores its own relationship layer locally.
- The current browser-safe implementation persists through a local repository backed by AsyncStorage.
- Native Apple Contacts access is intentionally deferred behind the `ContactsAdapter` interface.

## Run

```bash
npm install
npm run web
```

## Native-Later TODOs

- Swap the mock contacts adapter for a native Apple Contacts implementation
- Add a proper native "View in Contacts" handoff
- Move persistence to Expo SQLite if you want a more relational local store
- Add contact refresh and relink UX for deleted or merged native contacts
