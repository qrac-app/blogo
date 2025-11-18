# Story 7.2: Real-Time Deployment Status UI

Status: in-progress

## Story
As a user publishing a blog,
I want to see real-time deployment progress,
so that I know exactly what's happening and when it will be live.

## Acceptance Criteria
1. Show phased progress for Commit (0-30%), Build (31-60%), Deploy (61-90%), and Live (100%) with status messages and timestamps. [Source: docs/epics.md:2445] [Source: docs/PRD.md:485-487]
2. Display live log stream with entries for commit SHA, webhook receipt, build progress, deploy completion, and live URL, auto-scrolling to newest. [Source: docs/epics.md:2453] [Source: docs/architecture.md:112]
3. UI includes progress bar, phase indicator (step 1/4 etc.), estimated time remaining, and Cancel control to stop workflow. [Source: docs/epics.md:2460]
4. Updates occur without page refresh using Convex subscriptions; deployment logs are persisted for later review. [Source: docs/epics.md:2464] [Source: docs/architecture.md:437]
5. Success state shows confetti, "Published successfully" message, and exposes next actions (View Live, Retry disabled). [Source: docs/epics.md:2468]

## Tasks / Subtasks
- [ ] AC1-2: Model deployment status in `generationProgress` (blogId, phase, progress 0-100, status text, logs[], estimatedTimeRemaining) and publish updates per phase. [Source: docs/architecture.md:112]
- [ ] AC1-4: Expose Convex query/subscription for deployment progress and hook publish workflow events (commit/build/deploy) into updates. [Source: docs/architecture.md:437]
- [ ] AC1-3: Build UI component with progress bar, phase indicator, ETA, log stream (auto-scroll), and Cancel button that triggers workflow cancellation/rollback.
- [ ] AC2-4: Persist log entries (commit SHA, webhook receipt, build updates, deploy events) newest-first with timestamps; display in UI.
- [ ] AC5: Add success state with confetti, “Published successfully,” and quick links to live URL and dashboard; disable retry.
- [ ] AC3: Provide graceful error placeholder to feed Story 7.4 failure handling while keeping UI responsive.
- [ ] Testing: component rendering per phase, subscription update handling, cancel invocation, log ordering, and success state. [Source: docs/architecture.md:437]

## Dev Notes
- Learnings from Previous Story: None (first UI story for Epic 7).
- Use `generationProgress` + Convex subscriptions for low-latency updates; align phases to backend to avoid drift. [Source: docs/architecture.md:112] [Source: docs/architecture.md:437]
- Surface backend events from publish workflow (commitBlog + build/deploy hooks) instead of client-derived states; keep phases idempotent for retries. [Source: docs/architecture.md:499]
- Provider-agnostic UI (Netlify/Vercel) with platform name when available. [Source: docs/architecture.md:1161]
- Store logs durably for later review and to feed Story 7.4 failure handling; include timestamps and SHAs. [Source: docs/architecture.md:1082]
- Testing approach: component tests for phase rendering/logs/cancel; integration to ensure subscription updates and success state transitions. [Source: docs/architecture.md:437]

### Project Structure Notes
- Backend: publish workflow emits progress updates from `convex/workflows/autoPublish.ts` and `convex/actions/github/commitBlog.ts`. [Source: docs/architecture.md:169] [Source: docs/architecture.md:174]
- Frontend: status UI component under `src/routes/dashboard/published.tsx` or publish modal; shared hooks for subscriptions live in `src/hooks/useDeploymentProgress.ts`. [Source: docs/architecture.md:185]
- Keep cancel handler calling a dedicated Convex action/mutation rather than mutating client state only.

### References
- [Source: docs/epics.md#story-7-2-real-time-deployment-status-ui-fr-046-047]
- [Source: docs/PRD.md:485-487]
- [Source: docs/architecture.md:112]
- [Source: docs/architecture.md:437]

## Dev Agent Record

### Context Reference
- Story Context: docs/sprint-artifacts/7-2-real-time-deployment-status-ui-fr-046-047.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
- Extended generationProgress phases/status/log payload for commit/build/deploy/live with ETA, commitSha, liveUrl support.
- Added publish progress query and frontend DeploymentStatus component + dialog wired to publish trigger on blogs list.
- Vitest currently fails at startup due to TanStack Start plugin config when running tests; needs follow-up.

### Completion Notes List
- Deployment status UI added (progress bar, phase indicator, logs, cancel button, ETA) subscribed to Convex progress query.
- Backend progress updates emitted from publish action phases; cancel mutation updates status/logs.
- Tests blocked by TanStack Start plugin startup error; rerun after fixing config.

### File List
- convex/schema.ts
- convex/queries/progress.ts
- convex/actions/github/commitBlog.ts
- convex/mutations/blogs.ts
- src/components/publish/DeploymentStatus.tsx
- src/routes/dashboard/blogs.tsx
- docs/sprint-artifacts/7-2-real-time-deployment-status-ui-fr-046-047.context.xml

## Change Log
- Deployment status UI dialog added to blogs list with progress bar, logs, phase labels, ETA, and cancel control.
- Generation progress model enhanced (phases, statusText, structured logs, commit/live fields) plus query for UI subscription.
- Publish action emits progress phases and supports cancel; tests pending due to TanStack Start plugin startup error.
