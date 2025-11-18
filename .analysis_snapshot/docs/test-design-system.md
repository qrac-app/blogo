# System-Level Test Design - blogo

**Date:** 2025-11-14  
**Architect:** Murat (Master Test Architect)  
**Project:** blogo - AI-Powered Blog Generator  
**Phase:** Solutioning (Phase 3 - Pre-Gate Check)  
**Status:** Draft

---

## Executive Summary

This document assesses the testability of blogo's architecture before solutioning gate approval. The system demonstrates **strong controllability and reliability** through Convex's serverless architecture and durable workflows. However, **one critical blocker (Score 9)** and **two high-priority risks (Score 6)** require immediate mitigation.

**Gate Recommendation:** ⚠️ **CONCERNS** - Proceed with mandatory mitigations for timezone handling (CRITICAL) and AI mocking strategy (HIGH).

**Key Findings:**
- ✅ **Testability Strengths**: Convex database seeding, durable workflows, atomic operations, real-time observability
- 🚨 **CRITICAL BLOCKER (Score 9)**: Timezone handling in calendar scheduling (publish-at-wrong-time risk)
- ⚠️ **HIGH RISKS (Score 6×2)**: AI API cost control in testing, non-deterministic AI outputs
- ⚠️ **MEDIUM RISKS (Score 4×2)**: Performance monitoring gaps, Sentry configuration details missing

---

## Testability Assessment

### 1. Controllability: ✅ PASS

**Definition**: Can we control system state to set up test scenarios?

#### Strengths

✅ **Convex Database Seeding**
- Convex mutations allow programmatic data setup
- API actions can create users, blogs, GitHub connections deterministically
- Example: `await ctx.db.insert("blogs", testBlog)` in test setup

✅ **Auth State Management**
- Better Auth allows session injection via cookies
- GitHub OAuth can use test accounts or mocked flows
- Playwright `storageState` enables instant auth bypass

✅ **Workflow Triggering**
- Convex Workflow can be invoked programmatically
- Example: `await workflow.start(ctx, internal.workflows.batchGenerate, { topics })`
- No need to trigger via UI - direct API calls for speed

✅ **Isolated Test Environments**
- Cloudflare R2: Separate test buckets (`blogo-images-test`)
- GitHub API: Dedicated test repositories
- Convex: Separate deployment for testing (`blogo-test`)

#### Concerns

⚠️ **AI API Cost Control**
- **Risk**: Tests calling OpenRouter ($0.084/blog), Firecrawl ($0.03), Gemini ($0.039) = ~$0.15 per test run
- **Impact**: CI runs 100+ tests daily = $15/day = $450/month wasted
- **Mitigation**: HAR (HTTP Archive) recording + replay for AI responses
  - Record live API responses once, replay in tests (cost-free)
  - Use Playwright's `routeFromHAR()` or Cypress `cy.intercept()` with fixtures
  - Only call live APIs in weekly integration suite, not per-commit CI
- **Probability**: 3 (will happen without mitigation), **Impact**: 2 (cost manageable but wasteful)
- **Risk Score**: 3 × 2 = **6 (HIGH PRIORITY)** ⚠️

⚠️ **Non-Deterministic AI Outputs**
- **Risk**: Claude generates different blog content each run → snapshot tests fail randomly
- **Impact**: Cannot assert exact content match, tests become flaky
- **Mitigation**:
  1. Snapshot testing with approved fixtures (store expected output)
  2. Structural validation (check headings exist, word count 1500-2500, SEO score >80)
  3. Semantic similarity scoring (embed content, assert cosine similarity >0.9)
  4. Use live APIs only for exploratory tests (manual approval)
- **Probability**: 3 (always varies), **Impact**: 2 (test stability affected)
- **Risk Score**: 3 × 2 = **6 (HIGH PRIORITY)** ⚠️

**Controllability Verdict:** ✅ **PASS** - Strong controllability with clear mitigation path for AI testing

---

### 2. Observability: ⚠️ CONCERNS

**Definition**: Can we inspect system state to validate test outcomes?

#### Strengths

✅ **Real-Time Progress Tracking**
- `generationProgress` table exposes AI pipeline phases
- Convex subscriptions update UI without polling
- Example: `useQuery(api.progress.getProgress, { blogId })` streams live updates

✅ **Convex Built-In Logging**
- All mutations, actions, workflows logged automatically
- Dashboard shows function execution times, error traces
- Searchable logs with userId, timestamp, event context

✅ **Deterministic State Queries**
- Can query Convex DB at any point: `const blog = await ctx.db.get(blogId)`
- No caching surprises (Convex guarantees consistency)
- Test assertions can read exact database state

#### Concerns

