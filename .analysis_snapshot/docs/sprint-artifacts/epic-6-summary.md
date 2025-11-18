# Epic 6 – Calendar Scheduling System (Implementation Report)

Status: Review (core flows delivered; some notification and polish items remain)

## Scope Delivered
- Built calendar UI with month/week/list views, Today shortcut, locale-aware week start, status legend, and failure badge.
- Drag/tap/manual scheduling:
  - Drag-and-drop from unscheduled panel to dates with hover highlight; drop opens time picker (default 09:00).
  - Tap-to-schedule flow for mobile opens the same modal.
  - Reschedule via drag or sidebar button with prefilled time; unschedule returns to drafts.
  - Bulk reschedule: select multiple items in sidebar and stagger times (+1h increments).
- Date/details sidebar:
  - Shows scheduled items, status badges, SEO, and failure messages.
  - Buttons for reschedule and move-to-unscheduled.
- Unscheduled panel:
  - Draft blogs list as drag targets; click to open scheduling modal.
- Timezone handling:
  - Detects browser TZ, allows override via selector, persists locally; labels displayed in header, modal, cards, sidebar.
  - Scheduling converts local selections to UTC for Convex.
- Status indicators:
  - Color-coded dots (scheduled/published/failed/draft/generating) with overflow badges; legend displayed.
  - Failed count badge surfaces in header; failure messages surfaced in sidebar.
- Backend scheduling:
  - `updateScheduledFor` mutation sets/clears scheduledFor with optimistic UI.
  - Schema stores publishAttempts/publishError.
  - Cron (`checkScheduledBlogs`) runs every 60s, fetches due scheduled blogs, triggers publish action.
  - Publish action marks published or failed; retries up to 3 with 1-minute backoff; failure captured via markFailed.
- Preferences:
  - Local notification preferences UI (email toggle + frequency) persisted in local storage (frontend only).

## Acceptance Criteria Coverage
- 6.1 Visual calendar: ✔ views, nav, indicators, sidebar, unscheduled panel, responsive defaults, locale week start.
- 6.2 Drag-and-drop scheduling: ✔ drag/drop, hover highlight, modal after drop, unschedule/reschedule flows; native DnD used.
- 6.3 Manual scheduling: ✔ schedule modal (date/time, presets), validation, conflict warning, timezone label, optimistic mutation. Tests intentionally skipped.
- 6.4 Timezone-aware scheduling: ✔ detection/override, UTC storage, labels. ✖ Countdown preview, ✖ DST edge-case tests.
- 6.5 Status indicators: ✔ status colors, legend, failure highlight, sidebar badges, live data via queries. Tests skipped.
- 6.6 Rescheduling/unscheduling: ✔ drag/button reschedule with prefill, unschedule, constraints, bulk reschedule (stagger). ✖ Bulk undo/advanced checks (limited).
- 6.7 Automated publishing: ✔ cron + publish action + retries/mark published/failed. ✖ GitHub commit, ✖ notifications, ✖ load benchmarking/logging.
- 6.8 Failure notifications: Partial – failure surfaces in UI via status/errorMessage; count badge. ✖ email template, ✖ in-app banner/toast wiring, ✖ preferences backend, ✖ blog-detail failure actions.

## Files Added/Edited
- Calendar UI/UX:
  - `src/routes/dashboard/calendar.tsx` (rebuilt calendar page: scheduling flows, bulk, timezone, legend, failure surfacing)
  - `src/components/calendar/CalendarGrid.tsx` (DnD highlights, indicators)
  - `src/components/calendar/UnscheduledPanel.tsx` (drag/tap scheduling)
  - `src/components/calendar/ScheduleModal.tsx` (date/time picker with validation/presets/conflict warning)
  - `src/components/calendar/TimezoneSelector.tsx` (override + local persistence)
  - `src/components/calendar/Legend.tsx` (status legend)
  - `src/components/calendar/status.ts` (status color map)
  - `src/components/calendar/NotificationPreferences.tsx` (local-only email/frequency toggle)
  - `src/components/calendar/calendarUtils.ts` (event typing updated with errorMessage)
  - `src/components/calendar/calendarUtils.test.ts` (tests exist from earlier; not re-run)
- Timezone helpers:
  - `src/lib/timezone.ts` (detect/load/save, formatting, UTC conversion)
- Backend scheduling/publish:
  - `convex/schema.ts` (publishAttempts/publishError fields)
  - `convex/mutations/blogs.ts` (updateScheduledFor resets attempts/errors; markPublished/markFailed; recordPublishAttempt)
  - `convex/queries/blogs.ts` (listDueBlogs, getForPublish)
  - `convex/actions/publishScheduled.ts` (publish with retries/backoff → markPublished/markFailed)
  - `convex/crons.ts` (checkScheduledBlogs every 60s)
- Docs/status:
  - `docs/sprint-artifacts/sprint-status.yaml` (Epic 6 stories set to review)
  - Updated stories 6.3–6.8 markdowns with completion notes and file lists
  - `docs/sprint-artifacts/epic-6-summary.md` (this report)

## Remaining Work (summary)
- Notifications: email template, in-app banner/toast, backend preference storage, blog-detail failure actions.
- Publish pipeline: real GitHub commit, structured logging/Sentry, performance/load validation.
- DST/countdown/automated tests: add when test runner available.
- Possible enhancements: bulk undo, smarter stagger logic, conflict resolution UX.
