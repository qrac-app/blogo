# Story 7.4: Deployment Failure Tracking and Alerts

Status: in-progress

## Story
As a user whose deployment failed,
I want clear error messages and failure tracking,
so that I can diagnose and fix issues quickly.

## Acceptance Criteria
1. On deployment error, capture phase (Commit/Build/Deploy), API error message, timestamp, and retries attempted; persist to failure log. [Source: docs/epics.md:2560] [Source: docs/PRD.md:491-493]
2. Blog status changes to `failed`, `deploymentError` persisted, and retry count tracked. [Source: docs/epics.md:2572]
3. UI shows red progress bar at failure point, error icon, human-readable error message, suggested actions, and buttons for Retry Publish and View Error Details. [Source: docs/epics.md:2576]
4. Send notifications: in-app toast + dashboard alert, and email "Publish failed: {title}" when enabled; log to Sentry with context. [Source: docs/epics.md:2588] [Source: docs/architecture.md:81]
5. Failed blogs are highlighted in dashboard and calendar with Failed badge and prominent retry affordance. [Source: docs/epics.md:2595]

## Tasks / Subtasks
- [x] AC1: Extend publish workflow phases (commit/build/deploy) with error capture: phase, message, timestamp, retryable, attempts; persist to failure log. [Source: docs/PRD.md:491-493]
- [x] AC2: Update `blogs` record on failure (status `failed`, `deploymentError`, `retryCount`) and link to failure log entry.
- [x] AC3,5: Persist failure log (Convex table) and surface UI modal with red bar, error icon/message, suggested actions, Retry Publish + View Details buttons.
- [ ] AC4: Trigger notifications (toast + dashboard alert; optional email) and log to Sentry with blogId, userId, phase, stack trace. [Source: docs/architecture.md:81] [Source: docs/architecture.md:1164]
- [x] AC5: Highlight failed blogs in dashboard cards and calendar indicators; ensure retry button prominent.
- [ ] Testing: failure capture per phase, status transitions, log persistence, UI failure state rendering, and notification dispatch.

## Dev Notes
- Learnings from Previous Story: None (no prior completed Epic 7 stories).
- Capture errors centrally in publish workflow and map to user-friendly messages; classify failures (rate limit, auth, build, deploy) for suggested actions. [Source: docs/epics.md:2576]
- Use Sentry for error logging with full context; ensure notifications fire when configured. [Source: docs/architecture.md:81] [Source: docs/architecture.md:1164]
- Failure logs should live in Convex (`deploymentFailures` linked to `blogs` + `generationProgress`) to enable retry and diagnostics. [Source: docs/architecture.md:1082]
- Keep `retryable` flag aligned with Story 7.5 to gate retry UI; increment retryCount on attempts. [Source: docs/architecture.md:353]
- Testing: cover phase-specific failures, log persistence, Sentry calls, and dashboard/calendar failed state rendering.

### Project Structure Notes
- Backend: add failure capture to `convex/workflows/autoPublish.ts` and `convex/actions/github/commitBlog.ts`; write errors to a dedicated Convex table. [Source: docs/architecture.md:169] [Source: docs/architecture.md:174]
- Frontend: extend deployment status component and dashboard cards/calendar indicators to render failed state with retry action. [Source: docs/architecture.md:185]
- Notifications: integrate Sentry and email sender in server action; surface dashboard alert via Convex queries.

### References
- [Source: docs/epics.md#story-7-4-deployment-failure-tracking-and-alerts-fr-049]
- [Source: docs/PRD.md:491-493]
- [Source: docs/architecture.md:81]
- [Source: docs/architecture.md:1164]

## Dev Agent Record

### Context Reference
- Story Context: docs/sprint-artifacts/7-4-deployment-failure-tracking-and-alerts-fr-049.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
- Added deploymentFailures table and failure capture in publish action with phase/message/attempts; blogs now store deploymentError/failurePhase.
- DeploymentStatus renders failed state with red bar, suggested actions, and retry CTA; dashboards show failed badges and inline retry.
- Notifications: toasts wired; Sentry/email still TODO; tests blocked by Vitest startup issue (TanStack Start plugin).

### Completion Notes List
- Failure logging persists per-phase errors with retryable flag and attempts; blogs marked failed with deploymentError/failurePhase.
- UI now highlights failed publishes, shows retry buttons, and surfaces error details in progress dialog and cards.
- Toast notifications added; Sentry/email integration still pending; tests not run due to existing Vitest startup error.

### File List
- convex/schema.ts
- convex/actions/github/commitBlog.ts
- convex/mutations/blogs.ts
- convex/lib/publish.ts
- src/components/publish/DeploymentStatus.tsx
- src/routes/dashboard/blogs.tsx
- docs/sprint-artifacts/7-4-deployment-failure-tracking-and-alerts-fr-049.context.xml

## Change Log
- Added deploymentFailures table, failure capture in publish action, and blogs failure fields (deploymentError/failurePhase/retry count).
- Deployment status UI now shows failed state with retry CTA and error details; dashboard cards highlight failed blogs with retry/archive actions.
- Notifications/toasts wired; Sentry/email pending; tests currently blocked by toolchain startup error.