⚠️ **Performance Monitoring Gaps**
- **Risk**: No APM (Application Performance Monitoring) tool specified
- **Impact**: Cannot validate NFR: "Page loads <2s", "Blog generation <3 min"
- **Mitigation**:
  - Add **k6** for load testing (SLO/SLA enforcement)
  - Add **Lighthouse** CI integration for Core Web Vitals (LCP, FID, CLS)
  - Playwright `performance.timing` API for client-side metrics
- **Probability**: 2 (might miss performance regressions), **Impact**: 2 (degraded UX)
- **Risk Score**: 2 × 2 = **4 (MEDIUM PRIORITY)** ⚠️

⚠️ **Sentry Configuration Incomplete**
- **Risk**: Error tracking mentioned but setup details missing (DSN, environments, sampling)
- **Impact**: May not capture workflow failures, AI API errors, or client crashes
- **Mitigation**:
  - Document Sentry setup in architecture (client + server configs)
  - Validate error capture in tests: trigger 500 error → assert Sentry event
  - Define sampling strategy (100% errors, 10% transactions for MVP)
- **Probability**: 2 (setup might be incomplete), **Impact**: 2 (slower debugging)
- **Risk Score**: 2 × 2 = **4 (MEDIUM PRIORITY)** ⚠️

**Observability Verdict:** ⚠️ **CONCERNS** - Strong foundation but performance monitoring and error tracking need detail

---

### 3. Reliability: ❌ FAIL (CRITICAL BLOCKER)

**Definition**: Can tests execute reliably without flakiness or race conditions?

#### Strengths

✅ **Durable Workflows**
- Convex Workflow survives server restarts (state persisted)
- Automatic retry with exponential backoff (3 attempts: 2s, 4s, 8s)
- Example: `await step.runAction(internal.ai.generate, { blogId }, { retry: true })`

✅ **Atomic Database Operations**
- Convex transactions prevent partial state (`ctx.db.insert` + `ctx.db.update` atomic)
- No race conditions in blog creation + GitHub connection updates

✅ **Idempotent GitHub Commits**
- Committing same MDX file multiple times is safe (Git detects duplicates)
- Retry-safe for deployment automation

#### Critical Blocker

🚨 **CRITICAL: Timezone Handling in Calendar Scheduling**

**Risk Description:**
- Users schedule blogs in local timezone (e.g., "Publish at 9 AM PST on Nov 15")
- System converts to UTC timestamp: `Math.floor(localDateTime.getTime() / 1000)`
- Convex cron job checks every 5 minutes: `scheduledFor <= now`
- **Failure Modes:**
  1. DST boundary bugs (user schedules Nov 5, 9 AM PST → off by 1 hour if DST ends)
  2. Date-line crossing (user schedules "tomorrow 9 AM" in Hawaii → publishes today)
  3. Leap second handling (rare but can cause off-by-one-second failures)
  4. Browser timezone detection failure (user in Tokyo, browser reports UTC)

**Impact:**
- Blogs publish at wrong time (8 AM instead of 9 AM)
- Blogs publish on wrong day (Nov 14 instead of Nov 15)
- User-facing disaster: "My Black Friday post published a day late!"
- No rollback mechanism once published to GitHub (commit is live)

**Evidence:**
- Architecture shows: `localDateTime = new Date(`${date.toISOString().split('T')[0]}T${time}`)`
- This is **NOT timezone-aware** - assumes browser timezone matches user intent
- No validation that user's timezone matches system timezone

**Probability:** 3 (complex logic with edge cases)  
**Impact:** 3 (user-facing, no workaround, critical user journey)  
**Risk Score:** 3 × 3 = **9 (CRITICAL BLOCKER)** 🚨

**Mandatory Mitigation:**
1. **Explicit Timezone Selection**
   - Add timezone dropdown (use `Intl.DateTimeFormat().resolvedOptions().timeZone`)
   - Store user's timezone in profile: `userTimezone: "America/Los_Angeles"`
   - Convert with `date-fns-tz`: `zonedTimeToUtc(scheduledDate, userTimezone)`

2. **Comprehensive Timezone Tests (Playwright/Cypress)**
   ```typescript
   test('schedule blog across timezones', async ({ page }) => {
     // Test PST (UTC-8)
     await scheduleAndVerify(page, '2025-11-15T09:00', 'America/Los_Angeles', '2025-11-15T17:00Z');
     
     // Test EST (UTC-5)
     await scheduleAndVerify(page, '2025-11-15T09:00', 'America/New_York', '2025-11-15T14:00Z');
     
     // Test GMT+12 (Fiji)
     await scheduleAndVerify(page, '2025-11-15T09:00', 'Pacific/Fiji', '2025-11-14T21:00Z');
     
     // Test DST boundary (Nov 5, 2025 - PST ends DST)
     await scheduleAndVerify(page, '2025-11-05T09:00', 'America/Los_Angeles', '2025-11-05T17:00Z');
   });
   ```

