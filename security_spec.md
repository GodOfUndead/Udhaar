# UdhaarFlow Security Specification

## Access Model
- The application is explicitly specified as a link-accessible shared Udhaar ledger (no authentication required) so anyone with the app URL on Android or desktop can view, add, edit, and delete Udhaar entries with real-time database persistence.
- Despite open link access on `/udhaar_entries/{entryId}`, all writes are strictly bounded by schema validation, field allowlists, immutable `id`/`createdAt`, document ID regex hardening, string size caps, numeric bounds, and a default-deny catch-all rule on all other paths.

## Data Invariants
1. Every document in `/udhaar_entries/{entryId}` must have a valid ID (`^[a-zA-Z0-9_\-]+$`, max 128 chars) matching `data.id`.
2. Every document must include the exact 11 allowed keys (`id`, `name`, `mobileNumber`, `date`, `udhaarDiya`, `udhaarMila`, `paymentMade`, `remainingBalance`, `notes`, `createdAt`, `updatedAt`) with zero shadow/ghost fields.
3. String size boundaries: `name` (1..120 chars), `mobileNumber` (0..20 chars), `date` (10 chars matching `^\d{4}-\d{2}-\d{2}$`), `notes` (0..300 chars).
4. Numeric boundaries: `udhaarDiya`, `udhaarMila`, `paymentMade`, `remainingBalance` must be numbers in `[0, 1000000000]`; `createdAt` and `updatedAt` must be positive numbers.
5. `id` and `createdAt` are immutable after creation; updates may only modify the allowed mutable fields.
6. All collections outside `/udhaar_entries/{entryId}` are denied by default.

## Adversarial Payloads Verified Against Rules
1. Shadow/ghost field injection (`isAdmin: true`) -> Denied by `hasOnly(...)`.
2. Missing required fields (`remainingBalance` omitted) -> Denied by `hasAll(...)`.
3. Oversized `name` (> 120 chars) -> Denied by `.size() <= 120`.
4. Empty `name` (`""`) -> Denied by `.size() >= 1`.
5. Oversized `mobileNumber` (> 20 chars) -> Denied by `.size() <= 20`.
6. Oversized `notes` (> 300 chars) -> Denied by `.size() <= 300`.
7. Malformed `date` (`"05/12/2026"`) -> Denied by regex `^\d{4}-\d{2}-\d{2}$`.
8. Negative amount (`udhaarDiya: -500`) -> Denied by `>= 0`.
9. Extreme/overflow amount (`udhaarDiya: 999999999999`) -> Denied by `<= 1000000000`.
10. Document ID poisoning (invalid characters or > 128 chars) -> Denied by `isValidId(entryId)`.
11. Mutating immutable `createdAt` or `id` on update -> Denied by `affectedKeys().hasOnly(...)` & immutability check.
12. Accessing an unlisted collection (`/secrets/doc1`) -> Denied by default-deny catch-all rule.
