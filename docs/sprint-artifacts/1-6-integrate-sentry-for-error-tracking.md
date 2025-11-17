# Story 1.6: Integrate Sentry for Error Tracking

Status: drafted

## Story

As a **developer**,  
I want **Sentry integrated for error monitoring and performance tracking**,  
so that **I can debug production issues quickly**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Sentry SDK installed and configured | Package.json includes @sentry/react |
| AC-2 | Environment variables set (SENTRY_DSN, etc.) | Variables present in .env.local and Vercel |
| AC-3 | Errors captured and logged to Sentry | Test error appears in Sentry dashboard |
| AC-4 | Source maps uploaded for readable stack traces | Stack trace shows original TypeScript code |
| AC-5 | Performance monitoring active | Web Vitals visible in Sentry |

## Tasks / Subtasks

- [ ] **Task 1: Create Sentry Project**
  - [ ] Sign up at sentry.io (free tier)
  - [ ] Create new project, select "React"
  - [ ] Copy DSN from project settings

- [ ] **Task 2: Install Sentry SDK**
  - [ ] Run `npm install @sentry/react`
  - [ ] Configure Sentry in `src/lib/sentry.ts`:
    ```typescript
    import * as Sentry from "@sentry/react";
    
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.MODE,
      tracesSampleRate: 1.0,
    });
    ```

- [ ] **Task 3: Add Error Boundaries**
  - [ ] Wrap root app with Sentry.ErrorBoundary
  - [ ] Configure fallback UI for errors

- [ ] **Task 4: Configure Environment Variables**
  - [ ] Add to .env.local:
    ```
    VITE_SENTRY_DSN=[from Sentry project]
    ```
  - [ ] Add to Vercel dashboard for production

- [ ] **Task 5: Test Error Capture**
  - [ ] Create test button that throws error
  - [ ] Trigger error, verify appears in Sentry dashboard
  - [ ] Check stack trace is readable

## Dev Notes

### Architecture Context

Sentry provides production error tracking with:
- Unhandled exception capture
- Performance monitoring (Web Vitals)
- Error grouping and alerts

[Source: docs/architecture.md#Deployment Architecture]

### References

- [Epic 1: Story 1.6](../epics.md#Story-16)
- [Sentry React Documentation](https://docs.sentry.io/platforms/javascript/guides/react/)

## Dev Agent Record

_To be filled during implementation_

---

**Change Log**: 2025-11-14 - Initial creation (SM agent)