3. **Validation UI**
   - Show user: "Your blog will publish at **9:00 AM PST (5:00 PM UTC)** on **Nov 15, 2025**"
   - Require explicit confirmation before scheduling
   - Display countdown timer: "Publishes in 2 days, 3 hours"

4. **Backend Validation**
   - Convex action validates: `scheduledFor > now` (prevent past scheduling)
   - Convex cron logs: `Publishing blog ${blogId} scheduled for ${scheduledFor} (UTC)`

**Deadline:** **BEFORE Sprint 0** - This blocks release

**Owner:** Backend Lead + QA Lead (joint ownership)

**Verification:**
- [ ] All 10+ timezone tests pass (PST, EST, UTC, GMT+12, GMT-12, DST boundaries)
- [ ] Manual testing with VPN in 3 countries (US, UK, Japan)
- [ ] Timezone mismatch alerts implemented (warn if browser != user profile timezone)

**Reliability Verdict:** ❌ **FAIL** - Critical timezone bug blocks solutioning gate until mitigated

---

## Architecturally Significant Requirements (ASRs)

ASRs are quality requirements that drive architecture decisions and pose testability challenges.

### ASR-1: Performance - Blog Generation Speed

**Requirement:** "Blog generation: <3 minutes for single blog, <5 minutes for batch of 10"

**Architectural Impact:**
- Drives parallel execution via Convex Workflow (`Promise.all` for 10 blogs)
- Drives AI model selection (Claude Haiku 4.5 faster than Sonnet)
- Drives network-first patterns (pre-fetch, concurrent API calls)

**Testability Strategy:**
- **Unit Tests**: Validate parallel logic (mock AI calls, assert Promise.all)
- **Integration Tests**: Time AI pipeline with mocked responses (should complete <30s without live APIs)
- **E2E Tests (Performance Suite)**: Use k6 or Playwright with live APIs
  - Generate 1 blog → assert completion <3 min
  - Generate 10 blogs → assert completion <5 min
  - Run weekly (not per-commit due to cost)

**Risk Score:** Probability 2 (optimistic estimates), Impact 2 (bad UX if missed) = **Score 4 (MEDIUM)**

---

### ASR-2: Security - OAuth Token Encryption

**Requirement:** "GitHub OAuth tokens encrypted at rest in Convex database"

**Architectural Impact:**
- Better Auth handles encryption automatically
- Tokens never exposed to client (stored in Convex backend only)
- Session tokens use HTTP-only cookies (prevent XSS)

**Testability Strategy:**
- **Security Tests (Playwright E2E)**:
  ```typescript
  test('GitHub token never exposed to client', async ({ page }) => {
    await loginAndConnectGitHub(page);
    
    // Inspect localStorage, sessionStorage, window object
    const leakedToken = await page.evaluate(() => {
      return JSON.stringify({ localStorage, sessionStorage, window });
    });
    
    expect(leakedToken).not.toContain('gho_'); // GitHub token prefix
    expect(leakedToken).not.toContain('access_token');
  });
  
  test('OAuth tokens encrypted in database', async ({ apiRequest }) => {
    const connection = await apiRequest.get('/api/github/connection');
    const data = await connection.json();
    
    // Token should be encrypted (not raw GitHub token format)
    expect(data.accessToken).not.toMatch(/^gho_[A-Za-z0-9]{36}$/);
  });
  ```

**Risk Score:** Probability 1 (Better Auth handles this), Impact 3 (critical breach if leaked) = **Score 3 (LOW with mitigation)**

---

### ASR-3: Scalability - 100 Concurrent Users

**Requirement:** "Support 100 concurrent users generating blogs"

**Architectural Impact:**
- Convex auto-scales (no manual config needed)
- Vercel auto-scales frontend (serverless)
- Rate limiting prevents API abuse

**Testability Strategy:**
- **Load Testing (k6)**:
  ```javascript
  export const options = {
    stages: [
      { duration: '2m', target: 50 },  // Ramp up to 50 VUs
      { duration: '5m', target: 100 }, // Stay at 100 VUs
      { duration: '2m', target: 0 },   // Ramp down
    ],
    thresholds: {
      http_req_duration: ['p(95)<2000'], // 95% requests <2s
      http_req_failed: ['rate<0.01'],    // Error rate <1%
    },
  };
  
  export default function () {
    http.post(`${__ENV.BASE_URL}/api/generate`, {
      topic: 'AI trends 2026',
    }, { headers: { Authorization: `Bearer ${__ENV.TEST_TOKEN}` } });
    
    sleep(1); // Think time
  }
  ```

**Risk Score:** Probability 1 (Convex/Vercel handle scale), Impact 2 (degraded UX if fails) = **Score 2 (LOW)**

---

### ASR-4: Reliability - Durable Workflow Execution

**Requirement:** "Workflows survive server restarts, auto-retry on failures"

