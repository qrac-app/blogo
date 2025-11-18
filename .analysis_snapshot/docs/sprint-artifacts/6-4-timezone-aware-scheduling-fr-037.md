# Story 6.4: Timezone-Aware Scheduling (FR-037)

Status: review

## Story
As a user in a specific timezone,
I want blogs scheduled in my local time,
so that publishing happens at the right time for my audience.

## Acceptance Criteria
1. Scheduler detects browser/user timezone automatically and displays it in scheduler UI (e.g., "Scheduling in Pacific Time (PST)"). [Source: docs/epics.md:2025]
2. All selected times are stored in UTC; UI converts to local timezone for display and confirmations. [Source: docs/epics.md:2027]
3. Daylight Saving Time transitions handled automatically; no early/late publishes. [Source: docs/epics.md:2029]
4. User can override timezone in settings dropdown; selection persists and applies across scheduling flows. [Source: docs/epics.md:2031]
5. Confirmation preview shows local and UTC timestamps plus countdown; scheduled publish triggers at correct UTC moment. [Source: docs/epics.md:2026]
6. Timezone clearly indicated on calendar cards (“Scheduled for Nov 18, 9:00 AM PST”). [Source: docs/epics.md:2026]

## Tasks / Subtasks
- [x] Implement timezone detection (Intl API) with fallback preference loader; expose via helper. (AC: 1)
- [x] Update scheduling flows (drag-drop, manual) to convert selections to UTC and store Convex scheduledFor. (AC: 2)
- [ ] Add confirmation preview component showing local/UTC/countdown. (AC: 5)
- [x] Add timezone selector UI with persisted override (local storage). (AC: 4)
- [ ] Validate DST by unit tests with sample dates across transitions; ensure no off-by-one-hour errors. (AC: 3)
- [x] Display timezone labels on calendar cards and detail sidebars. (AC: 6)
- [ ] Testing: cover AC1-AC6 with unit/integration tests for detection, UTC conversion, DST edges, selector persistence, labels, and confirmation preview. (AC: 1-6)

## Dev Notes
- Learnings from Previous Story: None; no prior completed epic-6 story.
- Architecture: Timezone handling pattern in `CalendarGrid` and `TimezoneSelector` using `TZDate`; storage in UTC powering Convex crons/workflows. [Source: docs/architecture.md:488]
- Backend: Convex scheduled functions rely on UTC; ensure scheduledFor stored as seconds since epoch. [Source: docs/architecture.md:176]
- UX: Indicate timezone wherever time shown; fallback text if detection fails; guard past date/time selection.
- Testing: Add unit tests for conversion utilities and Jest test for DST boundaries; mock Intl timezone.

### Project Structure Notes
- Place timezone utilities in shared module (e.g., `src/lib/timezone.ts`) for reuse by calendar components and crons.
- Ensure schedule confirmation modal stays generic to reuse in auto-publish confirmation flows.

### References
- [Source: docs/epics.md#epic-6-story-6-4]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/architecture.md#autoPublish-workflow-and-cron]
- [Source: docs/architecture.md#timezone-handling]

## Change Log
- Initial draft created (status: drafted).

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-4-timezone-aware-scheduling-fr-037.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
Added timezone helpers (detect/load/save/format, UTC conversion) and selector component; calendar shows timezone labels and uses preference when scheduling/rescheduling.

### Completion Notes List
Scheduling now respects detected/override timezone, converts to UTC for Convex, and displays timezone labels in header, sidebar, list view, and modal.
Timezone selector persists override in local storage; default from browser.
Confirmation countdown not implemented; DST unit tests not run per instruction to skip tests.

### File List
- src/lib/timezone.ts
- src/components/calendar/TimezoneSelector.tsx
- src/components/calendar/ScheduleModal.tsx
- src/routes/dashboard/calendar.tsx
- docs/sprint-artifacts/6-4-timezone-aware-scheduling-fr-037.md
- docs/sprint-artifacts/sprint-status.yaml
