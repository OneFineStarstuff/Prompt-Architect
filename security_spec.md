# GIEN Supervisory Platform — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Global Default-Deny Safety Net**: Every path not explicitly matched is unconditionally denied (`allow read, write: if false;`).
2. **Verified Authentication & Ownership**: All reads and writes to `/users/{userId}`, `/users/{userId}/audit_logs/{logId}`, and `/users/{userId}/rtee_telemetry/{nodeId}` require `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
3. **Master Gate Relational Sync**: Any operation on subcollections `/users/{userId}/audit_logs/{logId}` or `/users/{userId}/rtee_telemetry/{nodeId}` requires that the parent `/users/{userId}` document exists (`exists(/databases/$(database)/documents/users/$(userId))`).
4. **Strict Validation Blueprints (`isValidAuditLog`, `isValidRteeNodeTelemetry`, & `isValidUser`)**:
   - Enforces exact key sets via `hasAll` and `hasOnly` to block shadow fields.
   - Enforces regex pattern `^[a-zA-Z0-9_\-]+$` and length bounds (`1..128`) on `id`, `nodeId`, and `userId`.
   - Enforces enum membership for `eventType`, `actorRole`, `severity`, `nodeType`, and `attestationStatus`.
   - Enforces string `.size()` bounds on every string field (`targetResource <= 200`, `actionSummary <= 2000`, `pqcSignatureHash <= 128`, `timestampUTC <= 64`, `platform <= 160`, `pcrDigest <= 128`).
   - Enforces numeric bounds on `attestationLatencyMs` (`0 <= val <= 60000`) and `vtpmCoherencePct` (`0 <= val <= 100`).
5. **Temporal & Immutable Field Integrity**:
   - On `create`: `incoming().createdAt == request.time` (for audit logs) and `incoming().updatedAt == request.time` (for RTEE telemetry and user docs).
   - On `update`: Wrapped by `isValidAuditLog(incoming(), userId, logId)` or `isValidRteeNodeTelemetry(incoming(), userId, nodeId)`, restricted via `incoming().diff(existing()).affectedKeys().hasOnly(...)`, enforces immutable `userId` and `nodeId`/`createdAt`, and `incoming().updatedAt == request.time`.
6. **Secure List Queries (Query Enforcer)**: `allow list` on `/users/{userId}/audit_logs/{logId}` and `/users/{userId}/rtee_telemetry/{nodeId}` explicitly checks `existing().userId == request.auth.uid` without any `get()` or `exists()` calls inside `list`.

---

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Unauthenticated Write)**: Attempting to create an audit log or RTEE telemetry record with `auth == null`.
2. **Payload 2 (Unverified Email Spoof)**: Authenticated user with `email_verified: false` attempting to create an audit log or RTEE telemetry doc.
3. **Payload 3 (Cross-User Identity Spoofing)**: User `uid-alice` writing a record where `data.userId == "uid-bob"`.
4. **Payload 4 (Shadow Field Injection)**: Adding an undeclared `"isAdmin": true` ghost field to an audit log or RTEE telemetry payload.
5. **Payload 5 (ID Poisoning / Oversized Path ID)**: Creating a document with a 300-character or special-character `$logId` or `$nodeId` (`"bad/id!@#"`).
6. **Payload 6 (Denial-of-Wallet Oversized String)**: Submitting an `actionSummary` string of 10,000 characters (`> 2000` max) or `platform` > 160 chars.
7. **Payload 7 (Invalid Enum Injection)**: Setting `eventType: "ARBITRARY_ROOT_EXEC"` or `attestationStatus: "BYPASSED"` outside the allowed enum list.
8. **Payload 8 (Forged Client Timestamp)**: Submitting a backdated `createdAt` or `updatedAt` timestamp that does not equal `request.time`.
9. **Payload 9 (Orphaned Subcollection Write)**: Attempting to create `/users/{userId}/rtee_telemetry/{nodeId}` when parent `/users/{userId}` does not exist.
10. **Payload 10 (Immutable Field Tampering on Update)**: Attempting to mutate `actionSummary`, `pqcSignatureHash`, or `nodeId` during an `update` operation.
11. **Payload 11 (Terminal State Bypass / Out-of-Bounds Telemetry)**: Attempting to update an already acknowledged audit log or write `vtpmCoherencePct: 150`.
12. **Payload 12 (Unauthorized Cross-Tenant List Scrape)**: User `uid-mallory` attempting a `list` query on `/users/uid-alice/rtee_telemetry`.