**Architectural Impact:**
- Convex Workflow component persists state
- Exponential backoff: 3 retries (2s, 4s, 8s)
- Idempotent operations (safe to retry)

**Testability Strategy:**
- **Integration Tests**:
  ```typescript
  test('workflow retries on transient failure', async ({ request }) => {
    let attemptCount = 0;
    
    // Mock AI API to fail twice, succeed on 3rd attempt
    await page.route('**/api/ai/generate', (route) => {
      attemptCount++;
      if (attemptCount < 3) {
        route.fulfill({ status: 503, body: JSON.stringify({ error: 'Service Unavailable' }) });
      } else {
        route.fulfill({ status: 200, body: JSON.stringify({ content: 'Blog content...' }) });
      }
    });
    
    await request.post('/api/workflows/generate', { data: { blogId: 'test-123' } });
    
    // Should succeed after 3 attempts
    const blog = await request.get('/api/blogs/test-123');
    expect(blog.status()).toBe(200);
    expect(attemptCount).toBe(3);
  });
  ```

**Risk Score:** Probability 1 (Convex Workflow proven), Impact 2 (user retries manually if fails) = **Score 2 (LOW)**

---

## Test Levels Strategy

Based on architecture (TanStack Start + Convex + AI APIs), recommend test distribution:

### Unit Tests: **40%** (Business Logic + Pure Functions)

**Tools:** Vitest (fast, ESM-native, Vite-aligned)

**Coverage:**
- SEO scoring algorithm (`calculateSEOScore`)
- Slug generation (`titleToSlug`)
- Date/timezone conversion (`localToUTC`)
- Risk scoring (`calculateRiskScore`)
- Markdown/MDX parsing helpers

**Rationale:** High coverage for complex logic (timezone, SEO scoring) prevents bugs early.

**Example:**
```typescript
// seo-scoring.test.ts
describe('calculateSEOScore', () => {
  it('should score keyword density correctly', () => {
    const content = 'AI tools for developers. Best AI tools. AI tools guide.';
    const keyword = 'AI tools';
    
    const score = calculateSEOScore(content, keyword);
    
    expect(score.keywordDensity).toBeCloseTo(1.5, 1); // 1.5% density
    expect(score.totalScore).toBeGreaterThan(80);
  });
});
```

---

### Integration Tests (API/Convex Functions): **35%**

**Tools:** Vitest + Convex Test Harness (server-side testing)

**Coverage:**
- Convex queries (`api.blogs.list`, `api.github.getConnection`)
- Convex mutations (`api.blogs.create`, `api.users.updateProfile`)
- Convex actions (`api.ai.generateContent`, `api.github.commitBlog`)
- Workflow execution (mocked AI APIs, verify state transitions)

**Rationale:** Validate business logic without UI overhead. Faster than E2E, realistic API contracts.

**Example:**
```typescript
// blogs.test.ts (Convex test)
import { convexTest } from 'convex-test';
import { api } from './_generated/api';

describe('Blogs API', () => {
  it('should create blog with valid data', async () => {
    const t = convexTest();
    
    const userId = await t.run(async (ctx) => {
      return await ctx.db.insert('users', { email: 'test@example.com' });
    });
    
    const blogId = await t.mutation(api.blogs.create, {
      userId,
      title: 'Test Blog',
      content: 'Blog content...',
    });
    
    const blog = await t.query(api.blogs.get, { blogId });
    expect(blog.title).toBe('Test Blog');
    expect(blog.status).toBe('draft');
  });
});
```

---

### End-to-End Tests: **25%** (Critical User Journeys)

**Tools:** Playwright (multi-browser, network interception, parallel execution)

**Coverage:**
- **P0 Journeys** (10 tests, <10 min total):
  - User signup → GitHub OAuth → Generate blog → Publish to GitHub
  - User schedules blog → Cron triggers publish → Verify GitHub commit
  - Batch generation (5 blogs) → All complete with SEO scores >80

- **P1 Journeys** (15 tests, <20 min total):
  - Edit blog in TipTap → Save → Verify Convex update
  - Drag-drop blog onto calendar → Verify scheduled date
  - Disconnect GitHub → Reconnect → Verify token refresh

**Rationale:** E2E validates full stack but slow/brittle. Limit to critical revenue paths.

**Example:**
```typescript
// e2e/publish-blog.spec.ts
test('user publishes blog to GitHub', async ({ page, apiRequest }) => {
  // Setup via API (fast)
  const user = await seedUser({ hasGitHubConnected: true });
  const blog = await seedBlog({ userId: user.id, status: 'draft' });
  
  await authenticateAs(page, user);
  
  // Network-first: Intercept BEFORE action
  const commitPromise = page.waitForResponse('**/api/github/commit');
  
  await page.goto(`/blog/${blog.id}`);
  await page.click('[data-testid="publish-now"]');
  
  // Wait for commit (deterministic)
  const commitResponse = await commitPromise;
  expect(commitResponse.status()).toBe(200);
  
  // Verify UI feedback
  await expect(page.getByText('Published successfully')).toBeVisible();
  await expect(page.getByText(/Deployed in \d+s/)).toBeVisible();
});
```

