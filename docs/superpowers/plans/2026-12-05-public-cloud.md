# Public accounts and cloud progress implementation plan

**Goal:** Visitors can sign in, select their professional field and recover their private course and studio progress on another device.

**Architecture:** Preserve the static UI and native Sites ChatGPT authentication. Add a small Worker API and a provisioned D1 database; only the authenticated server header chooses the record owner. Store course and studio documents separately with revision-based conditional writes. Keep guest data and per-account browser caches separate.

**Tech stack:** Existing vanilla JavaScript; Cloudflare Worker ESM; Sites identity; D1 SQLite; Node tests and Playwright.

## Decisions and boundaries

- Native ChatGPT sign-in creates a platform profile on first use. No passwords, email-verification service or external identity provider are added.
- Anonymous visitors may learn locally. A visible action imports guest progress into a signed-in account; it never happens silently.
- Profile: display name, professional field and daily minutes (20/25/30). Existing 500-word/140-lesson course stays compatible.
- Course and studio documents each have a maximum UTF-8 payload of 1,800,000 bytes. Oversize work remains local with a backup instruction.
- Every private API response is no-store. Writes require same-origin JSON and a current integer revision. A conflict retains the device copy and asks which version to keep; no automatic overwrite.
- Public release follows API authorization, real SQLite integration and browser acceptance tests. AI functions remain outside this change.

## Tasks

- [ ] Add API tests for unauthenticated access, profile registration, two-user isolation, schema rejection, stale revisions, concurrent writes and cross-origin requests; observe failure before implementation.
- [ ] Add schema-only SQL and migration journal, implement Worker API with parameterized SQL and atomic revision checks. Build the Worker with embedded existing assets so the project needs no new runtime dependencies.
- [ ] Add account panel, scoped browser caches, guest migration, automatic saves and explicit conflict handling to both existing learning surfaces. Test two isolated browser contexts, offline editing/retry and user switching.
- [ ] Run the complete original and new test suite, build and inspect the deployment artifact. Update README and privacy/storage explanations.
- [ ] Commit and push to public GitHub; publish the tested Worker, then enable public access as requested. Verify deployment, database tables and anonymous API rejection. Save verified handoff facts.

## Review focus

Identity is never accepted from request JSON. Missing or expired identity cannot continue writing. Guest data cannot leak to the next account. Network failures retain dirty local changes. Simultaneous device edits must produce a conflict rather than losing a version. Local course data and original IDs remain valid.
