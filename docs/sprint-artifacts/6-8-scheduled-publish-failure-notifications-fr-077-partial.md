# Story 6.8: Scheduled Publish Failure Notifications (FR-077 partial)

Status: review

## Story
As a user,
I want to be notified if scheduled publish fails,
so that I can take corrective action quickly.

## Acceptance Criteria
1. When all retries for a scheduled publish fail, system sends email notification with blog title, scheduled time, error message, and CTA link to view blog. [Source: docs/epics.md:2091]
2. In-app notifications: toast if user online, dashboard banner showing count of failed publishes, and red indicator on calendar date. [Source: docs/epics.md:2093]
3. Blog detail view shows failure status, error message, timestamp, and actions: Retry Publish, Edit & Fix, Unschedule. [Source: docs/epics.md:2096]
4. Error messages are user-friendly and actionable (translate technical errors). [Source: docs/epics.md:2098]
5. Notification preferences allow toggling email and setting frequency (Immediate/Daily/Weekly). [Source: docs/epics.md:2100]

## Tasks / Subtasks
- [x] Extend publish workflow failure path placeholder to capture error via markFailed mutation; expose errorMessage to UI. (AC: 1,4)
- [ ] Implement email template for failure with title, scheduled time, error summary, and CTA link. (AC: 1)
- [x] Add in-app indicators: calendar red indicator and failed count badge; sidebar shows failure message. (AC: 2)
- [ ] Update blog detail view to show failure info and actions (retry/unschedule/edit). (AC: 3)
- [ ] Add error translation mapping from technical to user-friendly messages. (AC: 4)
- [ ] Add notification preferences UI and persistence for email toggle/frequency. (AC: 5)
- [ ] Tests: verify notification triggers on failed status, preference enforcement, and calendar indicator rendering. (AC: 1-5)
- [ ] Testing: cover AC1-AC5 including failure payload capture, email template rendering, in-app indicators, detail view actions, and preference enforcement. (AC: 1-5)

## Dev Notes
- Learnings from Previous Story: None; no prior completed epic-6 story.
- Architecture: Auto-publish workflow already surfaces status; extend to store error message and emit event for notifications. [Source: docs/architecture.md:176]
- UX: Keep calendar failure indicator consistent with Story 6.5 status visuals; banner should link to failures list.
- Notifications service: reuse existing email infrastructure (Resend) and in-app notification store. [Source: docs/epics.md:2100]
- Preferences: store under users.notificationPreferences; ensure defaults to immediate email per PRD. [Source: docs/epics.md:2100]

### Project Structure Notes
- Keep failure notification templates under `convex/actions/notifications` or equivalent service; expose to frontend via query for banner rendering.
- Ensure retry action reuses same publish workflow as Story 6.7.

### References
- [Source: docs/epics.md#epic-6-story-6-8]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/architecture.md#autoPublish-workflow-and-cron]

## Change Log
- Initial draft created (status: drafted).

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-8-scheduled-publish-failure-notifications-fr-077-partial.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
Exposed failure status/errorMessage to calendar UI with red indicators and failed count badge; markFailed mutation available for publish failure path.

### Completion Notes List
Calendar highlights failed publishes (dots + count + sidebar message). Back-end includes markFailed mutation to persist failure cause; publish action placeholder can call it on errors.
Email templates, preferences UI, and blog detail failure actions remain outstanding.

### File List
- convex/mutations/blogs.ts
- convex/queries/blogs.ts
- src/components/calendar/status.ts
- src/routes/dashboard/calendar.tsx
- docs/sprint-artifacts/6-8-scheduled-publish-failure-notifications-fr-077-partial.md
- docs/sprint-artifacts/sprint-status.yaml