---

### Performance Tests: **Weekly (Not Per-Commit)**

**Tools:** k6 (load/stress/spike), Lighthouse CI (Core Web Vitals)

**Coverage:**
- Load testing: 100 concurrent users generating blogs
- Stress testing: Find breaking point (500+ users?)
- Spike testing: Sudden traffic surge (Product Hunt launch)
- Lighthouse: Validate LCP <2s, FID <100ms, CLS <0.1

**Rationale:** Expensive (live APIs) and slow (5-10 min runs). Run weekly or pre-release.

---

## NFR Testing Approach

### Security Testing

**Tools:** Playwright (E2E), OWASP ZAP (automated scan), npm audit (CI)

**Approach:**
1. **Authentication/Authorization (Playwright E2E)**
   - Test: Unauthenticated users redirected from `/dashboard`
   - Test: Users can only access own blogs (RBAC)
   - Test: GitHub tokens never exposed in localStorage/DOM
   - Test: Session expires after 7 days (mock clock fast-forward)

2. **Input Validation (Playwright E2E)**
   - Test: SQL injection in search field (`'; DROP TABLE users; --`)
   - Test: XSS in blog content (`<script>alert("XSS")</script>`)
   - Test: Path traversal in image upload (`../../etc/passwd`)

3. **Vulnerability Scanning (CI)**
   - Run `npm audit` on every commit (fail if critical/high)
   - Run OWASP ZAP weekly against staging (report vulnerabilities)

**Pass Criteria:**
- ✅ All auth tests pass (100%)
- ✅ No critical/high vulnerabilities in npm audit
- ✅ OWASP ZAP scan shows no high-severity issues

---

### Performance Testing

**Tools:** k6 (backend load), Lighthouse CI (frontend), Playwright performance API

**Approach:**
1. **Backend Performance (k6)**
   - Load test: 100 VUs, 5 min, assert p95 <2s
   - Stress test: Ramp up until errors >1%
   - Blog generation: Assert single blog <3 min, batch of 10 <5 min

2. **Frontend Performance (Lighthouse CI)**
   - Run on every PR: Assert LCP <2s, FID <100ms, CLS <0.1
   - Performance budget: JavaScript <300KB, images <500KB

3. **E2E Performance (Playwright)**
   ```typescript
   test('dashboard loads in <2s', async ({ page }) => {
     const start = Date.now();
     await page.goto('/dashboard');
     await page.waitForLoadState('networkidle');
     const duration = Date.now() - start;
     
     expect(duration).toBeLessThan(2000);
   });
   ```

**Pass Criteria:**
- ✅ k6: p95 request duration <2s, error rate <1%
- ✅ Lighthouse: All Core Web Vitals in "Good" range
- ✅ Blog generation meets SLA (<3 min single, <5 min batch)

---

### Reliability Testing

**Tools:** Playwright (error handling), Chaos Engineering (optional)

**Approach:**
1. **Error Handling (Playwright)**
   - Test: 500 error on AI API → User sees "Generation failed. Retry?"
   - Test: Network offline → User sees "You are offline. Changes will sync."
   - Test: Rate limit (429) → User sees "Too many requests. Wait 5 min."

2. **Retry Logic (Integration Tests)**
   - Mock transient failures (503) → Assert 3 retries → eventual success
   - Mock permanent failures (401) → Assert no retries, clear error

3. **Circuit Breaker (Integration Tests)**
   - Trigger 5 consecutive failures → Assert circuit opens → No more retries

4. **Health Checks (API Tests)**
   - Test: `/api/health` returns 200 with `{ status: "healthy" }`
   - Test: Database down → `/api/health` returns 503

**Pass Criteria:**
- ✅ Error handling tests pass (100%)
- ✅ Retry logic verified (3 attempts with backoff)
- ✅ Health endpoint responds correctly

---

### Maintainability Testing

**Tools:** GitHub Actions (coverage, duplication, audit), Sentry (observability)

**Approach:**
1. **Test Coverage (CI)**
   - Run `npm run test:coverage` → Assert >80%
   - Fail PR if coverage drops >5%

2. **Code Duplication (CI)**
   - Run `jscpd src/ --threshold 5` → Fail if >5% duplication

3. **Vulnerability Audit (CI)**
   - Run `npm audit` → Fail if critical/high vulnerabilities

