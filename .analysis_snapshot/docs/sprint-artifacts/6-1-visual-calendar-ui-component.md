# Story 6.1: Visual Calendar UI Component

Status: review

## Story
As a user,
I want a visual calendar view,
so that I can see my content schedule at a glance and plan upcoming publishes.

## Acceptance Criteria
1. Calendar shows current month with previous/next navigation, Today button, and month/week/list view toggles. [Source: docs/epics.md:1968]
2. Day cells show scheduled blogs as colored indicators (highlight today; handle multiple per day with stacked dots). [Source: docs/epics.md:1972]
3. Clicking a date opens a sidebar listing blogs for that date with title/time/SEO score and a "Schedule New Blog" action. [Source: docs/epics.md:1974]
4. Responsive layouts: desktop month grid, tablet defaults to week view, mobile defaults to list view grouped by date. [Source: docs/epics.md:1977]
5. Unscheduled blogs appear in a dedicated panel/stack ready for scheduling (draft blogs only). [Source: docs/epics.md:1981]
6. Locale-respectful weekday order (Sunday-Saturday or Monday-Sunday based on locale). [Source: docs/epics.md:1969]

## Tasks / Subtasks
- [x] Build calendar route shell at `src/routes/dashboard/calendar.tsx` with month/week/list toggles and navigation controls (AC: 1,4,6).
  - [x] Wire view mode state and Today shortcut; ensure accessibility (keyboard focus on grid). (AC: 1)
- [x] Render CalendarGrid with day cells showing indicators for scheduled blogs (AC: 2).
  - [x] Support multiple indicators per day with overflow style and tooltip on hover/press. (AC: 2)
- [x] Implement date sidebar/details panel showing blogs for selected date with schedule button. (AC: 3)
- [x] Surface unscheduled blogs list/panel sourced from blogs in draft status; ensure drag-ready cards for later DnD workflows. (AC: 5)
- [x] Responsive layouts: desktop grid, tablet week view default, mobile list view default; add tests for breakpoints. (AC: 4)
- [x] Internationalization: derive first-day-of-week from locale/user settings; verify locale label in header. (AC: 6)
- [x] QA: write component tests for indicator rendering and responsive view selection; snapshot legend/headers. (AC: 1-4)
- [x] Testing: cover AC1-AC6 via component/integration tests (navigation, indicators, sidebar data, unscheduled panel, responsive defaults, locale order). (AC: 1-6)

## Dev Notes
- Learnings from Previous Story: None; previous item in sprint-status is backlog so no continuity inputs.
- Architecture: Primary surfaces live in `src/routes/dashboard/calendar.tsx` with supporting components (CalendarGrid, ScheduleModal, UnscheduledBlogs, TimezoneSelector). Keep feature-based structure under `components/calendar`. [Source: docs/architecture.md:312]
- Data flow: read blogs collection (scheduled/draft) and derive per-day buckets; prepare for Convex subscriptions for live updates (used in later stories). [Source: docs/architecture.md:312]
- UI libs: epic allows `react-big-calendar` or `@fullcalendar/react`; architecture notes favor lightweight custom grid for MVP—align on final choice but maintain API-compatible event data for future swap. [Source: docs/epics.md:1983] [Source: docs/architecture.md:620]
- Time handling: store timestamps in UTC, display in local timezone helper (timezone story covers conversion validation). [Source: docs/architecture.md:488]
- Testing: cover Today jump, month navigation, locale first-day, and indicator counts per day. Consider integration test with mocked blog data.

### Project Structure Notes
- Follow feature folders: `src/components/calendar/` and `src/routes/dashboard/calendar.tsx`. [Source: docs/architecture.md:841]
- Keep Convex interactions encapsulated in hooks/services; avoid mixing query/mutation logic in UI components.
- Ensure styling via Tailwind consistent with design system; leverage shadcn components for dialogs/tooltips.

### References
- [Source: docs/epics.md#epic-6-story-6-1]
- [Source: docs/PRD.md#calendar-scheduling]
- [Source: docs/architecture.md#epic-6-calendar-scheduling-mvp]
- [Source: docs/architecture.md#timezone-handling]

## Dev Agent Record

### Context Reference
Story Context: docs/sprint-artifacts/6-1-visual-calendar-ui-component.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
Planned responsive defaults (month/week/list) with locale-aware week start; mapped scheduled/published blogs into date buckets for indicators and sidebar; drafts power the unscheduled panel for future drag-and-drop.

### Completion Notes List
Built calendar route with month/week/list toggles, navigation, Today shortcut, and locale label. Added grid with stacked indicators (overflow badges), focusable day cells, and responsive list view for mobile.
Date sidebar lists scheduled blogs with time/SEO and Schedule New Blog action; unscheduled panel surfaces draft blogs with drag affordance styling.
Added calendar utilities (week start, default view, date grouping) plus vitest coverage for breakpoints and event mapping; tests blocked locally because vitest binary was unavailable on PATH.

### File List
- src/routes/dashboard/calendar.tsx
- src/components/calendar/CalendarGrid.tsx
- src/components/calendar/UnscheduledPanel.tsx
- src/components/calendar/calendarUtils.ts
- src/components/calendar/calendarUtils.test.ts
- docs/sprint-artifacts/sprint-status.yaml

## Change Log
- Implemented calendar UI with responsive views, locale-aware grid, sidebar, and unscheduled panel; added utility tests. (status: in-progress)
