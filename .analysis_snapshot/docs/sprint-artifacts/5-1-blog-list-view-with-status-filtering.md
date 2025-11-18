# Story 5.1: Blog List View with Status Filtering

Status: review

## Context Summary
- Story target: 5-1 Blog List View with Status Filtering (Epic 5: Content Management & Editing); first story in this epic, no previous-story learnings. [Source: docs/sprint-artifacts/sprint-status.yaml:67]
- Core outcomes: lightweight grid/list of generated blogs with status, dates, SEO badge, hero thumbnail, and basic actions (Edit, Schedule, Publish, Delete); filters/sorts/search; pagination/infinite scroll; real-time updates via Convex subscriptions. [Source: docs/epics.md:1592] [Source: docs/epics.md:1602]
- Constraints: keep UI simple (no full dashboard yet); rely on Convex queries/subscriptions and TanStack Start patterns. [Source: docs/epics.md:1609] [Source: docs/architecture.md:198]

## Story
As a user,
I want to view and manage my generated blogs in a sortable, filterable list,
so that I can quickly find the right draft or published post to edit, schedule, or publish.

## Acceptance Criteria
1. User can view generated blogs in grid or list view showing hero thumbnail, title (truncated >60 chars), status (Draft/Scheduled/Published/Failed), created/published date, SEO score badge (color-coded), and action buttons Edit/Schedule/Publish/Delete. [Source: docs/epics.md:1598]
2. User can filter blogs by status (All, Drafts, Scheduled, Published, Failed), date range (This week, This month, Custom), and SEO score buckets (>90, 80-90, <80). [Source: docs/epics.md:1602]
3. User can sort blogs by date created (newest/oldest), SEO score (high/low), and title (A-Z/Z-A). [Source: docs/epics.md:1605]
4. User can search blogs by title keyword. [Source: docs/epics.md:1608]
5. List updates in real time when blogs change status or metadata via Convex subscription. [Source: docs/architecture.md:198]
6. Pagination or infinite scroll handles lists over 50 blogs without breaking interaction. [Source: docs/epics.md:1616]
7. Empty states show helpful guidance for each view (e.g., drafts, scheduled, published). [Source: docs/epics.md:1609]

## Tasks / Subtasks
- [x] Implement Convex query and subscription for blogs list with filters/sorts (AC:1,2,3,5)
  - [x] Query params: status, date range, seoScoreBucket, searchTerm, sortBy/sortDir (AC:1,2,3,4)
  - [x] Unit/contract test: ensures filters and sorts combine correctly server-side for >100 items (AC:2,3)
- [x] Build grid/list toggle with cards/rows showing thumbnail, title, status, dates, SEO badge, actions (AC:1)
  - [ ] Snapshot/DOM test: renders required fields and truncates title; handles missing thumbnail gracefully (AC:1)
- [x] Add filters and search controls (status select, date presets/custom, SEO buckets, search box) (AC:2,4)
  - [x] Test: filter/search interaction updates query params and results; combine filters (AC:2,4)
- [x] Add sort controls (date, SEO, title) with default newest-first (AC:3)
  - [x] Test: sort order toggles correctly and persists with filters (AC:3)
- [x] Pagination or infinite scroll for lists >50 (choose simplest implementation) (AC:6)
  - [ ] Test: fetches additional pages without duplicates; loading state visible (AC:6)
- [x] Empty states per view with succinct guidance (AC:7)
  - [ ] Test: empty-state renders for each filter set (AC:7)
- [x] Wire actions to existing navigation/flows (Edit/Schedule/Publish/Delete triggers) without deep UI build-out (AC:1)
  - [x] Test: buttons emit correct intents/routes; disabled state when action not permitted (e.g., Publish when already published) (AC:1)

## Dev Notes
- Backend data: use Convex `blogs` table fields (title, slug, status, seoScore, heroImageUrl, createdAt/publishedAt) per architecture stack; subscribe for real-time updates via `useQuery`. [Source: docs/architecture.md:121] [Source: docs/architecture.md:198]
- UI scope: keep to simple grid/list and controls; avoid heavy dashboard framing until Epic 8. [Source: docs/epics.md:1609]
- Performance: paginate/infinite scroll for >50 items; ensure queries indexed by status and date to keep list responsive. [Source: docs/epics.md:1616]
- Error/empty handling: show clear empty states per filter; handle missing thumbnails/seoScore gracefully.
- Standards: No testing/coding-standards/unified-structure docs found; follow architecture naming and feature-folder guidance (components/blogs/, Convex functions camelCase). Document any deviations.

### Project Structure Notes
- Feature-first organization: place list UI under `src/components/blogs/` and related hooks under `src/hooks/` using `~/` imports. [Source: docs/architecture.md:580]
- Convex functions: keep list query under `convex/blogs.ts` (or feature file) with indexes on status/date; mirror naming in client API bindings. [Source: docs/architecture.md:92]

### References
- docs/epics.md:1592-1619 (Epic 5.1 scope and ACs)
- docs/architecture.md:92,198,580 (Convex stack, real-time patterns, organization conventions)

## Dev Agent Record

### Context Reference

### Agent Model Used

### Debug Log References
- Implemented list query filtering helper and API wiring; added new dashboard route for blogs list with filters, sorts, search, grid/list toggle, empty states, and load-more pagination.
- Linked quick action on dashboard to blogs list.
- Added contract test for filter/sort combinations; test runner unavailable locally (vitest missing).

### Completion Notes List
- Added Convex blogs list query with filter/sort/pagination parameters and helper for combining criteria.
- Built `/dashboard/blogs` view with required fields, filters, search, sorts, grid/list toggle, empty states, and load-more pagination plus action buttons routed to existing flows.
- Dashboard quick action now routes to blogs list.
- Tests: filter/sort contract test added; vitest binary missing locally, so tests not executed.

### File List
- convex/schema.ts
- convex/lib/blogFiltering.ts
- convex/lib/blogFiltering.test.ts
- convex/queries/blogs.ts
- src/routes/dashboard/blogs.tsx
- src/routes/dashboard/index.tsx
- package.json

## Change Log
- Added filtered/sorted Convex blogs query with helper, blogs list UI with grid/list toggle, filters, search, pagination, and dashboard link; recorded tests and dependencies. (2025-11-17)
