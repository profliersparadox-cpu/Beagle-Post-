/**
 * Dirty Dozen adversarial payload test specifications for firestore.rules.
 * Each payload asserts PERMISSION_DENIED against the Eight Pillars ruleset.
 */
export const dirtyDozenPayloads = [
  {
    name: '1. Identity Spoofing on Book Create',
    path: '/books/book_spoof',
    auth: { uid: 'attacker', email_verified: true },
    payload: { ownerId: 'victim_uid', honoreeName: 'Charlie' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified Email Write',
    path: '/books/book_unverified',
    auth: { uid: 'u1', email_verified: false },
    payload: { ownerId: 'u1', honoreeName: 'Lucy' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Shadow Field Injection on Note',
    path: '/books/b1/notes/n1',
    auth: { uid: 'u1', email_verified: true },
    payload: { isAdmin: true, title: 'Hack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Path ID Poisoning',
    path: '/books/invalid$id!bad/notes/n1',
    auth: { uid: 'u1', email_verified: true },
    payload: { title: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Orphaned Note Write',
    path: '/books/missing_book/notes/n1',
    auth: { uid: 'u1', email_verified: true },
    payload: { bookId: 'missing_book', authorId: 'u1', title: 'Orphan' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Guest Pin Hijack',
    path: '/books/b1/notes/guest_note',
    auth: { uid: 'guest', email_verified: true },
    payload: { isPinned: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Timestamp Forgery',
    path: '/books/b1/notes/n2',
    auth: { uid: 'u1', email_verified: true },
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Immutable ownerId Mutation',
    path: '/books/b1',
    auth: { uid: 'u1', email_verified: true },
    payload: { ownerId: 'another_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. XSS javascript: URL in Link Attachment',
    path: '/books/b1/notes/n1/attachments/a1',
    auth: { uid: 'u1', email_verified: true },
    payload: { kind: 'link', externalUrl: 'javascript:alert(1)', dataUrl: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. SVG Data URL Injection',
    path: '/books/b1/notes/n1/attachments/a2',
    auth: { uid: 'u1', email_verified: true },
    payload: { kind: 'image', dataUrl: 'data:image/svg+xml;base64,PHN2Zz4=', externalUrl: '' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Oversized Note Body',
    path: '/books/b1/notes/n3',
    auth: { uid: 'u1', email_verified: true },
    payload: { body: 'a'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unauthorized Blanket Book List',
    path: '/books',
    auth: { uid: 'u1', email_verified: true },
    query: 'unfiltered',
    expected: 'PERMISSION_DENIED',
  },
];
