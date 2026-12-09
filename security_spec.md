# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Book Ownership**: Every `/books/{bookId}` document must have an `ownerId` matching `request.auth.uid` on creation, and `ownerId` is immutable afterward. Only verified signed-in users (`email_verified == true`) can create or mutate records.
2. **Master Gate on Subcollections**: Notes (`/books/{bookId}/notes/{noteId}`) and Attachments (`/books/{bookId}/notes/{noteId}/attachments/{attachmentId}`) cannot exist without an existing parent `/books/{bookId}` document (`exists()` / `existsAfter()`).
3. **Identity & Privilege Separation**: Guests viewing a shared public gift (`isPublicGift == true && allowGuestWishes == true`) can create notes (`authorId == request.auth.uid`) and edit/delete only their own notes (excluding `isPinned`, which is owner-only).
4. **PII Isolation**: No email addresses, phone numbers, or physical addresses are stored in `/books`, `/notes`, or `/attachments`.
5. **Payload Bounds & Safe URIs**: All string fields have strict `.size()` limits, `dataUrl` is restricted to safe `data:...;base64,...` formats (never `text/html` or `image/svg+xml`), and `externalUrl` is restricted to `https://` or `http://` prefixes.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Book Create**: `{ ownerId: "victim-uid", ... }` by attacker -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Valid book payload with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Valid note payload plus `{ isAdmin: true }` -> `PERMISSION_DENIED`.
4. **Path ID Poisoning**: Creating `/books/invalid$id!with*badchars` or >128 chars -> `PERMISSION_DENIED`.
5. **Orphaned Note Write**: Writing `/books/nonexistent_book/notes/n1` -> `PERMISSION_DENIED`.
6. **Guest Pin Hijack**: Guest author updates their note with `{ isPinned: true }` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Creating a note with client-chosen `createdAt` in the past -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: Updating a book to change `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **XSS URL Injection**: Attachment with `kind: "link", externalUrl: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
10. **Dangerous SVG/HTML Data URL**: Attachment with `kind: "image", dataUrl: "data:image/svg+xml;base64,..."` -> `PERMISSION_DENIED`.
11. **Denial-of-Wallet Oversized Body**: Note with `body` > 4000 characters or attachment `dataUrl` > 380000 characters -> `PERMISSION_DENIED`.
12. **Unauthorized Blanket List**: Listing `/books` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
