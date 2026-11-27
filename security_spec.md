# Security Specification — NTACE NTACE Firestore Rules

## 1. Data Invariants
1. A `/users/{userId}` document may only be read, created, or updated by its verified owner (`request.auth.uid == userId`) or the verified studio admin (`angelaelvora90@gmail.com`).
2. An `/orders/{orderId}` document must belong to a valid authenticated owner (`userId == request.auth.uid`), cannot reassign `userId` or `createdAt` on update, and cannot transition out of terminal state `delivered` unless updated by the verified studio admin.
3. A `/notifications/{notifId}` document may only be read by its owner (`resource.data.userId == request.auth.uid`) or admin, and clients may only toggle `isRead` and `updatedAt` on their own notifications.
4. All document IDs must pass `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) and all timestamps must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/uid_1` -> `PERMISSION_DENIED`
2. Unverified email (`email_verified: false`) attempting create on `/users/uid_1` -> `PERMISSION_DENIED`
3. Shadow field injection (`{ isAdmin: true }`) on `/users/uid_1` -> `PERMISSION_DENIED`
4. Identity spoofing (`{ uid: "other_uid" }`) on `/users/uid_1` -> `PERMISSION_DENIED`
5. Non-owner reading `/users/uid_2` PII -> `PERMISSION_DENIED`
6. Spoofed admin email with `email_verified: false` -> `PERMISSION_DENIED`
7. Oversized ID (> 128 chars) or path-unsafe ID on `/orders/bad$id` -> `PERMISSION_DENIED`
8. Blanket `list` query on `/orders` without `userId == request.auth.uid` filter -> `PERMISSION_DENIED`
9. Client forging `createdAt` timestamp != `request.time` on `/orders/NTC-1` -> `PERMISSION_DENIED`
10. Client mutating `totalAmountXaf` or `userId` on `/orders/NTC-1` update -> `PERMISSION_DENIED`
11. Client updating `/orders/NTC-1` after terminal status `delivered` -> `PERMISSION_DENIED`
12. Client mutating `title` or `body` on `/notifications/n1` update -> `PERMISSION_DENIED`
