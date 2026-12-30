# Security Specification — Sunshine Ayurveda Clinic Firestore Rules

## 1. Data Invariants
1. **Strict PII Isolation:** Patient names, mobile numbers, notes, and dosha summaries live exclusively in `/appointments/{appointmentId}`. Public users can `create` a booking, but can NEVER `get`, `list`, `update`, or `delete` any appointment document.
2. **Double-Booking Atomicity:** Creating `/appointments/{appointmentId}` MUST atomically create `/bookedSlots/{slotKey}` in the same write batch (`existsAfter` + `getAfter` cross-check), and `/bookedSlots/{slotKey}` MUST contain zero PII.
3. **Verified Admin Only:** Only authenticated users with `request.auth.token.email_verified == true` AND either the bootstrapped owner email (`sunshineayurveda04@gmail.com`) or a matching entry in `/adminEmails/{email}` may read/list/update/delete `/appointments`, moderate hidden `/reviews`, or update `/clinicConfig`.
4. **Immutable Creation Timestamps:** `createdAt` MUST equal `request.time` on creation and NEVER change during updates (`incoming().createdAt == existing().createdAt`).
5. **No Shadow Fields:** Every document type validates both `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and `affectedKeys().hasOnly(...)` on update.
6. **Public Notification Read Scoping:** Public visitors can only `get` or `list` `/notifications/{notificationId}` documents where `active == true`; only verified admins can read hidden notices or create/update/delete any notification, and `actionUrl` strictly rejects `javascript:` or insecure `http:` URLs.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/appointments` -> Denied (`isAdmin()` false).
2. Signed-in non-admin user (`random@gmail.com`) calling `get` on `/appointments/{id}` -> Denied (`isAdmin()` false).
3. Spoofed admin token (`sunshineayurveda04@gmail.com` with `email_verified: false`) reading `/appointments` -> Denied (`email_verified == true` required).
4. Public `create` on `/appointments` with `status: "completed"` instead of `"confirmed"` -> Denied.
5. Public `create` on `/appointments` injecting a ghost field `isAdmin: true` -> Denied (`keys().hasOnly()`).
6. Public `create` on `/appointments` without matching `/bookedSlots/{slotKey}` in batch -> Denied (`existsAfter` / `getAfter` check).
7. Public `create` on `/bookedSlots/{slotKey}` containing `name` or `phone` PII -> Denied (`keys().hasOnly()`).
8. Public `delete` on `/bookedSlots/{slotKey}` to unlock another patient's slot -> Denied (`isAdmin()` only).
9. Public `create` on `/appointments` with forged `createdAt` timestamp != `request.time` -> Denied.
10. Public `create` on `/appointments` with 1MB `notes` payload -> Denied (`notes.size() <= 300`).
11. Unauthenticated `update` on `/clinicConfig/main` changing `fee: 0` -> Denied (`isAdmin()` only).
12. Non-owner user creating `/adminEmails/attacker@gmail.com` to escalate privileges -> Denied (`isBootstrappedOwner()` only).
13. Unauthenticated or non-admin `create` or `list` (without `active == true` filter) on `/notifications` -> Denied.
14. Admin `create` on `/notifications` with `actionUrl: "javascript:alert(1)"` -> Denied (`actionUrl.matches(...)`).
