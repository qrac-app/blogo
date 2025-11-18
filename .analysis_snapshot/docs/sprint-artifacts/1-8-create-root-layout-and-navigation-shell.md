# Story 1.8: Create Root Layout and Navigation Shell

Status: drafted

## Story

As a **developer**,  
I want **a root layout with navigation structure**,  
so that **feature pages have consistent chrome and routing works correctly**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Root layout configured with HTML structure | __root.tsx includes html, head, body |
| AC-2 | Navigation header component created | Header visible with logo and links |
| AC-3 | Responsive navigation works (desktop/mobile) | Test at different screen sizes |
| AC-4 | Routes configured for core pages | All routes render without 404 errors |
| AC-5 | Protected routes redirect unauthenticated users | Test /dashboard without login |

## Tasks / Subtasks

- [ ] **Task 1: Update Root Layout** 
  - [ ] Edit `src/routes/__root.tsx`
  - [ ] Add meta tags (viewport, charset, description)
  - [ ] Import Tailwind CSS globals
  - [ ] Configure font (Inter or Geist)

- [ ] **Task 2: Create Navigation Component**
  - [ ] Create `src/components/Navigation.tsx`
  - [ ] Add logo, nav links, user menu
  - [ ] Implement responsive hamburger menu
  - [ ] Add GitHub status badge placeholder

- [ ] **Task 3: Configure Core Routes**
  - [ ] Create route files:
    - `src/routes/index.tsx` (landing page)
    - `src/routes/dashboard/index.tsx`
    - `src/routes/login.tsx`
  - [ ] Add route guards for authentication

- [ ] **Task 4: Test Navigation**
  - [ ] Verify all routes accessible
  - [ ] Test responsive behavior
  - [ ] Verify route guards work

## Dev Notes

### Architecture Context

Root layout provides:
- Consistent page structure
- Navigation chrome
- Route protection
- Global providers (Convex, Auth)

[Source: docs/architecture.md#Complete Project Structure]

### References

- [Epic 1: Story 1.8](../epics.md#Story-18)
- [TanStack Router Documentation](https://tanstack.com/router/latest)

## Dev Agent Record

_To be filled during implementation_

---

**Change Log**: 2025-11-14 - Initial creation (SM agent)