4. **Observability Validation (Playwright)**
   ```typescript
   test('errors reported to Sentry', async ({ page }) => {
     const sentryEvents = [];
     page.on('console', (msg) => {
       if (msg.text().includes('SENTRY_CAPTURE:')) {
         sentryEvents.push(msg.text());
       }
     });
     
     // Trigger error
     await page.route('**/api/blogs', (route) => {
       route.fulfill({ status: 500 });
     });
     
     await page.goto('/dashboard');
     
     // Assert error captured
     expect(sentryEvents.length).toBeGreaterThan(0);
   });
   ```

**Pass Criteria:**
- ✅ Test coverage ≥80%
- ✅ Code duplication <5%
- ✅ No critical/high vulnerabilities
- ✅ Sentry error tracking validated

---

## Test Environment Requirements

### Development Environment

**Purpose:** Local testing during development

**Setup:**
- Convex dev deployment (`npx convex dev`)
- Local Vite dev server (`npm run dev`)
- Mocked AI APIs (HAR fixtures, no live calls)
- Test GitHub repository (`blogo-test-repo`)
- Test Cloudflare R2 bucket (`blogo-images-dev`)

**Characteristics:**
- Fast feedback (<10s for unit tests)
- No external API costs
- Parallel-safe (each dev has isolated Convex deployment)

---

### CI Environment (GitHub Actions)

**Purpose:** Automated testing on every commit

**Setup:**
- Convex preview deployment (per PR)
- Playwright browsers (chromium, firefox, webkit)
- HAR fixtures for AI APIs (no live calls)
- Test GitHub repository (shared, cleaned between runs)
- Secrets: `CONVEX_URL`, `GITHUB_TEST_TOKEN`, `SENTRY_DSN`

**Characteristics:**
- Runs on: push to main, PRs, daily cron (full suite)
- Parallel execution (`--workers=4` for Playwright)
- Artifacts: Test reports, screenshots, traces uploaded

**CI Stages:**
1. **Fast Feedback (<5 min)**
   - Unit tests (Vitest)
   - Lint + type-check
   - Build verification

2. **Integration Tests (<15 min)**
   - Convex function tests
   - API contract tests
   - Workflow execution tests

3. **E2E Tests (<30 min)**
   - P0 tests (critical paths, always run)
   - P1 tests (important features, run on main)
   - P2 tests (regression, run nightly)

---

### Staging Environment

**Purpose:** Pre-production validation with live integrations

**Setup:**
- Convex production deployment (`blogo-staging`)
- Vercel preview deployment
- **Live AI APIs** (budget: $50/week for staging tests)
- Real GitHub repository (`blogo-staging-test`)
- Real Cloudflare R2 bucket (`blogo-images-staging`)

**Characteristics:**
- Used for: Performance tests, load tests, manual QA
- Runs: Weekly full suite + pre-release smoke tests
- Resets: Database cleaned weekly (Friday EOD)

**Staging Test Suite:**
- Full E2E suite (P0 + P1 + P2, ~60 tests)
- k6 load tests (100 VUs, 5 min)
- Lighthouse CI (all pages)
- Manual exploratory testing (QA team)

---

## Testability Concerns (Gate Blockers)

### 1. 🚨 CRITICAL BLOCKER: Timezone Handling (Score 9)

**Status:** ❌ **BLOCKS GATE**

**Concern:** Calendar scheduling converts local time to UTC without proper timezone handling. Risk of publish-at-wrong-time bugs.

**Evidence:**
- Code: `localDateTime = new Date(`${date}T${time}`)`
- Missing: User timezone selection, DST boundary handling, date-line crossing validation

**Impact:** User-facing disaster if blog publishes wrong day/time. No rollback once committed to GitHub.

**Mitigation Required:**
- [ ] Add timezone dropdown with `Intl` API
- [ ] Use `date-fns-tz` for conversions (`zonedTimeToUtc`)
- [ ] Comprehensive timezone tests (PST, EST, UTC, GMT+12, DST boundaries)
- [ ] Validation UI showing UTC equivalent + countdown timer
- [ ] Backend validation preventing past scheduling

**Owner:** Backend Lead + QA Lead  
**Deadline:** Before Sprint 0  
**Verification:** All 10+ timezone tests pass, manual VPN testing in 3 countries

---

### 2. ⚠️ HIGH RISK: AI API Cost Control (Score 6)

**Status:** ⚠️ **CONCERNS**

**Concern:** Tests calling live AI APIs accumulate $15/day = $450/month in CI costs.

**Evidence:**
- Cost per blog: $0.084 (OpenRouter + Firecrawl + Gemini)
- CI runs 100+ tests daily
- No HAR recording strategy defined

**Impact:** Wasteful spending, slow CI runs (API latency), flaky tests (API rate limits).

**Mitigation Required:**
- [ ] Record AI API responses as HAR fixtures (one-time recording)
- [ ] Replay HAR in tests via `routeFromHAR()` (Playwright) or `cy.intercept()` (Cypress)
- [ ] Live APIs only in weekly integration suite (not per-commit)
- [ ] Budget monitoring: Alert if staging API costs >$50/week

