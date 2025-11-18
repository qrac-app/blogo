# Story 6.5: Schedule Status Indicators (FR-038, FR-040)

Status: review

## Story
As a user viewing the calendar,
I want visual indicators for blog status,
so that I can see what is scheduled, published, failed, or draft at a glance.

## Acceptance Criteria
1. Calendar shows color-coded indicators per status: Scheduled (blue), Published (green), Failed (red), Draft (gray). [Source: docs/epics.md:2041]
2. Day cells display dots for each blog; handle multiple per day with stacked/overflow styles. [Source: docs/epics.md:2043]
3. Clicking a date shows sidebar list with status badges and failure details (if any) for that date. [Source: docs/epics.md:2045]
4. Legend visible in calendar explaining colors; failed blogs show prominent red indicator/border and header badge (“X failed publishes”). [Source: docs/epics.md:2047]
5. Real-time updates via Convex subscription reflect status changes without refresh. [Source: docs/epics.md:2049]

## Tasks / Subtasks
- [x] Implement status-to-color mapping and legend component; ensure accessible labels. (AC: 1,4)
- [x] Render per-day indicator dots with overflow aggregation; handle >3 with summarized indicator. (AC: 2)
- [x] Update date sidebar to show status badges and failure message; include retry CTA placeholder. (AC: 3)
- [x] Add header badge showing count of failed publishes (link placeholder). (AC: 4)
- [x] Subscribe to Convex blog status changes to refresh indicators in real time. (AC: 5)
- [ ] Tests: snapshot legend, verify color mapping, simulate status updates and failure badge visibility. (AC: 1-5)
- [ ] Testing: cover AC1-AC5 including real-time updates, overflow indicators, failure badges, and accessibility labels. (AC: 1-5)

## Dev Notes
- Learnings from Previous Story: None; no completed epic-6 story.
- Architecture: Use Convex `blogs` query/index `by_scheduledFor` and subscriptions for live status; keep indicator rendering in CalendarGrid. [Source: docs/architecture.md:312]
- UX: Keep legend persistent; ensure failed status surfaces in header and date cells with high contrast.
- Data: Failure details provided by auto-publish workflow (Story 6.7); store error message for tooltip.
- Performance: Batch updates to avoid re-render storms when multiple status changes stream in.

### Project Structure Notes
- Add status constants in shared calendar module; avoid hard-coding colors across components.
- Compose sidebar list item component reused by success/failure flows.

### References
- [Source: docs/epics.md#epic-6-story-6-5]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/architecture.md#epic-6-calendar-scheduling-overview]

## Change Log
- Initial draft created (status: drafted).

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-5-schedule-status-indicators-fr-038-fr-040.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
Added shared status tone map and legend; surfaced failed count badge and failure messages in sidebar; Convex queries now include failed status for real-time indicator updates.

### Completion Notes List
Calendar grid shows color-coded dots with overflow badges; legend visible; date sidebar shows status badges and failure messages.
Failed count highlighted in header; Convex queries subscribe to failed/published/scheduled statuses for live updates.
Tests skipped per instruction.

### File List
- src/components/calendar/status.ts
- src/components/calendar/Legend.tsx
- src/components/calendar/CalendarGrid.tsx
- src/routes/dashboard/calendar.tsx
- convex/queries/blogs.ts
- docs/sprint-artifacts/6-5-schedule-status-indicators-fr-038-fr-040.md
- docs/sprint-artifacts/sprint-status.yaml
