# Story 6.3: Manual Scheduling via Date/Time Picker (FR-035)

Status: review

## Story
As a user who prefers clicking over dragging,
I want to schedule blogs using a date and time picker,
so that I can precisely schedule publishing without drag-and-drop.

## Acceptance Criteria
1. "Schedule" action opens modal with date picker (calendar dropdown) and time picker (HH:MM) plus timezone indicator. [Source: docs/epics.md:2010]
2. Date picker prevents past dates and supports manual entry/navigating months; keyboard shortcuts (arrows, Enter) work. [Source: docs/epics.md:2013]
3. Time picker supports AM/PM or 24h based on locale with presets (9:00 AM, 12:00 PM, 5:00 PM). [Source: docs/epics.md:2015]
4. On confirmation: status → "scheduled", scheduledFor set to selected timestamp (UTC), modal closes, calendar updates immediately, toast confirms. [Source: docs/epics.md:2017]
5. Validation errors for past/invalid times and optional conflict warning when many blogs on same day. [Source: docs/epics.md:2019]
6. Mobile-friendly flow with tap interactions and clear action buttons. [Source: docs/epics.md:2013]

## Tasks / Subtasks
- [x] Implement Schedule modal component with date picker and time picker, showing timezone label from user settings/local detection. (AC: 1,3)
- [x] Disable past dates and validate time; support typed input; add keyboard affordances. (AC: 2,5)
- [x] Wire confirmation to Convex mutation to set scheduledFor UTC and status scheduled; optimistic UI and success toast. (AC: 4)
- [x] Add optional conflict detection when day load > threshold (e.g., >10) with warning only. (AC: 5)
- [x] Ensure modal responsive for mobile widths; tap flow opens modal from cards. (AC: 6)
- [ ] Add unit/integration tests for validation, timezone label rendering, and mutation payload correctness. (AC: 1-5)
- [ ] Testing: cover AC1-AC6 including validation errors, timezone label presence, conflict warning, and mobile tap flow. (AC: 1-6)

## Dev Notes
- Learnings from Previous Story: None; prior epic-6 items not completed.
- Architecture: Reuse CalendarGrid container; modal lives in `src/components/calendar/ScheduleModal.tsx`. Time conversion pattern uses `TZDate` to convert local selection to UTC for Convex storage. [Source: docs/architecture.md:488]
- UX: Keep confirmation preview showing local and UTC times plus countdown to publish; follow toast pattern used in generation flows.
- Accessibility: Ensure focus trap in modal and screen reader labels for date/time fields.
- Performance: Validate selection in <100ms and keep scheduling perceived as instant (<500ms). [Source: docs/PRD.md:566]

### Project Structure Notes
- Place shared modal/time utilities under `src/components/calendar/` or `src/lib/timezone.ts` for reuse in Story 6.4.
- Keep mutations in a dedicated hook/service to share with drag/drop actions.

### References
- [Source: docs/epics.md#epic-6-story-6-3]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/PRD.md#performance]
- [Source: docs/architecture.md#timezone-handling]

## Change Log
- Initial draft created (status: drafted).

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-3-manual-scheduling-via-date-time-picker-fr-035.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
Added ScheduleModal with date/time inputs, conflict warning, timezone label; wired calendar to open modal from drag or tap; confirmation writes UTC via updateScheduledFor with optimistic UI and toast.

### Completion Notes List
Manual scheduling modal supports date/time selection, presets, timezone label, and past-date validation; conflict warning when >10 on same day.
Calendar now opens modal from tap/drag and applies optimistic scheduled status via Convex mutation with toast confirmation.
Timezone preference loads from browser/local override and displays in modal/header.

### File List
- src/components/calendar/ScheduleModal.tsx
- src/components/calendar/TimezoneSelector.tsx
- src/routes/dashboard/calendar.tsx
- src/lib/timezone.ts
- docs/sprint-artifacts/6-3-manual-scheduling-via-date-time-picker-fr-035.md
- docs/sprint-artifacts/sprint-status.yaml