**Owner:** QA Lead  
**Deadline:** Sprint 0 (before full test suite)  
**Verification:** CI runs without live AI API calls, HAR fixtures cover all scenarios

---

### 3. ⚠️ HIGH RISK: Non-Deterministic AI Outputs (Score 6)

**Status:** ⚠️ **CONCERNS**

**Concern:** Claude generates different content each run. Snapshot tests will fail randomly.

**Evidence:**
- AI models use temperature >0 (non-deterministic)
- No guidance on handling variability in tests

**Impact:** Flaky tests, broken CI, false positives/negatives.

**Mitigation Required:**
- [ ] Snapshot testing with approved fixtures (store expected output)
- [ ] Structural validation (headings exist, word count 1500-2500, SEO score >80)
- [ ] Semantic similarity scoring (embed + cosine similarity >0.9)
- [ ] Live APIs only for exploratory tests (manual approval)

**Owner:** QA Lead  
**Deadline:** Sprint 0  
**Verification:** AI generation tests stable across 10 runs, no random failures

---

### 4. ⚠️ MEDIUM RISK: Performance Monitoring Gaps (Score 4)

**Status:** ⚠️ **CONCERNS**

**Concern:** No APM tool defined. Cannot validate NFR: "Page loads <2s", "Blog generation <3 min".

**Evidence:**
- Architecture mentions Sentry but not performance monitoring
- No k6 or Lighthouse CI setup described

**Impact:** May ship performance regressions. Bad UX (slow loads, timeouts).

**Mitigation Required:**
- [ ] Add k6 load testing (SLO/SLA enforcement)
- [ ] Add Lighthouse CI (Core Web Vitals on every PR)
- [ ] Playwright performance timing API for E2E metrics
- [ ] Define performance budgets (JS <300KB, images <500KB)

**Owner:** Architect + QA Lead  
**Deadline:** Sprint 1 (after MVP functional testing)  
**Verification:** k6 tests run weekly, Lighthouse CI fails PRs below budgets

---

### 5. ⚠️ MEDIUM RISK: Sentry Configuration Incomplete (Score 4)

**Status:** ⚠️ **CONCERNS**

**Concern:** Error tracking mentioned but setup details missing (DSN, sampling, environments).

**Evidence:**
- Architecture: "Sentry React integration" but no config details
- Unknown: How workflow failures are captured, sampling strategy, alert routing

**Impact:** May not capture critical errors. Slower debugging, missed incidents.

**Mitigation Required:**
- [ ] Document Sentry setup (client + server configs)
- [ ] Define sampling strategy (100% errors, 10% transactions)
- [ ] Validate error capture in tests (trigger 500 → assert Sentry event)
- [ ] Configure alerts (Slack/PagerDuty for critical errors)

**Owner:** Architect  
**Deadline:** Sprint 1  
**Verification:** Sentry dashboard shows workflow failures, client errors, performance traces

---

## Recommendations for Sprint 0

### Critical (Must-Do Before Any Feature Work)

1. **Fix Timezone Handling** 🚨
   - Priority: **P0 (CRITICAL BLOCKER)**
   - Effort: 3 days (1 day implementation, 2 days comprehensive testing)
   - Deliverable: User timezone selection, `date-fns-tz` integration, 10+ tests passing
   - Blocker: Cannot proceed with calendar scheduling feature until resolved

2. **Set Up AI API Mocking** ⚠️
   - Priority: **P0 (HIGH RISK)**
   - Effort: 2 days (record HAR fixtures, configure CI)
   - Deliverable: HAR fixtures for Claude/Firecrawl/Gemini, Playwright `routeFromHAR()` setup
   - Impact: Prevents $450/month waste, speeds up CI, stabilizes tests

3. **Define AI Output Validation Strategy** ⚠️
   - Priority: **P0 (HIGH RISK)**
   - Effort: 1 day (document approach, create 3 example tests)
   - Deliverable: Test strategy doc, snapshot fixtures, structural validation helpers
   - Impact: Prevents flaky AI tests, clear pass/fail criteria

### Important (Should-Do in Sprint 0 or 1)

4. **Add Performance Monitoring** ⚠️
   - Priority: **P1 (MEDIUM RISK)**
   - Effort: 3 days (k6 setup, Lighthouse CI, budgets)
   - Deliverable: k6 weekly job, Lighthouse CI on PRs, performance dashboard
   - Impact: Validates NFRs, prevents performance regressions

5. **Complete Sentry Configuration** ⚠️
   - Priority: **P1 (MEDIUM RISK)**
   - Effort: 1 day (document setup, validate capture)
   - Deliverable: Sentry config docs, error capture tests, alert routing
   - Impact: Faster debugging, incident detection

