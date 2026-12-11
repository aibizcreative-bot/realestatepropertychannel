# Firestore Security Specification (Phase 0)

## Data Invariants
1. Users cannot self-assign `super_admin` role or set `isSuspended: true` during account creation or profile updates.
2. Only verified `super_admin` accounts (bootstrapped via `aibiz.creative@gmail.com` with `email_verified == true` or explicit `users/{uid}.role == 'super_admin'`) can approve/reject/feature properties, moderate community posts, suspend users, update `platformSettings`, or read `auditLogs`.
3. Only authenticated `agent`, `developer`, or `super_admin` accounts can publish `properties`, `propertyVideos`, `virtualTours`, and `liveSessions`, and `ownerId`/`uploaderId`/`createdBy`/`hostId` must equal `request.auth.uid`.
4. `users/{userId}` contains PII (`email`, `mobile`) and is strictly readable only by `request.auth.uid == userId` or `isAdmin()`.
5. `leads/{leadId}` contains buyer PII (`email`, `mobile`) and requires `consentGiven == true` on create; reads and updates are strictly scoped to `assignedAgentId == request.auth.uid`, `buyerUserId == request.auth.uid`, or `isAdmin()`.
6. `messages/{messageId}` is strictly readable only by `senderId == request.auth.uid` or `recipientId == request.auth.uid`.
7. `notifications/{notificationId}` is strictly readable/updatable by `userId == request.auth.uid`, and creatable by authenticated users (or admins) for valid workflows.
8. Every document ID variable on single-doc paths is guarded by `isValidId()`, every string enforces `.size()` bounds, and timestamps enforce `request.time`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Privilege Escalation**: Creating `/users/attacker` with `{ role: "super_admin", isSuspended: false }`.
2. **Role Tampering on Update**: Updating `/users/user1` to change `{ role: "super_admin" }` or `{ isSuspended: false }`.
3. **Email Spoofing Admin**: Calling admin-only endpoints with `email: "aibiz.creative@gmail.com"` when `email_verified == false`.
4. **PII Scraping Users**: Listing `/users` as an authenticated non-admin buyer.
5. **PII Scraping Leads**: Listing `/leads` without a matching `assignedAgentId` or `buyerUserId` filter.
6. **Consent Bypass**: Creating `/leads/lead1` with `{ consentGiven: false }` or missing `consentGiven`.
7. **Buyer Publishing Property**: Creating `/properties/prop1` as a user whose role is `'buyer'`.
8. **Shadow Status Approval**: Creating `/properties/prop1` as an agent with `{ status: "published", isFeatured: true }` instead of `'pending_approval'`/`'draft'`.
9. **ID Poisoning**: Creating `/favorites/<2000-char-id>` to bypass path length bounds.
10. **Cross-User Message Eavesdrop**: Reading `/messages/msg1` where neither `senderId` nor `recipientId` matches `request.auth.uid`.
11. **Immutable Owner Tampering**: Updating `/properties/prop1` to change `ownerId` or `createdAt`.
12. **Terminal State Bypass**: Updating a `'closed_won'` lead as an agent without admin override, or writing a 1MB string into `title`.
