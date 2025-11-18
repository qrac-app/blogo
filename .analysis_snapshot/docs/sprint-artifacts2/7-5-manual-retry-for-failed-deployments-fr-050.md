# Story 7.5: Manual Retry for Failed Deployments

Status: ready-for-dev

## Story
As a user with a failed deployment,
I want to retry publishing manually,
so that I can resolve transient issues without recreating the blog.

## Acceptance Criteria
1. When a blog is failed, user can click "Retry Publish" to rerun commit → build → deploy with same content/settings; progress UI mirrors Story 7.2. [Source: docs/epics.md:2618] [Source: docs/PRD.md:493]
2. Constraints: block retry if GitHub connection lost or rate-limited, showing reconnect prompt or cooldown timer; unlimited retries otherwise with count tracking. [Source: docs/epics.md:2632]
3. Provide retry options: Simple retry, Edit & retry (open editor before rerun), Force retry (skip validation). [Source: docs/epics.md:2637]
4. Successful retry updates status to `published`, clears deploymentError, sets publishedAt timestamp, and shows "Published after N attempts". [Source: docs/epics.md:2646]
5. Retry entry points: failed list card, blog detail, calendar entry, and email notification link. [Source: docs/epics.md:2653]

## Tasks / Subtasks
- [ ] AC1,4: Implement `api.blogs.retryPublish({ blogId })` reusing publish workflow with prior content/settings and incrementing retryCount; propagate progress UI. [Source: docs/PRD.md:493]
- [ ] AC2: Enforce guardrails—check GitHub connection and rate-limit status before retry; show reconnect prompt or cooldown when blocked.
- [ ] AC5: Wire retry UI controls across failed list, blog detail, calendar event, and email link entrypoints via shared handler.
- [ ] AC3: Provide options (simple retry, edit & retry opening editor/marking draft, force retry skipping validation with warning).
- [ ] AC4: On success, update `blogs` fields (`published`, `publishedAt`, `deploymentError` null, `retryCount` incremented) and note attempts in UI.
- [ ] Testing: retry mutation happy path, guardrails (connection loss, rate limit), force option warning, entrypoint hooks, and status updates.

## Dev Notes
- Learnings from Previous Story: None (no prior completed Epic 7 stories).
- Reuse publish workflow logic; ensure idempotent handling of previously committed files by checking existing SHA before writing. [Source: docs/architecture.md:169] [Source: docs/architecture.md:499]
- Retry policy should honor workflow retry metadata and only expose force retry when retryable flag permits. [Source: docs/architecture.md:353] [Source: docs/architecture.md:941]
- Update `blogs.retryCount`, clear `deploymentError` on success, and retain failure log for observability. [Source: docs/architecture.md:1082]
- UI should reuse Story 7.2 progress component; avoid divergence between initial publish and retry experience.
- Testing: cover guardrails, success reset, and retry options across entrypoints.

### Project Structure Notes
- Backend: add `retryPublish` mutation/action in `convex/actions/github/commitBlog.ts` or adjacent workflow helper; maintain shared slug/path computation. [Source: docs/architecture.md:169]
- Frontend: locate retry affordances in dashboard failed list, blog detail view, and calendar event component; share hook `useRetryPublish`. [Source: docs/architecture.md:185]
- Email link should deep-link to blog detail with retry intent param handled by client router.

### References
- [Source: docs/epics.md#story-7-5-manual-retry-for-failed-deployments-fr-050]
- [Source: docs/PRD.md:493]
- [Source: docs/architecture.md:353]
- [Source: docs/architecture.md:941]

## Dev Agent Record

### Context Reference
- Story Context: docs/sprint-artifacts/7-5-manual-retry-for-failed-deployments-fr-050.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
- Outlined retry workflow, guardrails, and entrypoints.

### Completion Notes List
- Drafted manual retry story covering constraints, options, and status updates.
- Added citations, Dev Notes, and testing guidance for validation readiness.

### File List
- docs/sprint-artifacts/7-5-manual-retry-for-failed-deployments-fr-050.context.xml

## Change Log
- Draft created for Story 7.5: Manual Retry for Failed Deployments (status: drafted)
- Story context generated and linked; status moved to ready-for-dev.
- Revised AC/task mapping, citations, and Dev Notes per validation feedback.