### Nice-to-Have (Can Defer to Sprint 2+)

6. **Set Up Test Data Factories**
   - Priority: **P2**
   - Effort: 2 days (create factories for users, blogs, GitHub connections)
   - Deliverable: Factory functions with Faker, cleanup fixtures
   - Impact: Speeds up test authoring, reduces duplication

7. **Add Visual Regression Testing**
   - Priority: **P2**
   - Effort: 2 days (Percy or Playwright snapshots)
   - Deliverable: Visual tests for calendar, editor, dashboard
   - Impact: Catches UI bugs, reduces manual QA

---

## Gate Decision: ⚠️ CONCERNS

**Recommendation:** **PROCEED WITH MANDATORY MITIGATIONS**

**Rationale:**
- **Strong Foundation**: Convex architecture provides excellent controllability and reliability
- **Critical Blocker**: Timezone handling must be fixed before Sprint 0 (Score 9, user-facing disaster risk)
- **High Risks**: AI mocking and output validation are manageable but required (Score 6 each)
- **Medium Risks**: Performance monitoring and Sentry details can be completed in Sprint 1 (Score 4 each)

**Gate Criteria:**
- ✅ **Controllability:** PASS (strong seeding, workflow triggering, isolated environments)
- ⚠️ **Observability:** CONCERNS (add k6 + Lighthouse, complete Sentry setup)
- ❌ **Reliability:** FAIL until timezone handling fixed (CRITICAL BLOCKER)

**Conditions for PASS:**
1. **Mandatory (Blocks Sprint 0):**
   - [ ] Timezone handling fix implemented and tested (10+ tests passing)
   - [ ] AI API mocking strategy documented and HAR fixtures recorded
   - [ ] AI output validation approach defined with example tests

2. **Strongly Recommended (Sprint 0 or 1):**
   - [ ] k6 load testing setup complete (weekly job running)
   - [ ] Lighthouse CI integrated (fails PRs below budgets)
   - [ ] Sentry configuration documented and validated

3. **Verification:**
   - [ ] Manual testing of calendar scheduling across timezones (PST, EST, UTC, GMT+12)
   - [ ] CI runs without live AI API calls (HAR replay working)
   - [ ] All testability concerns have owners, deadlines, and verification criteria

**Next Steps:**
1. Backend Lead: Fix timezone handling (Deadline: EOW)
2. QA Lead: Record HAR fixtures for AI APIs (Deadline: EOW)
3. Architect: Complete Sentry configuration docs (Deadline: Sprint 1)
4. QA Lead + Architect: Run `*framework` workflow to scaffold test infrastructure (Deadline: Sprint 0)

---

## Appendix: Risk Matrix Summary

| Risk ID  | Category | Description                        | Probability | Impact | Score | Status           | Owner             | Deadline  |
| -------- | -------- | ---------------------------------- | ----------- | ------ | ----- | ---------------- | ----------------- | --------- |
| **R-01** | **OPS**  | **Timezone handling in scheduling** | **3**       | **3**  | **9** | **OPEN**         | **Backend + QA**  | **Sprint 0** |
| R-02     | OPS      | AI API cost control in testing     | 3           | 2      | 6     | OPEN             | QA Lead           | Sprint 0  |
| R-03     | TECH     | Non-deterministic AI outputs       | 3           | 2      | 6     | OPEN             | QA Lead           | Sprint 0  |
| R-04     | PERF     | Performance monitoring gaps        | 2           | 2      | 4     | OPEN             | Architect + QA    | Sprint 1  |
| R-05     | OPS      | Sentry configuration incomplete    | 2           | 2      | 4     | OPEN             | Architect         | Sprint 1  |
| R-06     | SEC      | OAuth token encryption             | 1           | 3      | 3     | MITIGATED (BA)   | -                 | -         |
| R-07     | PERF     | 100 concurrent user scalability    | 1           | 2      | 2     | MITIGATED (Conv) | -                 | -         |
| R-08     | TECH     | Durable workflow execution         | 1           | 2      | 2     | MITIGATED (Conv) | -                 | -         |

**Legend:**
- **Score 9 (Critical):** Blocks gate until resolved
- **Score 6-8 (High):** Requires mitigation plan with owner and deadline
- **Score 3-4 (Medium):** Monitor, plan mitigation in next sprint
- **Score 1-2 (Low):** Accepted risk or already mitigated

---

**Document Version:** 1.0  
**Last Updated:** 2025-11-14  
**Next Review:** After mitigations complete (Estimated: Sprint 0 end)

---

_Generated by BMAD Test Architect Module v6.0 (TEA Agent - Murat)_  
_Workflow: `.bmad/bmm/testarch/test-design` (System-Level Mode)_  
_Knowledge Base: nfr-criteria.md, test-levels-framework.md, risk-governance.md, test-quality.md_
