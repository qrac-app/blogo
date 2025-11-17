# Story 7.1: Immediate "Publish Now" Action

Status: in-progress

## Story
As a user ready to publish a blog,
I want to publish immediately to my GitHub repository,
so that my blog goes live on my site right away.

## Acceptance Criteria
1. Pre-publish validation confirms GitHub connection is active, repository and branch exist, and write permissions are available before committing. [Source: docs/epics.md#story-7-1-immediate-publish-now-action-fr-042-045] [Source: docs/PRD.md:475-484]
2. Blog content is converted to MDX with frontmatter (title, description, date, tags, image, seoScore) and saved without syntax errors. [Source: docs/epics.md:2386] [Source: docs/architecture.md:1133]
3. Filename uses kebab-case slug with `.mdx` extension; conflicts append incremented suffix and final path is `/content/blog/{slug}.mdx`. [Source: docs/epics.md:2395] [Source: docs/PRD.md:481-483]
4. GitHub commit uses Octokit `PUT /repos/{owner}/{repo}/contents/{path}` with message `Add blog: <title>` to the configured branch and records the resulting commit SHA. [Source: docs/epics.md:2402] [Source: docs/architecture.md:169]
5. After commit, blog status updates to `published`, publishedAt is timestamped, and GitHub commit SHA is stored for later deployment tracking. [Source: docs/epics.md:2405] [Source: docs/architecture.md:820]

## Tasks / Subtasks
- [ ] AC1: Implement `publishNow` workflow reusing Story 3.8 validation (GitHub connection, repo access, branch, permissions); block commit on failure. [Source: docs/PRD.md:475-484]
- [ ] AC2: Build MDX payload with validated frontmatter (title, description, date, tags, image, seoScore); sanitize content prior to commit. [Source: docs/architecture.md:1133]
- [ ] AC3: Derive slug with kebab-case helper; check existing repo path via Octokit to append numeric suffix on conflicts. [Source: docs/PRD.md:481-483]
- [ ] AC4: Call `convex/actions/github/commitBlog.ts` using Octokit `PUT /repos/{owner}/{repo}/contents/{path}` with commit message `Add blog: <title>`; capture returned SHA and path. [Source: docs/architecture.md:169]
- [ ] AC5: Persist commit SHA, update `blogs` record to `published` with `publishedAt` timestamp and path; emit `generationProgress` updates for UI streaming. [Source: docs/architecture.md:820] [Source: docs/architecture.md:112]
- [ ] Testing: unit tests for slug/frontmatter/payload builders; integration for commit success/permission failure and conflict handling. [Source: docs/architecture.md:437]

## Dev Notes
- Learnings from Previous Story: None (first story for Epic 7).
- Architecture: Publish action at `convex/actions/github/commitBlog.ts`; ensure MDX sanitization and SHA-based idempotency. [Source: docs/architecture.md:169] [Source: docs/architecture.md:1133]
- Progress & telemetry: Emit `generationProgress` entries during commit for Story 7.2 UI; log failures for Story 7.4 retry paths. [Source: docs/architecture.md:112] [Source: docs/architecture.md:437]
- Deployment alignment: Keep commit branch consistent with Netlify build branch; surface drift as validation error. [Source: docs/architecture.md:1158] [Source: docs/architecture.md:1205]
- Data model: Record `publishedAt`, `githubCommitSha`, path, and status on `blogs`; check existing SHA before overwrite to avoid duplicates. [Source: docs/architecture.md:820]
- Testing approach: Use Vitest for builders and mocked Octokit; include failure modes (permission denied, branch missing, conflict). [Source: docs/architecture.md:437]

### Project Structure Notes
- Backend entry point for publish workflow: `convex/actions/github/commitBlog.ts`; expose thin mutation/action wrapper for UI button. [Source: docs/architecture.md:169]
- Keep status updates and logging in `convex/mutations/blogs.ts` and `convex/queries/progress.ts`; avoid mixing Octokit calls in UI.
- UI trigger in dashboard/published views should call a dedicated publish action hook; no direct filesystem logic on client.

### References
- [Source: docs/epics.md#story-7-1-immediate-publish-now-action-fr-042-045]
- [Source: docs/PRD.md:475-484]
- [Source: docs/architecture.md:169]
- [Source: docs/architecture.md:1158]

## Dev Agent Record

### Context Reference
- Story Context: docs/sprint-artifacts/7-1-immediate-publish-now-action-fr-042-045.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
- Implemented `commitBlog` action with GitHub validation reuse, MDX/frontmatter build, slug conflict resolution, Octokit PUT commit, and generationProgress updates for commit/build/deploy/live phases.
- Added publish helpers (slug/frontmatter/MDX build, conflict resolution, progress logs) plus unit tests; test run currently blocked by TanStack Start plugin startup error (see notes).
- Extended schema for publish metadata (githubCommitSha/path) and richer generationProgress shape (phase enums, statusText, structured logs, optional liveUrl).
- Hooked publish dialog in blogs list to trigger commitBlog and stream progress via new progress query; added cancel mutation to fail publish on user request.

### Completion Notes List
- Backend Publish Now implemented end-to-end with Octokit PUT /contents, slug conflict handling, and blog status/sha persistence.
- Progress streaming wired via generationProgress phases for Story 7.2 UI; cancel path updates blogs and progress to failed.
- Unit tests added for publish helpers; Vitest run currently fails at startup due to TanStack Start plugin config (needs follow-up).
- Frontend publish dialog added on blogs list to start publishNow and show live progress logs.

### File List
- convex/schema.ts
- convex/lib/publish.ts
- convex/lib/publish.test.ts
- convex/actions/github/commitBlog.ts
- convex/actions/publishScheduled.ts
- convex/queries/progress.ts
- convex/mutations/blogs.ts
- src/routes/dashboard/blogs.tsx
- src/components/publish/DeploymentStatus.tsx
- docs/sprint-artifacts/7-1-immediate-publish-now-action-fr-042-045.context.xml

## Change Log
- Backend publish workflow implemented (validation reuse, MDX/frontmatter builder, slug conflict handling, Octokit commit, status persistence).
- Added publish progress streaming (generationProgress phases/logs) and cancel handling; updated frontend dialog to trigger publish and display progress.
- Added helper unit tests; Vitest startup currently fails (TanStack Start plugin client config) — needs follow-up.
