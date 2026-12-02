# Security review

## Controls present in supplied backend / walkthrough

- bcrypt password hashing (12 rounds in seed), JWT HS256 tokens with an eight-hour expiration.
- Server-side role checks on sensitive routes and Zod input validation.
- Parameterized SQLite queries, foreign keys, nonnegative stock constraints.
- Transactional mock checkout with unique payment and stock movement protections.
- Manager/admin-only inventory, reports and forecasts. Audit records for key operations.
- Local in-memory mobile session; no real payment data.

## Before publishing — verify locally

- [ ] `.env`, SQLite data, credentials, tokens and generated dependencies are not tracked.
- [ ] `.env.example` files contain placeholders only.
- [ ] Wrong passwords and missing/expired tokens return 401.
- [ ] Regular staff cannot read or change manager inventory, reports or forecasts (403).
- [ ] Invalid quantities, status transitions and stock changes are rejected.
- [ ] Duplicate checkout returns 409 and stock remains unchanged.
- [ ] Receipts clearly state no real payment.
- [ ] Screenshots, documents and Git history contain no private information.

## Limitations before real deployment

The demo uses local HTTP, permissive development CORS and broad signed-in order visibility. Restrict access by employee/station, implement independent station tickets and server-side idempotency for create-order and stock adjustments. Add HTTPS, restricted CORS, rate limiting, secure token storage/revocation, strong account management, audit/backup/data retention policies, production monitoring, and properly verified payment-provider integration with relevant compliance review. Do not expose this starter publicly as a real service. Remove demo accounts before production.

If a secret was committed, untracking is not enough: revoke/rotate it and assess history removal. Record actual test evidence in TEST_RESULTS.md.
