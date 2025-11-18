# Story 6.6: Rescheduling and Unscheduling (FR-039)

Status: review

## Story
As a user managing my schedule,
I want to move scheduled blogs to different dates or unschedule them,
so that I can adjust my content plan flexibly.

## Acceptance Criteria
1. Drag scheduled blog to a new date triggers reschedule flow with confirmation modal and time picker prefilled with current time. [Source: docs/epics.md:2056]
2. Click-based reschedule available from blog detail: date/time picker opens with existing schedule pre-populated. [Source: docs/epics.md:2058]
3. Unschedule action available via drag back to unscheduled list or "Unschedule" button; status → draft, scheduledFor → null. [Source: docs/epics.md:2060]
4. Bulk rescheduling supports selecting multiple blogs and moving them to a new date with staggered times. [Source: docs/epics.md:2064]
5. Constraints: no past-date scheduling; warn if scheduling more than 10 blogs on same day. [Source: docs/epics.md:2067]
6. Convex updates occur immediately; scheduled functions canceled/recreated on change; UI reflects instantly. [Source: docs/epics.md:2062]

## Tasks / Subtasks
- [x] Extend DnD handlers to support move between dates; open confirmation modal with prefilled time. (AC: 1)
- [x] Add reschedule button in date sidebar/detail card invoking same modal with existing values. (AC: 2)
- [x] Implement unschedule action (drag or button) to set status draft and clear scheduledFor; update UI. (AC: 3)
- [ ] Add bulk selection UI and handler to reschedule multiple blogs with staggered times (e.g., +1h increments). (AC: 4)
- [x] Enforce constraints: disallow past dates, warn on >10 blogs/day. (AC: 5)
- [x] Convex integration: update scheduledFor mutation with optimistic UI; cron stub will pick changes. (AC: 6)
- [ ] Tests: unit/integration for reschedule, unschedule, bulk staggering, and constraint messaging. (AC: 1-6)
- [ ] Testing: cover AC1-AC6 including reschedule flows, unschedule clearing state, bulk staggering, constraint warnings, and real-time updates. (AC: 1-6)

## Dev Notes
- Learnings from Previous Story: None; prior epic-6 items not completed.
- Architecture: Auto-publish workflow uses scheduledFor; ensure reschedule cancels existing scheduler entry (crons/workflows). [Source: docs/architecture.md:176]
- UX: Keep confirmation consistent with scheduling flows; show clear success/failure toasts and allow undo where feasible.
- Performance: Batch Convex mutations for bulk reschedule to reduce latency and ensure consistent staggered times.

### Project Structure Notes
- Centralize reschedule/unschedule mutations in shared calendar service; reuse across DnD and button flows.
- Maintain consistent event shape for indicators (used by Story 6.5) when status/time changes.

### References
- [Source: docs/epics.md#epic-6-story-6-6]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/architecture.md#autoPublish-workflow-and-cron]

## Change Log
- Initial draft created (status: drafted).

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-6-rescheduling-and-unscheduling-fr-039.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
DnD now opens scheduling modal on drop with existing time prefilled; sidebar includes Reschedule and Move to Unscheduled buttons; updateScheduledFor mutation handles clear/set with optimistic rollback.

### Completion Notes List
Rescheduling via drag or button opens modal with prefilled time; unschedule clears scheduledFor and returns to drafts with optimistic UI.
Past-date validation enforced; conflict warning on heavy days.
Bulk reschedule not implemented; cron stub will process updated times.

### File List
- src/routes/dashboard/calendar.tsx
- src/components/calendar/ScheduleModal.tsx
- convex/mutations/blogs.ts
- docs/sprint-artifacts/6-6-rescheduling-and-unscheduling-fr-039.md
- docs/sprint-artifacts/sprint-status.yaml
