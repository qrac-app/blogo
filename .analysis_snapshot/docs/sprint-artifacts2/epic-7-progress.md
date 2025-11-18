# Epic 7 Progress Summary

## Stories implemented (current state)
- **7.1 Immediate Publish Now (FR-042-045)**: Backend publish action (`convex/actions/github/commitBlog.ts`) builds MDX with frontmatter, resolves slug conflicts, commits via Octokit PUT, stores commit SHA/path/slug/liveUrl, and updates blogs; generationProgress emits commit/build/deploy/live phases. Domain override supported; live URL reachability checked (non-blocking). UI exposes publish dialog with progress, cancel, and live link.
- **7.2 Real-Time Deployment Status UI (FR-046-047)**: DeploymentStatus component renders phase progress, logs, ETA, live link/share, and now failed state with retry CTA. Blogs list wires publish trigger and modal subscription for progress updates.
- **7.3 Live Site URL and Deployment Confirmation (FR-048) [in-progress]**: Live URL built from custom/provider domain, stored on blogs, shown in publish dialog and blog cards with share buttons. Settings adds domain override. Archive action added for published blogs. Reachability warning logged if URL not live yet.
- **7.4 Deployment Failure Tracking & Alerts (FR-049) [in-progress]**: Added failure fields on blogs, deploymentFailures table, and failure capture in publish action (phase/message/attempts). Progress and UI show failed state with retry CTA. Failed badges and retry buttons on cards.

## Key code changes
- **Schema / data**: `convex/schema.ts` now tracks githubCommitSha/githubPath/liveUrl, failurePhase/deploymentError/retry counts, and new `deploymentFailures` table; githubConnections has `customDomain`.
- **Actions/Mutations**: `convex/actions/github/commitBlog.ts` handles validation, slug conflict resolution, Octokit commit, live URL persistence, reachability check, failure logging, and publish status updates. `convex/mutations/blogs.ts` extended for failure metadata and archive; `convex/mutations/github.ts` supports custom domain. Cron fixed to invoke `publishScheduled.checkScheduledBlogs`.
- **Helpers/Tests**: `convex/lib/publish.ts` adds domain normalization/live URL builder, MDX sanitization; unit tests in `convex/lib/publish.test.ts` (Vitest still blocked by startup issue).
- **UI**: `src/components/publish/DeploymentStatus.tsx` shows live link/share, failure state, retry CTA. `src/components/publish/ShareButtons.tsx` added. `src/components/settings/DomainSettings.tsx` for domain override. `src/routes/dashboard/blogs.tsx` surfaces live links/share, retry/archive actions, failure badges; publish modal uses onRetry. `src/routes/dashboard/settings.tsx` includes domain settings.
- **Docs**: Story markdowns 7.1–7.4 updated to in-progress with file lists/notes; sprint-status updated for 7-1..7-4.

## How it works (publish flow)
1. **Trigger**: User clicks Publish/Retry from blogs list; calls `github.commitBlog` action.
2. **Validation**: Reuses GitHub validation; on failure, marks blog failed, records failure log, updates generationProgress as failed.
3. **Build payload**: Sanitizes MDX, builds frontmatter, resolves unique slug/path, constructs live URL from custom/provider domain.
4. **Commit**: Uses Octokit PUT /contents; stores commit SHA/path/slug/liveUrl on blog.
5. **Progress**: generationProgress phases (commit/build/deploy/live) with structured logs; failed phases record errors to `deploymentFailures`.
6. **UI/subscriptions**: Dashboard publish dialog subscribes to progress, shows live link/share, failure state with retry/cancel. Cards display live URL/share and failure badge with retry.

## Outstanding / to watch
- Vitest startup failing due to TanStack Start plugin (“client” undefined); publish helper/tests not executed yet—rerun after fixing toolchain.
- Sentry/email notifications for 7.4 still pending (only toasts/in-app indicators wired).
- Convex deploy currently blocked until cron references updated (fixed) and envs (R2, GitHub, Better Auth) present; rerun `npx convex deploy` once env is ready.
- Consider adding calendar failure highlights and detailed failure log UI if required by ACs.
