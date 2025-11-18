# blogo - Epic Breakdown

**Author:** shak
**Date:** 2025-11-14
**Project Level:** Medium Complexity
**Target Scale:** SaaS MVP (48-hour hackathon)

---

## Overview

This document provides the complete epic and story breakdown for **blogo**, decomposing the requirements from the [PRD](./PRD.md) into implementable stories.

**Living Document Notice:** This is the initial version. It will be updated after UX Design and Architecture workflows add interaction and technical details to stories.

### Epic Summary

**9 Epics covering all 77 functional requirements:**

1. **Foundation & Project Setup** - Technical foundation and deployment pipeline
2. **Authentication & User Management** - Account creation, profiles, and usage tracking
3. **GitHub Integration** - Repository connection with multi-framework support
4. **AI Content Generation Engine** - SEO-optimized blog generation with sources
5. **Content Management & Editing** - Review and refine with TipTap editor
6. **Calendar Scheduling System** - Visual planning with automated publishing
7. **Publishing & Deployment Automation** - GitHub commits with real-time tracking
8. **Dashboard & Monitoring** - Unified view with quick actions
9. **Subscription & Billing** - Free tier and Pro upgrade flow

---

## Functional Requirements Inventory

### User Account & Access (6 FRs)
- FR-001: Users can create accounts using email and password
- FR-002: Users can log in securely and maintain sessions across devices
- FR-003: Users can reset forgotten passwords via email verification link
- FR-004: Users can update profile information (name, email, password)
- FR-005: Users can delete their accounts and all associated data
- FR-006: Users can view their current subscription tier and usage limits

### GitHub Integration (7 FRs + 2 error handling)
- FR-007: Users can connect their GitHub account via OAuth popup flow
- FR-008: Users can select which repository to use for blog publishing
- FR-009: Users can authorize blogo with read and write repository access
- FR-010: System automatically detects repository framework (Next.js, Astro, Nuxt) from package.json
- FR-011: System validates that content-collections is configured in the repository
- FR-012: Users can disconnect and reconnect different GitHub repositories
- FR-013: System displays current GitHub connection status (connected repo, framework detected)
- FR-072: System provides clear error messages for GitHub connection failures
- FR-076: System validates GitHub repository configuration before allowing publishing

### AI Blog Generation (21 FRs)
- FR-014 to FR-024: Core generation capabilities
- FR-065 to FR-071: SEO optimization and quality
- FR-073 to FR-075: Error handling for API failures

### Content Editing & Management (9 FRs)
- FR-025 to FR-033: TipTap editor and blog management

### Calendar Scheduling (8 FRs)
- FR-034 to FR-041: Visual calendar with automated publishing

### Publishing & Deployment (9 FRs)
- FR-042 to FR-050: GitHub commits and deployment tracking

### Dashboard & Monitoring (6 FRs)
- FR-051 to FR-056: Overview and quick actions

### Subscription & Billing (8 FRs)
- FR-057 to FR-064: Free tier and Pro upgrade

### Error Handling (6 FRs distributed)
- FR-072 to FR-077: Distributed across epics

**Total: 77 Functional Requirements**

---

## FR Coverage Map

| Epic | FRs Covered | Count |
|------|-------------|-------|
| Epic 1: Foundation | Infrastructure prerequisite | - |
| Epic 2: Auth & User Management | FR-001 to FR-006 | 6 |
| Epic 3: GitHub Integration | FR-007 to FR-013, FR-072, FR-076 | 9 |
| Epic 4: AI Generation Engine | FR-014 to FR-024, FR-065 to FR-071, FR-073 to FR-075 | 21 |
| Epic 5: Content Management | FR-025 to FR-033 | 9 |
| Epic 6: Calendar Scheduling | FR-034 to FR-041, FR-077 (partial) | 8 |
| Epic 7: Publishing & Deployment | FR-042 to FR-050, FR-077 (partial) | 9 |
| Epic 8: Dashboard & Monitoring | FR-051 to FR-056 | 6 |
| Epic 9: Subscription & Billing | FR-057 to FR-064 | 8 |
| **TOTAL** | **All 77 FRs covered** | **77** |

---

## Epic 1: Foundation & Project Setup

**Epic Goal:** Establish technical foundation and deployment pipeline that enables all subsequent development work. Sets up TanStack Start + Convex backend + Better Auth + CI/CD pipeline.

### Story 1.1: Initialize TanStack Start Project with Core Dependencies

**As a** developer,
**I want** a fully configured TanStack Start project with all necessary dependencies,
**So that** I have a solid foundation to build features on.

**Acceptance Criteria:**

**Given** I am starting a new project
**When** I initialize the TanStack Start application
**Then** the project structure includes:
- Root layout with HTML structure and metadata
- App router configuration
- TypeScript configuration with strict mode enabled
- ESLint and Prettier configuration matching TanStack conventions
- Package.json with core dependencies: TanStack Start, React 18+, TypeScript 5+

**And** the following npm scripts are configured:
- `dev` - runs development server on port 3000
- `build` - creates production build
- `start` - runs production server
- `lint` - runs ESLint
- `type-check` - runs TypeScript compiler check

**And** Tailwind CSS is installed and configured with:
- tailwind.config.ts with content paths for app directory
- globals.css with Tailwind directives
- shadcn/ui compatible configuration (CSS variables for theming)

**And** the development server starts successfully at http://localhost:3000

**Prerequisites:** None (first story)

**Technical Notes:**
- Use 
pm create @tanstack/start@latest` or equivalent
- Install shadcn/ui dependencies: `tailwindcss-animate`, `class-variance-authority`, `clsx`, `tailwind-merge`
- Set up absolute imports with `@/` alias pointing to src directory
- Node version: 20+ (specify in package.json engines field)
- Git repository initialized with .gitignore (node_modules, .env, .vercel, etc.)

---

### Story 1.2: Integrate Convex Backend

**As a** developer,
**I want** Convex backend fully integrated with TanStack Start,
**So that** I can use real-time database and serverless functions.

**Acceptance Criteria:**

**Given** TanStack Start project is initialized (Story 1.1)
**When** I set up Convex integration
**Then** the following is configured:
- Convex CLI installed globally or as dev dependency
- `convex` directory created with schema.ts, functions, and http.ts
- Convex client provider wraps the app in root layout
- Environment variables set: CONVEX_DEPLOYMENT, NEXT_PUBLIC_CONVEX_URL

**And** I can run 
px convex dev` and see:
- Convex dashboard accessible
- Schema synced to cloud
- Functions hot-reload on changes

**And** a test query function exists that returns "Hello Convex" when called from client

**And** Convex subscriptions work (useQuery hook updates in real-time)

**Prerequisites:** Story 1.1

**Technical Notes:**
- Install: `convex` package
- Create convex/schema.ts with initial empty schema
- Create convex/_generated/api.d.ts (auto-generated, add to .gitignore)
- Use Convex's TanStack Start adapter if available, or wrap with ConvexProvider in _app.tsx
- For production: Deploy Convex project, get deployment URL
- Test real-time: Create a counter mutation and query, verify UI updates without refresh

---

### Story 1.3: Set Up Better Auth with GitHub OAuth Provider

**As a** developer,
**I want** Better Auth configured with GitHub OAuth support,
**So that** users can authenticate and GitHub integration works.

**Acceptance Criteria:**

**Given** Convex backend is integrated (Story 1.2)
**When** I set up Better Auth
**Then** the auth system includes:
- Better Auth installed: `better-auth` and `@better-auth/react`
- Auth server configured in `lib/auth.ts` with database adapter (Convex)
- GitHub OAuth provider configured with client ID and secret (from environment variables)
- Session management configured (JWT with 7-day expiry)

**And** environment variables are set:
- GITHUB_CLIENT_ID
- GITHUB_CLIENT_SECRET
- BETTER_AUTH_SECRET (generate 32-char random string)
- BETTER_AUTH_URL (http://localhost:3000 for dev)

**And** auth API routes exist:
- /api/auth/signin
- /api/auth/callback/github
- /api/auth/signout
- /api/auth/session

**And** a test login flow works:
- Click "Sign in with GitHub" button
- Redirected to GitHub OAuth consent screen
- After authorization, redirected back to app
- User session is created and persisted in Convex
- useSession() hook returns authenticated user object

**Prerequisites:** Story 1.2

**Technical Notes:**
- GitHub OAuth app setup: https://github.com/settings/developers
- Callback URL: http://localhost:3000/api/auth/callback/github
- Scopes needed: `read:user`, `user:email`, `repo` (for repository access)
- Better Auth Convex adapter: Create custom adapter or use community adapter
- Store sessions in Convex `sessions` table with userId, expiresAt, token fields
- Use HTTP-only cookies for session tokens (security best practice)

---

### Story 1.4: Create Database Schema in Convex

**As a** developer,
**I want** Convex database schema defined for all core entities,
**So that** data models are ready for feature implementation.

**Acceptance Criteria:**

**Given** Convex is integrated (Story 1.2)
**When** I define the database schema
**Then** convex/schema.ts includes tables for:

1. **users** table:
   - _id (auto-generated)
   - email (string, indexed)
   - name (string, optional)
   - githubId (string, optional, indexed)
   - createdAt (number, timestamp)
   - subscription: { tier: "free" | "pro", blogsUsed: number, quotaResetDate: number }

2. **githubConnections** table:
   - _id (auto-generated)
   - userId (reference to users, indexed)
   - accessToken (string, encrypted)
   - repoOwner (string)
   - repoName (string)
   - branch (string, default "main")
   - framework (string, "nextjs" | "astro" | "nuxt")
   - connectedAt (number, timestamp)

3. **blogs** table:
   - _id (auto-generated)
   - userId (reference to users, indexed)
   - title (string)
   - slug (string, indexed)
   - content (string, MDX)
   - frontmatter (object with metadata)
   - status ("draft" | "scheduled" | "published" | "failed")
   - seoScore (number, 0-100)
   - sources (array of objects: { url, title, snippet })
   - heroImageUrl (string)
   - scheduledFor (number, timestamp, optional)
   - publishedAt (number, timestamp, optional)
   - createdAt (number, timestamp)
   - updatedAt (number, timestamp)

4. **sessions** table (for Better Auth):
   - _id (auto-generated)
   - userId (reference to users)
   - token (string, indexed)
   - expiresAt (number, timestamp)

**And** indexes are defined for:
- users.email (unique)
- users.githubId (unique)
- githubConnections.userId
- blogs.userId
- blogs.status
- blogs.scheduledFor (for scheduled publish queries)

**And** I can run 
px convex dev` without schema validation errors

**Prerequisites:** Story 1.2

**Technical Notes:**
- Use Convex's `defineSchema` and `defineTable` from convex/server
- Define field types with `v.string()`, `v.number()`, `v.object()`, etc.
- Indexes: Use `.index("by_userId", ["userId"])` pattern
- Encrypted fields: Note that encryption must be handled in functions, not schema
- Foreign keys: Convex uses string IDs, not foreign key constraints (enforce in functions)
- Migration strategy: Schema changes are backward-compatible by default

---

### Story 1.5: Deploy to Netlify with CI/CD Pipeline

**As a** developer,
**I want** the application deployed to Netlify with automated deployments,
**So that** changes are live immediately and demo-ready.

**Acceptance Criteria:**

**Given** the project has a working local build (Story 1.1-1.4)
**When** I set up Netlify deployment
**Then** the application is deployed and accessible at a public URL

**And** Netlify project is configured with:
- GitHub repository connected
- Automatic deployments on push to main branch
- Deploy previews for pull requests
- Environment variables set in Netlify dashboard:
  - CONVEX_DEPLOYMENT (production URL)
  - GITHUB_CLIENT_ID (production OAuth app)
  - GITHUB_CLIENT_SECRET
  - BETTER_AUTH_SECRET
  - BETTER_AUTH_URL (Netlify deployment URL)

**And** GitHub OAuth app has production callback URL:
- https://<netlify-domain>/api/auth/callback/github

**And** a test deployment shows:
- Homepage loads in <2 seconds
- GitHub login button works
- Convex queries execute successfully
- No console errors

**And** build logs show:
- TypeScript compilation succeeds
- Next.js build completes without warnings
- Environment variables are detected

**Prerequisites:** Story 1.1-1.4

**Technical Notes:**
- Netlify CLI: 
pm i -g netlify-cli`, then 
etlify deploy` to deploy
- Or: Connect via Netlify dashboard (app.netlify.com/start)
- Build command: 
pm run build`
- Publish directory: `.output/public` (TanStack Start output)
- Node.js version: 20.x (set in netlify.toml or dashboard)
- Custom domain: Optional for MVP, use netlify.app subdomain
- Deploy previews: Automatic for all pull requests

---

### Story 1.6: Integrate Sentry for Error Tracking

**As a** developer,
**I want** Sentry integrated for error monitoring and performance tracking,
**So that** I can debug issues in production quickly.

**Acceptance Criteria:**

**Given** the application is deployed to Vercel (Story 1.5)
**When** I integrate Sentry
**Then** Sentry SDK is installed and configured:
- `@sentry/nextjs` package installed
- `sentry.client.config.ts` with DSN and environment
- `sentry.server.config.ts` for server-side errors
- Source maps uploaded to Sentry for readable stack traces

**And** environment variables are set:
- NEXT_PUBLIC_SENTRY_DSN (public key, safe for client)
- SENTRY_AUTH_TOKEN (for source map uploads)
- SENTRY_ORG and SENTRY_PROJECT

**And** errors are captured:
- Unhandled exceptions logged to Sentry
- API errors (Convex function failures) logged
- User context attached (userId, email if available)
- Environment tags (production, staging, development)

**And** I can test by:
- Triggering a test error in production
- Seeing error appear in Sentry dashboard within 30 seconds
- Stack trace points to exact line of code (source maps working)

**And** performance monitoring shows:
- Page load times
- API request durations
- Web Vitals (LCP, FID, CLS)

**Prerequisites:** Story 1.5

**Technical Notes:**
- Sentry project setup: sentry.io → Create project → Next.js
- Install: 
px @sentry/wizard@latest -i nextjs`
- Configure `sentry.properties` for source map uploads
- Add Sentry to .gitignore: sentry-cli-*
- Rate limiting: 1,000 errors/month on free tier (sufficient for MVP)
- Error grouping: Enable to avoid duplicate spam
- Performance sampling: 100% for MVP (reduce for scale)

---

### Story 1.7: Set Up CodeRabbit for AI Code Reviews

**As a** developer,
**I want** CodeRabbit integrated for automated code reviews on pull requests,
**So that** code quality is maintained automatically.

**Acceptance Criteria:**

**Given** the GitHub repository is set up (Story 1.1)
**When** I integrate CodeRabbit
**Then** CodeRabbit GitHub app is installed on the repository

**And** CodeRabbit configuration exists:
- `.coderabbit.yaml` in repository root
- Custom review rules for TanStack Start patterns
- Auto-approve minor changes (formatting, typos)
- Flag security issues (API keys in code, SQL injection risks)

**And** on every pull request:
- CodeRabbit reviews code within 2 minutes
- Comments appear inline on changed lines
- Summary comment shows overview of findings
- Checks pass/fail based on critical issues

**And** I can test by:
- Creating a PR with intentional code smell (unused variable)
- CodeRabbit comments on the issue
- Fixing the issue updates the review status

**Prerequisites:** Story 1.1

**Technical Notes:**
- Install CodeRabbit: https://github.com/apps/coderabbit-ai
- Configuration docs: coderabbit.ai/docs
- Review rules examples:
  - Check for console.log statements (flag for removal)
  - Verify TypeScript types (no `any` types allowed)
  - Ensure test coverage for new functions
- Cost: Free for public repos, $12/month for private (optional for MVP)
- Disable auto-merge: Keep manual approval for MVP

---

### Story 1.8: Create Root Layout and Navigation Shell

**As a** developer,
**I want** a root layout with navigation structure,
**So that** feature pages have consistent chrome and routing works.

**Acceptance Criteria:**

**Given** TanStack Start is initialized (Story 1.1)
**When** I create the root layout
**Then** app/root.tsx includes:
- HTML structure with <html>, <head>, <body>
- Meta tags: viewport, charset, description, og:image
- Tailwind CSS globals imported
- Font loaded (Inter from Google Fonts or Geist from Vercel)
- Dark mode support (respects system preference)

**And** navigation header component includes:
- Logo (left): "blogo" text with AI sparkle icon
- Navigation links (center): Dashboard, Generate, Calendar
- User menu (right): Avatar dropdown with Settings, Billing, Logout
- GitHub connection status badge (if connected)
- Usage indicator: "15/50 blogs" with progress bar on hover

**And** responsive navigation works:
- Desktop: Full horizontal navigation
- Mobile (<768px): Hamburger menu with slide-out drawer
- Tablet: Condensed navigation with icons

**And** routing is configured for:
- / (landing page, public)
- /dashboard (authenticated, redirects to /login if not logged in)
- /generate (authenticated)
- /calendar (authenticated)
- /drafts (authenticated)
- /published (authenticated)
- /settings (authenticated)
- /billing (authenticated)

**And** route guards redirect unauthenticated users to /login

**Prerequisites:** Story 1.1-1.3

**Technical Notes:**
- Layout nesting: Root layout wraps all pages, authenticated layout wraps protected routes
- Navigation component: Create `components/Navigation.tsx`
- Use shadcn/ui components: DropdownMenu for user menu, Sheet for mobile drawer
- Dark mode: Use Tailwind's `dark:` variant or next-themes package
- Font: `import { Inter } from 'next/font/google'` (or use Vercel's Geist)
- Protected routes: Create middleware or use Better Auth's session check HOC
- Active route highlighting: Use TanStack Router's `useMatch` hook

---

## Epic 2: Authentication & User Management

**Epic Goal:** Enable users to create accounts, manage profiles, and track usage quotas. Covers FR-001 to FR-006.

### Story 2.1: Email/Password Registration

**As a** new user,
**I want** to create an account using my email and password,
**So that** I can access blogo features securely.

**Acceptance Criteria:**

**Given** I am on the signup page
**When** I enter valid email and password
**Then** an account is created in Convex users table

**And** email validation follows RFC 5322 standard

**And** password requirements enforced:
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 number
- At least 1 special character (!@#$%^&*)
- Password strength meter shows real-time feedback (weak/medium/strong)

**And** duplicate email attempts return clear error: "Email already registered"

**And** password is hashed using bcrypt (Better Auth handles this)

**And** user record includes:
- email (string, unique)
- passwordHash (string, never exposed)
- name (null initially, set in onboarding)
- githubId (null until GitHub connected)
- createdAt (current timestamp)
- subscription: { tier: "free", blogsUsed: 0, quotaResetDate: 30 days from now }

**And** after successful registration, user is redirected to /dashboard with session token

**And** registration completes in <2 seconds

**Prerequisites:** Story 1.2 (Convex), Story 1.3 (Better Auth)

**Technical Notes:**
- Use Better Auth's email/password provider
- Client-side validation with Zod schema
- Password strength: Use zxcvbn library for accurate strength estimation
- Email verification: Optional for MVP (can add later for production)
- Mobile responsive: Form fields have 44x44px touch targets (WCAG AA)
- Loading state: Show spinner in button during registration API call
- Error handling: Display specific errors (email taken, weak password, server error)

---

### Story 2.2: Email/Password Login

**As a** registered user,
**I want** to log in with my email and password,
**So that** I can access my account and blogs.

**Acceptance Criteria:**

**Given** I am on the login page
**When** I enter correct email and password
**Then** Better Auth creates session token

**And** session is stored in HTTP-only cookie (secure, sameSite: lax)

**And** session duration is 7 days (configurable)

**And** I am redirected to /dashboard

**And** useSession() hook returns user object with:
- userId
- email
- name
- subscription tier
- githubConnection status

**And** incorrect credentials return error: "Invalid email or password" (don't reveal which is wrong for security)

**And** login completes in <1 second

**And** session persists across browser tabs and device restarts

**And** "Remember me" checkbox extends session to 30 days

**Prerequisites:** Story 2.1

**Technical Notes:**
- Better Auth handles session management
- Store sessions in Convex sessions table
- Session cleanup: Convex scheduled function deletes expired sessions daily
- Rate limiting: Max 5 login attempts per IP per 15 minutes (prevent brute force)
- Mobile: Autofocus email field, type="email" for keyboard optimization
- Accessibility: ARIA labels, keyboard navigation support
- Loading state: Disable form during login attempt

---

### Story 2.3: Password Reset Flow

**As a** user who forgot my password,
**I want** to reset it via email verification,
**So that** I can regain access to my account.

**Acceptance Criteria:**

**Given** I am on the "Forgot Password" page
**When** I enter my registered email
**Then** a password reset email is sent containing a secure token link

**And** reset token is valid for 1 hour

**And** reset token is stored in Convex with userId, token (hashed), expiresAt

**And** email is sent within 30 seconds using Resend or similar service

**And** clicking the email link takes me to /reset-password?token=xyz

**And** on the reset page, I enter new password (same validation as registration)

**And** submitting new password:
- Validates token is not expired
- Hashes new password
- Updates user record
- Invalidates reset token
- Logs me in automatically with new session

**And** I am redirected to /dashboard with success message: "Password updated successfully"

**And** security: If email not found, show same message ("Check your email") to avoid user enumeration

**Prerequisites:** Story 2.1-2.2

**Technical Notes:**
- Email service: Use Resend (simple API, 3,000 free emails/month)
- Email template: Use React Email for responsive HTML emails
- Token generation: crypto.randomBytes(32).toString('hex')
- Token storage: Hash with SHA-256 before storing (prevent token theft from DB breach)
- Cleanup: Convex scheduled function deletes expired tokens daily
- UI: Show password strength meter on reset form
- Accessibility: Clear instructions, error messages, keyboard navigation

---

### Story 2.4: Profile Management

**As a** logged-in user,
**I want** to update my profile information,
**So that** my account details are current.

**Acceptance Criteria:**

**Given** I am on /settings page
**When** I update my profile fields
**Then** I can change:
- Name (string, max 50 chars)
- Email (must be unique, triggers verification email if changed)
- Password (requires current password confirmation)

**And** email change flow:
- Enter new email
- Receive verification email at new address
- Click verification link
- Email updated, old email receives notification

**And** password change flow:
- Enter current password
- Enter new password (same validation as registration)
- Confirm new password
- Submit → session remains active (no re-login required)

**And** validation errors appear inline below each field

**And** changes are saved to Convex users table immediately

**And** success toast appears: "Profile updated successfully"

**And** form has auto-save indicator (saves on blur after 2-second debounce)

**Prerequisites:** Story 2.2

**Technical Notes:**
- Use Convex mutation for profile updates
- Optimistic UI: Update local state immediately, rollback on error
- Email verification: Create separate verification token (similar to password reset)
- Password change: Verify old password with Better Auth before allowing update
- Avatar upload: Optional for MVP (use initial fallback)
- Mobile responsive: Forms stack vertically on small screens
- Accessibility: Field labels, ARIA attributes, focus management

---

### Story 2.5: Account Deletion with Data Cleanup

**As a** user,
**I want** to delete my account and all associated data,
**So that** I can exercise my right to be forgotten (GDPR compliance).

**Acceptance Criteria:**

**Given** I am on /settings page
**When** I click "Delete Account" button
**Then** a confirmation modal appears with warning:
- "This action is permanent and cannot be undone"
- "All your blogs, settings, and data will be deleted"
- Input field: "Type DELETE to confirm"

**And** when I type "DELETE" and confirm:
- Delete all user's blogs from Convex blogs table
- Delete all user's GitHub connections (OAuth tokens invalidated)
- Delete user's sessions (logged out immediately)
- Delete user record from Convex users table
- If Pro subscriber: Cancel Autumn subscription

**And** deletion completes in <5 seconds

**And** I am redirected to landing page with message: "Your account has been deleted"

**And** deletion is cascading (all related records removed):
- blogs (all statuses: draft, scheduled, published)
- githubConnections
- sessions
- subscription records

**And** audit log entry created (for compliance, retain 90 days): userId, email, deletionTimestamp

**Prerequisites:** Story 2.4

**Technical Notes:**
- Convex transaction: Use Convex's atomic operations to ensure all-or-nothing deletion
- Cascade delete: Query all related tables by userId and delete in order
- GitHub OAuth: Revoke access token via GitHub API before deletion
- Autumn: Call unsubscribe API if user has active subscription
- Soft delete option: Consider adding "deactivated" status instead of hard delete (can restore within 30 days)
- Rate limiting: Prevent accidental rapid deletions (cooldown period)
- Email notification: Send confirmation email after deletion completes

---

### Story 2.6: Usage Quota Display and Tracking

**As a** user,
**I want** to see my current blog usage and remaining quota,
**So that** I know when I need to upgrade.

**Acceptance Criteria:**

**Given** I am logged in
**When** I view the navigation header
**Then** I see usage indicator: "15/50 blogs" (blogsUsed / quota)

**And** hovering shows tooltip with:
- Progress bar (visual representation)
- "Resets on [date]" (quotaResetDate)
- "Upgrade to Pro" link (if on Free tier)

**And** usage updates in real-time after blog generation (no page refresh needed)

**And** color-coding:
- Green: 0-70% usage
- Yellow: 71-90% usage
- Red: 91-100% usage
- Red with warning icon: >100% (over quota, generation blocked)

**And** on /dashboard, a larger usage card shows:
- Current plan: "Free" or "Pro"
- Blogs used this month: 15
- Blogs remaining: 35 (or 0 if over limit)
- Progress bar
- "View Billing" button

**And** usage calculation:
- Free tier: 3 blogs/month
- Pro tier: 50 blogs/month
- Counter increments on blog generation completion
- Counter resets on quotaResetDate (subscription anniversary)

**And** Convex query: `api.users.getUsage(userId)` returns current stats

**Prerequisites:** Story 2.1 (user record with subscription field)

**Technical Notes:**
- Convex subscription: Use useQuery to watch user.subscription.blogsUsed
- Real-time update: Mutation after blog generation triggers re-render
- Quota reset: Convex scheduled function runs daily, checks users with quotaResetDate < now, resets blogsUsed to 0
- Component: Create `<UsageIndicator />` reusable component
- Mobile: Condense to icon with number on small screens
- Accessibility: ARIA live region announces usage changes to screen readers

---

## Epic 3: GitHub Integration

**Epic Goal:** Connect user's GitHub repositories for automated blog publishing with multi-framework support. Covers FR-007 to FR-013, FR-072, FR-076.

### Story 3.1: GitHub OAuth Popup Flow

**As a** user,
**I want** to connect my GitHub account via OAuth,
**So that** blogo can publish blogs to my repository.

**Acceptance Criteria:**

**Given** I am on /dashboard or /settings
**When** I click "Connect GitHub" button
**Then** OAuth popup window opens (500x600px, centered)

**And** user is taken to GitHub authorization screen requesting scopes:
- `read:user` (read profile info)
- `user:email` (read email)
- `repo` (read/write repository access)

**And** OAuth callback URL is: {APP_URL}/api/auth/callback/github

**And** after user clicks "Authorize" on GitHub:
- Popup closes automatically
- User is redirected back to blogo
- Access token is stored securely in Convex githubConnections table (encrypted)

**And** parent window shows success state: "GitHub connected ✓"

**And** connection flow completes in <10 seconds

**And** if user cancels or denies access, show message: "GitHub connection cancelled"

**And** user can retry connection without errors

**And** connection persists across sessions (token stored in database, not just memory)

**Prerequisites:** Story 1.3 (Better Auth with GitHub provider)

**Technical Notes:**
- Better Auth handles OAuth flow automatically
- Store accessToken encrypted: Use Convex's built-in encryption or crypto library
- Popup vs redirect: Use popup to keep user on blogo site (better UX)
- Token expiration: GitHub tokens don't expire, but check validity on first use
- Error handling: Handle network errors, GitHub API downtime, invalid tokens
- Security: Validate state parameter to prevent CSRF attacks
- Mobile: Fallback to full-page redirect on mobile (popups often blocked)

---

### Story 3.2: Repository Selection

**As a** user with GitHub connected,
**I want** to select which repository to use for blog publishing,
**So that** blogs are committed to the correct project.

**Acceptance Criteria:**

**Given** GitHub is connected (Story 3.1)
**When** I view the repository selection screen
**Then** a dropdown shows all my GitHub repositories (fetched from GitHub API)

**And** repositories are displayed as: "owner/repo-name"

**And** repositories are sorted: Most recently updated first

**And** I can search/filter repositories by name

**And** selecting a repository triggers framework detection (Story 3.3)

**And** selected repository is saved to Convex githubConnections table:
- repoOwner (string)
- repoName (string)
- branch (default "main", user can change)

**And** selection is persisted (remembered on next login)

**And** I can change the selected repository anytime from /settings

**And** dropdown shows loading state while fetching repos from GitHub API

**And** if user has 100+ repos, implement pagination or virtual scrolling

**Prerequisites:** Story 3.1

**Technical Notes:**
- GitHub API: GET /user/repos (requires `repo` scope)
- Use Octokit library for GitHub API calls
- Caching: Cache repo list for 1 hour to reduce API calls
- Rate limit: GitHub allows 5,000 API requests/hour (sufficient)
- Branch selection: Fetch branches with GET /repos/{owner}/{repo}/branches, default to "main" or "master"
- UI: Use shadcn/ui Combobox component for searchable dropdown
- Error handling: Handle no repos found, API errors, network issues

---

### Story 3.3: Framework Auto-Detection

**As a** user who selected a repository,
**I want** the system to automatically detect my framework,
**So that** blogs are published in the correct format.

**Acceptance Criteria:**

**Given** a repository is selected (Story 3.2)
**When** framework detection runs
**Then** the system fetches package.json from the repository

**And** detects framework by checking dependencies:
- Next.js: "next" in dependencies
- Astro: "astro" in dependencies
- Nuxt: "nuxt" in dependencies

**And** detected framework is saved to githubConnections.framework

**And** UI displays: "Detected: Next.js 15 ✓" (or Astro 4, Nuxt 3)

**And** if multiple frameworks detected (edge case), prioritize:
1. Next.js (most common)
2. Astro
3. Nuxt

**And** if no supported framework detected:
- Show warning: "Unsupported framework. Please use Next.js, Astro, or Nuxt"
- Disable "Continue" button
- Provide setup instructions link

**And** detection completes in <3 seconds

**And** detection is cached (only re-run when user switches repos)

**Prerequisites:** Story 3.2

**Technical Notes:**
- GitHub API: GET /repos/{owner}/{repo}/contents/package.json
- Parse JSON response and check dependencies object
- Convex mutation: updateFramework(connectionId, framework)
- Framework versions: Extract version from package.json for compatibility checks
- Error handling: Handle missing package.json, private repos without access, malformed JSON
- Future: Support other frameworks (SvelteKit, Remix) via plugin system

---

### Story 3.4: Content-Collections Configuration Validation

**As a** user with a framework detected,
**I want** the system to validate content-collections setup,
**So that** blogs publish correctly to my site.

**Acceptance Criteria:**

**Given** framework is detected (Story 3.3)
**When** validation runs
**Then** the system checks for content-collections configuration:
- **Next.js**: Look for `content-collections.ts` or `contentlayer.config.ts`
- **Astro**: Check `src/content/config.ts` exists
- **Nuxt**: Check 
uxt.config.ts` has `@nuxt/content` module

**And** if configuration found: Display "content-collections ✓"

**And** if configuration missing:
- Show warning: "content-collections not configured"
- Provide setup guide modal with framework-specific instructions
- "Setup Guide" button opens instructions overlay

**And** setup instructions include:
- npm install commands
- config file code snippet
- content directory structure example (/content/blog/*.mdx)

**And** user can mark "Skip validation" to proceed anyway (for manual setup)

**And** validation result is cached in githubConnections table

**And** validation can be re-run manually from /settings

**Prerequisites:** Story 3.3

**Technical Notes:**
- GitHub API: Check file existence with HEAD /repos/{owner}/{repo}/contents/{path}
- Validation logic per framework:
  - Next.js: Check for contentlayer or content-collections package in package.json
  - Astro: Check src/content/config.ts exists
  - Nuxt: Check nuxt.config.ts contains `@nuxt/content` in modules array
- Setup guide: Link to official docs for each framework
- Future: Auto-fix feature (create PR with config files if user authorizes)

---

### Story 3.5: GitHub Connection Status Display

**As a** user,
**I want** to see my GitHub connection status at a glance,
**So that** I know if publishing will work.

**Acceptance Criteria:**

**Given** I am logged in
**When** I view the navigation header or dashboard
**Then** I see GitHub connection badge:
- **Connected**: Green badge "GitHub: username/repo ✓"
- **Not Connected**: Gray badge "Connect GitHub"
- **Error**: Red badge "GitHub: Connection Error ⚠️"

**And** clicking the badge opens connection details modal showing:
- Connected repository: "owner/repo-name"
- Branch: "main"
- Framework: "Next.js 15"
- content-collections: "Configured ✓" or "Not found ⚠️"
- Last verified: "2 hours ago"
- "Test Connection" button
- "Disconnect" button
- "Change Repository" button

**And** "Test Connection" performs live check:
- Verify access token is valid (GitHub API call)
- Check repo still exists and accessible
- Re-run framework detection
- Re-validate content-collections config
- Display results: "All checks passed ✓" or specific errors

**And** connection status updates in real-time (Convex subscription)

**And** if token is invalid/expired, show reconnection prompt

**Prerequisites:** Story 3.1-3.4

**Technical Notes:**
- Convex query: api.github.getConnectionStatus(userId)
- Test connection: Async Convex action calls GitHub API
- Status polling: Check token validity every 24 hours (Convex scheduled function)
- Error states: Handle revoked token, deleted repo, permission changes
- UI: Use shadcn/ui Badge and Dialog components
- Mobile: Connection badge condenses to icon only on small screens

---

### Story 3.6: Repository Disconnection and Switching

**As a** user,
**I want** to disconnect or switch GitHub repositories,
**So that** I can change publishing targets or revoke access.

**Acceptance Criteria:**

**Given** GitHub is connected
**When** I click "Disconnect" in connection details modal
**Then** a confirmation dialog appears: "Disconnect GitHub? This won't delete your published blogs, but you won't be able to publish new ones."

**And** confirming disconnection:
- Delete githubConnections record from Convex
- Revoke OAuth token via GitHub API (optional, good practice)
- Update UI to show "Connect GitHub" state
- Show success message: "GitHub disconnected"

**And** disconnection completes in <2 seconds

**And** when switching repositories (click "Change Repository"):
- Keep same GitHub connection (don't require re-auth)
- Show repository picker (Story 3.2)
- Run framework detection on new repo (Story 3.3)
- Update githubConnections record with new repo details
- Validate content-collections on new repo (Story 3.4)
- Show success: "Repository changed to {newRepo}"

**And** switching preserves access token (no OAuth re-auth needed)

**Prerequisites:** Story 3.5

**Technical Notes:**
- Convex mutation: deleteConnection(connectionId) or updateConnection(connectionId, newRepo)
- GitHub API: DELETE /applications/{client_id}/grant to revoke token (requires admin token)
- UI state: Use React state to manage connection flow
- Error handling: Handle API failures gracefully, allow retry
- Data integrity: Ensure no orphaned data (check if any blogs reference old connection)

---

### Story 3.7: GitHub Connection Error Handling (FR-072)

**As a** user encountering GitHub connection issues,
**I want** clear error messages and recovery options,
**So that** I can resolve problems quickly.

**Acceptance Criteria:**

**Given** GitHub connection or operations encounter errors
**When** an error occurs
**Then** the system displays specific, actionable error messages:

**Error scenarios:**

1. **OAuth authorization denied:**
   - Message: "GitHub authorization was cancelled. Please try again to connect your repository."
   - Action: "Retry Connection" button

2. **Invalid or expired token:**
   - Message: "GitHub connection expired. Please reconnect to continue publishing."
   - Action: "Reconnect GitHub" button

3. **Repository not found:**
   - Message: "Repository '{repo}' not found. It may have been deleted or renamed."
   - Action: "Change Repository" button

4. **Permission denied:**
   - Message: "blogo doesn't have write access to this repository. Please check repository permissions."
   - Action: "View GitHub Permissions" link + "Reconnect" button

5. **GitHub API rate limit:**
   - Message: "GitHub API rate limit reached. Please try again in {timeRemaining}."
   - Action: Auto-retry after cooldown

6. **Network/server errors:**
   - Message: "Couldn't connect to GitHub. Please check your internet connection and try again."
   - Action: "Retry" button

**And** errors are logged to Sentry with context (userId, repo, error type)

**And** errors are displayed in-app (toast notification + inline error state)

**And** connection health check runs automatically every 24 hours

**Prerequisites:** Story 3.1-3.6

**Technical Notes:**
- Error types: Create enum for common GitHub errors
- GitHub API errors: Parse response status codes (401, 403, 404, 429, 500)
- Token refresh: GitHub tokens don't expire, but can be revoked
- Retry logic: Exponential backoff for rate limits (retry after X-RateLimit-Reset header)
- User guidance: Link to troubleshooting docs for each error type
- Monitoring: Alert admins if >10% of users hit connection errors

---

### Story 3.8: Repository Configuration Validation Before Publishing (FR-076)

**As a** user attempting to publish,
**I want** the system to validate GitHub configuration first,
**So that** I don't encounter errors mid-publish.

**Acceptance Criteria:**

**Given** user attempts to publish a blog (click "Publish Now" or schedule)
**When** publish action is initiated
**Then** the system performs pre-publish validation:

1. **GitHub connected?**
   - If NO: Block publish, show "Connect GitHub first" message
   
2. **Repository accessible?**
   - Make test API call to verify repo exists and token is valid
   - If FAIL: Show error, offer "Reconnect" button

3. **Branch exists?**
   - Verify target branch (e.g., "main") exists
   - If FAIL: Show "Branch '{branch}' not found. Update in settings."

4. **Write permissions?**
   - Check token has push access (verify scopes)
   - If FAIL: Show "Insufficient permissions. Please reconnect."

5. **Content directory exists?**
   - Verify /content/blog directory exists (or create it automatically)
   - If MISSING: Offer to create directory automatically

6. **Framework compatibility?**
   - Confirm framework supports MDX files
   - If UNSUPPORTED: Show warning but allow proceed

**And** validation runs in <3 seconds

**And** validation results are cached for 5 minutes (avoid redundant checks)

**And** if all checks pass, proceed to publish (Story 7.1)

**And** if any check fails, display specific error and block publish until resolved

**And** validation can be bypassed with "Force Publish" option (advanced users only, show warning)

**Prerequisites:** Story 3.7, Story 7.1 (Publishing epic)

**Technical Notes:**
- Convex action: validateGitHubConfig(userId, blogId)
- Parallel checks: Run all validations concurrently (Promise.all) for speed
- Caching: Store validation results in Convex with TTL
- Auto-fix: If content directory missing, use GitHub API to create it
- Create directory: POST /repos/{owner}/{repo}/contents/content/blog/.gitkeep
- Error recovery: Provide "Fix Automatically" button where possible
- Dry-run mode: Validate without actually publishing (useful for testing)

---

## Epic 4: AI Content Generation Engine

**Epic Goal:** Generate SEO-optimized blog content with credible sources and hero images in minutes. Covers FR-014 to FR-024, FR-065 to FR-071, FR-073 to FR-075 (21 FRs total).

### Story 4.1: Single Blog Generation from Topic Input

**As a** user,
**I want** to generate a single SEO-optimized blog from a topic,
**So that** I can create quality content quickly.

**Acceptance Criteria:**

**Given** I am on /generate page
**When** I enter a blog topic (e.g., "10 AI tools for developers") and click "Generate"
**Then** the system initiates blog generation workflow:
- Parse topic into structured prompt
- Call OpenRouter API with Claude Haiku 4.5 model
- Research credible sources with Firecrawl
- Generate 1,500-2,500 word blog post
- Create hero image with Gemini 2.5 Flash
- Calculate SEO score
- Save to Convex blogs table with status "draft"

**And** generation completes in <3 minutes

**And** generated blog includes:
- Engaging headline (50-60 characters)
- Meta description (150-160 characters)
- Introduction paragraph
- 5-8 main sections with H2 headings
- Bullet points and numbered lists for readability
- Inline source citations ([Source Name](URL))
- Conclusion with call-to-action
- MDX frontmatter (title, description, date, tags, image, seoScore)

**And** blog is saved as draft with generated content visible in editor

**And** SEO score displayed: "94/100 ✅"

**Prerequisites:** Story 1.2 (Convex), Story 1.4 (Database schema)

**Technical Notes:**
- OpenRouter: Use Claude Haiku 4.5 ($0.25/million input tokens, $1.25/million output tokens)
- Prompt engineering: Include SEO requirements, readability targets, structure guidelines
- Model parameters: temperature 0.7, max_tokens 4000, top_p 0.9
- Firecrawl: Run source research before generation (Story 4.3)
- Image generation: Run in parallel with content generation (Story 4.4)
- SEO scoring: Run after generation completes (Story 4.5)
- Cost tracking: Store API costs per blog for analytics

---

### Story 4.2: Batch Blog Generation with Convex Workflow

**As a** user,
**I want** to generate 5-10 blogs in parallel,
**So that** I can create a week's worth of content efficiently.

**Acceptance Criteria:**

**Given** I am on /generate page in "Batch Mode"
**When** I enter 5-10 topics and click "Generate All"
**Then** Convex Workflow creates parallel generation tasks:
- Each topic runs as independent Convex action
- All actions execute concurrently (Promise.all)
- Progress tracked per blog in real-time
- Results stored individually in blogs table

**And** batch generation UI shows:
- Individual progress bars for each blog (0-100%)
- Live status updates: "Researching...", "Writing...", "Finalizing..."
- Completion indicators as each blog finishes
- Overall progress: "3/5 blogs complete"

**And** total batch time is <5 minutes for 10 blogs (not sequential 30 minutes)

**And** if one blog fails, others continue (no cascading failures)

**And** completed blogs appear in drafts list immediately

**And** batch summary shows:
- Total blogs generated: 5
- Average SEO score: 91/100
- Total cost: $0.42 (5 × $0.084)

**Prerequisites:** Story 4.1, Story 1.2 (Convex Workflow)

**Technical Notes:**
- Convex Workflow: Use `ctx.runAction()` for each blog generation
- Parallel execution: Promise.all([...blogGenerations])
- Error isolation: try-catch per blog, don't let one failure stop others
- Rate limiting: OpenRouter, Firecrawl, Gemini APIs handle concurrency well
- Progress tracking: Each action updates Convex progress table
- Real-time updates: Client subscribes to progress table with useQuery
- Cost optimization: Consider caching Firecrawl results if topics overlap

---

### Story 4.3: Firecrawl Source Research Integration

**As a** content generator,
**I want** the system to research credible sources for each blog,
**So that** content is factually accurate and trustworthy.

**Acceptance Criteria:**

**Given** blog topic is provided (e.g., "AI trends in 2026")
**When** source research runs
**Then** Firecrawl /search API is called with:
- Query: Extracted keywords from topic
- Number of results: 5-10
- Filters: Prefer .edu, .gov, established publications

**And** Firecrawl returns credible source candidates:
- URL, title, snippet for each source
- Relevance score (prioritize high relevance)
- Published date (prefer recent content)

**And** sources are filtered:
- Exclude low-quality sites (content farms, spam)
- Prioritize authoritative domains
- Ensure source content is accessible (not paywalled)

**And** top 3-5 sources are selected and passed to generation prompt

**And** generated blog includes inline citations linking to sources

**And** source metadata is stored in blogs.sources array:
```
[
  { url: "https://...", title: "...", snippet: "..." },
  ...
]
```

**And** Firecrawl API call completes in <30 seconds

**And** cost per search: ~$0.03 (3 URLs scraped at $0.01 each)

**Prerequisites:** Story 4.1

**Technical Notes:**
- Firecrawl API: POST /v1/search with query and options
- API key: Store in FIRECRAWL_API_KEY environment variable
- Query construction: Extract keywords from topic, add context words
- Source filtering: Use domain reputation list or manual curation
- Error handling: If Firecrawl fails, fall back to no sources (allow generation to continue)
- Caching: Cache search results for 24 hours to reduce costs if same topic requested
- Rate limit: Firecrawl allows high concurrency, no special handling needed

---

### Story 4.4: Gemini Hero Image Generation

**As a** content generator,
**I want** each blog to have a relevant hero image,
**So that** blogs are visually engaging.

**Acceptance Criteria:**

**Given** blog topic is provided
**When** image generation runs
**Then** Gemini 2.5 Flash Image API is called with:
- Prompt: Derived from blog topic (e.g., "Professional header image for article about AI tools for developers")
- Style guidance: Modern, clean, professional (not cartoon or abstract)
- Dimensions: 1200x630px (optimal for og:image and blog headers)
- Format: WebP or PNG

**And** generated image is uploaded to Cloudflare R2 storage:
- Bucket: blogo-images
- Path: images/{userId}/{blogId}-hero.webp
- Public URL returned: https://blogo-images.r2.dev/...

**And** image URL is saved to blogs.heroImageUrl

**And** image generation completes in <20 seconds

**And** cost per image: $0.039

**And** image is optimized for web (compressed, responsive)

**And** if generation fails, use fallback placeholder image

**Prerequisites:** Story 4.1, Story 1.2 (Convex), Cloudflare R2 configured

**Technical Notes:**
- Gemini API: Use @google/generative-ai package
- Model: gemini-2.5-flash-image
- Prompt engineering: Include blog category, tone, avoid text overlays
- R2 upload: Use Convex file storage or direct R2 API with signed URLs
- Image optimization: Use sharp library to compress before upload
- Error handling: If Gemini fails, use Unsplash API as fallback
- Alt text: Generate descriptive alt text for accessibility (use Gemini Text for this)

---

### Story 4.5: SEO Score Calculation Algorithm

**As a** content generator,
**I want** each blog to have an SEO score,
**So that** users know content quality before publishing.

**Acceptance Criteria:**

**Given** blog content is generated
**When** SEO scoring runs
**Then** the system calculates score based on:

**1. Keyword Optimization (25 points):**
- Primary keyword appears in title (5 pts)
- Primary keyword density 1-2% in body (10 pts)
- LSI keywords (semantic variations) present (5 pts)
- Keywords in headings (5 pts)

**2. Readability (25 points):**
- Flesch Reading Ease score >60 (15 pts)
- Average sentence length <25 words (5 pts)
- Paragraph length <150 words (5 pts)

**3. Structure (25 points):**
- Proper heading hierarchy H1→H2→H3 (10 pts)
- At least 5 headings (5 pts)
- Bullet points or numbered lists present (5 pts)
- Introduction and conclusion sections (5 pts)

**4. Metadata (15 points):**
- Title length 50-60 characters (5 pts)
- Meta description 150-160 characters (5 pts)
- At least 3 relevant tags (5 pts)

**5. Sources & Links (10 points):**
- At least 3 credible sources cited (5 pts)
- All links are valid and accessible (5 pts)

**And** total score is summed: 0-100 scale

**And** score is stored in blogs.seoScore

**And** breakdown is available for user review

**And** scoring completes in <2 seconds

**Prerequisites:** Story 4.1

**Technical Notes:**
- Readability: Use `flesch-kincaid` npm package
- Keyword density: Simple regex counting / total words
- LSI keywords: Use list of common semantic variations per topic
- Heading extraction: Parse MDX, count H1/H2/H3 tags
- Metadata validation: String length checks
- Link validation: Use `link-check` package (or skip for MVP, validate on demand)
- Score caching: Recalculate on content edit (Story 5.4)

---

### Story 4.6: Real-Time Progress UI with Convex Subscriptions

**As a** user watching blog generation,
**I want** to see live progress updates,
**So that** I know the system is working and approximately when it will finish.

**Acceptance Criteria:**

**Given** blog generation is in progress
**When** I view the generation screen
**Then** I see real-time UI updates:

**Progress bar shows:**
- 0-20%: "Analyzing topic..."
- 21-40%: "Researching credible sources..." (Firecrawl)
- 41-70%: "Generating SEO-optimized content..." (OpenRouter)
- 71-90%: "Creating hero image..." (Gemini)
- 91-100%: "Calculating SEO score..."

**And** live log stream displays:
- "Found 8 authoritative sources ✓"
- "Generated 1,847 words ✓"
- "Hero image created ✓"
- "SEO Score: 94/100 ✓"

**And** estimated time remaining updates dynamically

**And** progress updates without page refresh (Convex useQuery subscription)

**And** UI updates every 2-5 seconds (not every millisecond, avoid flicker)

**And** if generation takes >5 minutes, show "Taking longer than usual..." message

**And** completion shows success animation (confetti or checkmark)

**Prerequisites:** Story 4.1, Story 1.2 (Convex subscriptions)

**Technical Notes:**
- Convex table: generationProgress { blogId, phase, percentage, logs, estimatedTimeRemaining }
- Backend: Each generation phase updates progress table
- Frontend: useQuery(api.generation.getProgress, { blogId }) subscribes to updates
- Log streaming: Array of log entries, append-only
- Animation: Use framer-motion for smooth transitions
- Loading skeleton: Show placeholder content structure while generating
- Error state: Red progress bar + error message if generation fails

---

### Story 4.7: Trending Topic Suggestions (FR-016)

**As a** user planning content,
**I want** the system to suggest trending blog topics,
**So that** I can write about relevant, high-traffic subjects.

**Acceptance Criteria:**

**Given** I am on /generate page
**When** I click "Suggest Topics" button
**Then** the system analyzes trending topics:
- Use Firecrawl to scrape trending searches (Google Trends, Reddit, Twitter)
- Filter by user's blog category (set in profile)
- Return 5-10 trending topic suggestions

**And** suggestions are displayed as clickable pills:
- "AI tools for remote work" (🔥 Trending)
- "Best productivity apps 2026" (⬆️ Rising)
- "How to use ChatGPT for coding" (💡 Popular)

**And** clicking a suggestion auto-fills topic input

**And** suggestions update daily (cached for 24 hours)

**And** user can generate blog directly from suggestion

**And** trending topics are relevant to user's niche

**Prerequisites:** Story 4.1, Story 4.3 (Firecrawl)

**Technical Notes:**
- Trend sources: Google Trends API (unofficial), Reddit r/all, Twitter trending
- Firecrawl: Use /search with queries like "trending topics {category} 2026"
- Filtering: Match against user's blog category preferences
- Caching: Store trending topics in Convex with 24-hour TTL
- UI: Use shadcn/ui Badge components for topic pills
- Analytics: Track which suggestions users generate from (optimize algorithm)

---

### Story 4.8: Generation Error Handling with Retry (FR-024, FR-073-075)

**As a** user experiencing generation failures,
**I want** clear error messages and retry options,
**So that** I don't lose progress and can recover quickly.

**Acceptance Criteria:**

**Given** blog generation encounters errors
**When** an error occurs
**Then** the system handles errors gracefully:

**Error scenarios:**

1. **OpenRouter API failure:**
   - Save partial progress (topic, sources researched)
   - Show error: "Content generation failed. Retrying..."
   - Auto-retry up to 3 times with exponential backoff (2s, 4s, 8s)
   - If all retries fail: "Content generation service is temporarily unavailable. Please try again in a few minutes."
   - Manual "Retry Now" button

2. **Firecrawl API failure:**
   - Continue generation without sources
   - Show warning: "Source research unavailable. Generating blog with general knowledge."
   - Generated blog lacks citations but is still created

3. **Gemini Image API failure:**
   - Use fallback placeholder image
   - Show warning: "Image generation failed. Using placeholder. You can regenerate later."
   - Blog creation proceeds

4. **Network timeout:**
   - Show error: "Request timed out. Retrying..."
   - Automatic retry (preserve all progress)

5. **Rate limit exceeded:**
   - Show error: "Too many requests. Please wait {timeRemaining} and try again."
   - Disable generate button temporarily
   - Auto-enable when rate limit resets

**And** partial progress is preserved in Convex (never lose user's topic input)

**And** errors are logged to Sentry with full context

**And** user receives email notification if generation fails after all retries (for batch jobs)

**And** retry button is always available (no dead-end error states)

**Prerequisites:** Story 4.1-4.6, Story 1.6 (Sentry)

**Technical Notes:**
- Retry logic: Implement exponential backoff with jitter
- Partial progress: Save topic, category, sources to Convex even if generation fails
- Error classification: Transient (retry) vs permanent (notify user)
- Convex durability: Use Convex Workflow's built-in retry for automatic recovery
- API error codes: Parse OpenRouter/Firecrawl/Gemini error responses
- Timeout handling: Set 3-minute timeout for OpenRouter, 30s for Firecrawl, 20s for Gemini
- User notifications: Use Convex scheduled function to send email if failure persists >10 minutes

---

## Epic 5: Content Management & Editing

**Epic Goal:** Review, refine, and manage generated blogs with rich editing and live preview. Covers FR-025 to FR-033 (9 FRs).

### Story 5.1: Blog List View with Status Filtering

**As a** user,
**I want** to view all my generated blogs organized by status,
**So that** I can find and manage content easily.

**Acceptance Criteria:**

**Given** I am on /drafts, /published, or /dashboard
**When** I view the blog list
**Then** blogs are displayed in a grid or list view (user toggleable)

**And** each blog card shows:
- Hero image thumbnail
- Title (truncated if >60 chars)
- SEO score badge (color-coded: green >85, yellow 70-84, red <70)
- Status indicator (Draft, Scheduled, Published, Failed)
- Created/published date
- Action buttons: Edit, Schedule, Publish, Delete

**And** blogs can be filtered by:
- Status: All, Drafts, Scheduled, Published, Failed
- Date range: This week, This month, Custom
- SEO score: >90, 80-90, <80

**And** blogs can be sorted by:
- Date created (newest first, oldest first)
- SEO score (highest first, lowest first)
- Title (A-Z, Z-A)

**And** search bar allows filtering by title keyword

**And** empty states show helpful messages:
- No drafts: "Generate your first blog to get started"
- No scheduled: "Schedule blogs from your drafts"
- No published: "Publish a draft to see it here"

**And** list updates in real-time as blogs are generated/published (Convex subscription)

**And** pagination or infinite scroll for >50 blogs

**Prerequisites:** Story 4.1 (blogs created), Story 1.2 (Convex queries)

**Technical Notes:**
- Convex query: api.blogs.list({ userId, status, limit, offset })
- Filtering: Client-side for small lists (<100), server-side for large
- Real-time: useQuery subscribes to blogs table filtered by userId
- Grid view: 3 columns desktop, 2 columns tablet, 1 column mobile
- List view: Full-width rows with more metadata visible
- Thumbnail optimization: Use Cloudflare R2 with image resizing (200x112px thumbnails)

---

### Story 5.2: TipTap Rich Text Editor Integration

**As a** user editing a blog,
**I want** a rich text editor with MDX support,
**So that** I can format content easily.

**Acceptance Criteria:**

**Given** I click "Edit" on a blog
**When** the editor opens
**Then** TipTap editor is loaded with:
- Current blog content (MDX converted to rich text)
- Toolbar with formatting options:
  - Text: Bold, Italic, Underline, Strikethrough
  - Headings: H1, H2, H3 (dropdown selector)
  - Lists: Bullet list, Numbered list
  - Links: Insert/edit hyperlinks
  - Images: Insert image (upload or URL)
  - Code: Inline code, code block (syntax highlighting)
  - Blockquote
- Keyboard shortcuts: Cmd+B (bold), Cmd+I (italic), Cmd+K (link), etc.

**And** editor supports MDX features:
- React components in content (preserved but not interactive in editor)
- Frontmatter editing (separate fields above editor)
- Markdown syntax (type `# ` for H1, `- ` for list)

**And** editor has split view:
- Left: Rich text editing
- Right: Live preview (formatted MDX rendering)
- Toggle button to switch between edit/preview/split modes

**And** auto-save triggers:
- Every 10 seconds of inactivity
- On blur (click outside editor)
- Manual save button
- Auto-save indicator shows: "Saving...", "Saved ✓", "Error ⚠️"

**And** editor is mobile-responsive:
- Touch-friendly toolbar on mobile
- Simplified toolbar on small screens
- Full-screen mode available

**Prerequisites:** Story 5.1

**Technical Notes:**
- TipTap: Install `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-image`
- MDX parsing: Use `remark-parse` and `remark-stringify` for MDX ↔ rich text conversion
- Code highlighting: Use `@tiptap/extension-code-block-lowlight` with Prism themes
- Image upload: Use Cloudflare R2, show progress bar during upload
- Autosave: Debounce with 10s delay, use Convex mutation
- Preview: Use `@mdx-js/react` for live rendering
- Accessibility: Ensure all toolbar buttons have ARIA labels and keyboard shortcuts

---

### Story 5.3: Image Upload and AI Regeneration (FR-028)

**As a** user editing a blog,
**I want** to upload custom images or regenerate AI images,
**So that** visuals match my brand and content perfectly.

**Acceptance Criteria:**

**Given** I am editing a blog in TipTap editor
**When** I interact with images
**Then** I have these options:

**Upload custom image:**
- Click "Upload Image" button
- File picker opens (accept: .jpg, .jpeg, .png, .webp, .gif)
- Max file size: 5MB
- Image uploads to Cloudflare R2
- Progress bar shows upload status
- Image inserted at cursor position
- Alt text prompt appears (accessibility)

**Replace hero image:**
- Click "Replace Hero Image" in sidebar
- Same upload flow as above
- Old hero image replaced in blogs.heroImageUrl
- New image shows immediately in preview

**Regenerate hero image with AI:**
- Click "Regenerate Hero Image" in sidebar
- Modal prompts for image description (optional, defaults to blog title)
- Call Gemini 2.5 Flash Image API
- Loading state: "Generating new image..."
- New image replaces old one (old image kept in version history)
- Cost: $0.039 per regeneration

**Insert inline images:**
- TipTap toolbar has image button
- Click → upload dialog or URL input
- Image inserted inline with default width (responsive)
- Click image to resize, align (left, center, right), or delete

**And** all images are optimized automatically:
- Compressed to reasonable file size
- Responsive sizing attributes added
- WebP format preferred (fallback to original format)

**And** image library shows previously uploaded images for reuse

**Prerequisites:** Story 5.2, Story 4.4 (image generation)

**Technical Notes:**
- Upload: Use Convex file storage or direct R2 upload with signed URLs
- Image optimization: Use `sharp` library to compress/resize server-side
- TipTap image extension: Use `@tiptap/extension-image` with upload handler
- R2 configuration: Public read access, private write
- Alt text: Prompt user for alt text, use Gemini Text API to auto-generate if empty
- Version history: Optional for MVP, keep old heroImageUrl in array

---

### Story 5.4: Live Preview and SEO Score Recalculation (FR-029, FR-031)

**As a** user editing a blog,
**I want** to see live preview and updated SEO score,
**So that** I know my changes improve content quality.

**Acceptance Criteria:**

**Given** I am editing a blog in TipTap editor
**When** I make changes to content
**Then** live preview updates in real-time:
- Right pane (or toggle view) shows formatted MDX
- Preview renders exactly as it will appear on user's site
- Headings, lists, links, images all display correctly
- Preview scrolls in sync with editor position (optional enhancement)

**And** SEO score recalculates after editing:
- Debounced trigger: Recalculate 2 seconds after user stops typing
- Score updates in sidebar widget
- Breakdown shows which criteria improved/worsened:
  - Keyword density: 1.5% → 1.8% (+0.3%)
  - Readability: 65 → 72 (+7 pts)
  - Total score: 88 → 94 (+6 pts)

**And** SEO score changes are highlighted:
- Green arrow: Score improved
- Red arrow: Score decreased
- Gray: No change

**And** score recalculation completes in <1 second (no noticeable lag)

**And** suggestions appear if score drops below 80:
- "Add more headings to improve structure"
- "Keyword density too low. Use '{keyword}' more naturally."
- "Readability could be improved. Shorten sentences."

**And** preview mode can be full-screen (distraction-free)

**Prerequisites:** Story 5.2, Story 4.5 (SEO scoring)

**Technical Notes:**
- Preview: Use `@mdx-js/react` with MDXProvider for component rendering
- Debouncing: Use `lodash.debounce` with 2000ms delay
- SEO recalculation: Call same algorithm as Story 4.5 with updated content
- Diff visualization: Store previous score, compare to new score, highlight changes
- Suggestions: Rule-based system (e.g., if keyword density <1%, suggest adding keywords)
- Performance: Run SEO calc in Web Worker to avoid blocking UI

---

### Story 5.5: Draft Saving and Auto-Save (FR-030)

**As a** user editing a blog,
**I want** my changes saved automatically,
**So that** I never lose work due to browser crash or accidental close.

**Acceptance Criteria:**

**Given** I am editing a blog
**When** I make changes
**Then** auto-save triggers in these situations:
- Every 10 seconds after last keystroke (debounced)
- When editor loses focus (blur event)
- When navigating away from page (beforeunload event)
- When clicking "Save Draft" button manually

**And** auto-save indicator shows status:
- "Saving..." (spinner icon, gray)
- "Saved ✓" (checkmark icon, green)
- "Save failed ⚠️" (warning icon, red)
- Last saved time: "Saved 2 minutes ago"

**And** save operation updates Convex blogs table:
- content (string, MDX)
- frontmatter (object, metadata)
- seoScore (number, recalculated)
- updatedAt (timestamp)

**And** save completes in <500ms (feels instant)

**And** if save fails (network error), retry automatically:
- 3 retry attempts with exponential backoff
- If all retries fail, show persistent error banner
- Changes stored in browser localStorage as backup

**And** draft is preserved across browser sessions:
- Reload page → content restored from last save
- Multiple tabs → changes sync via Convex real-time

**And** user can view draft history (optional for MVP):
- "View Previous Versions" button
- Shows timestamped list of saves
- Can restore any previous version

**Prerequisites:** Story 5.2

**Technical Notes:**
- Convex mutation: api.blogs.updateDraft({ blogId, content, frontmatter })
- Debouncing: useDebounce hook with 10s delay
- localStorage backup: Store content in browser storage, clear on successful save
- Optimistic UI: Update local state immediately, rollback on error
- beforeunload: Show "Unsaved changes" prompt if auto-save in progress
- Real-time sync: Use Convex subscriptions to detect external changes (other tabs)

---

### Story 5.6: Blog Deletion (FR-032)

**As a** user,
**I want** to delete unwanted blogs,
**So that** my blog list stays organized.

**Acceptance Criteria:**

**Given** I view a blog in drafts or scheduled status
**When** I click "Delete" button
**Then** a confirmation modal appears:
- "Delete this blog?"
- "This action cannot be undone."
- Blog title displayed for confirmation
- "Cancel" and "Delete" buttons (destructive red style)

**And** clicking "Delete" confirms:
- Blog deleted from Convex blogs table
- Associated images deleted from R2 storage (hero image, inline images)
- Blog removed from UI immediately
- Toast notification: "Blog deleted"

**And** deletion completes in <2 seconds

**And** deletion restrictions:
- Published blogs cannot be deleted (only archived)
- Failed blogs can be deleted
- Batch delete: Select multiple blogs, delete all at once

**And** deleted blogs are soft-deleted (optional enhancement):
- status changed to "deleted"
- Moved to trash (recoverable for 30 days)
- Permanently deleted after 30 days (Convex scheduled function)

**And** if blog is scheduled, canceling scheduled publish before deletion

**Prerequisites:** Story 5.1

**Technical Notes:**
- Convex mutation: api.blogs.delete({ blogId })
- Confirmation: Use shadcn/ui AlertDialog component
- Image cleanup: Delete from R2 using DELETE /object/{key} API
- Soft delete: Add "deleted" status to schema, filter out in queries
- Batch operations: Accept array of blogIds in mutation
- Trash recovery: Create "Restore" button in trash view

---

### Story 5.7: Blog Duplication (FR-033)

**As a** user,
**I want** to duplicate existing blogs,
**So that** I can create variations or templates quickly.

**Acceptance Criteria:**

**Given** I view a blog in any status
**When** I click "Duplicate" button
**Then** a new blog is created:
- Copy all content (title, content, frontmatter)
- Copy hero image (same URL or duplicate file)
- New blog has status "draft"
- Title suffixed with " (Copy)" to avoid confusion
- New blogId generated
- New createdAt timestamp

**And** duplicated blog opens in editor immediately

**And** I can edit title, content, images independently (no link to original)

**And** duplication completes in <3 seconds

**And** use cases supported:
- Create blog series with similar structure
- Test variations for A/B testing (future)
- Use high-performing blogs as templates

**And** duplicate blog does not count against usage quota (only generation does)

**Prerequisites:** Story 5.1, Story 5.2

**Technical Notes:**
- Convex mutation: api.blogs.duplicate({ blogId })
- Copy logic: Spread operator to clone all fields
- Image handling: Optionally duplicate R2 image or reference same URL
- Title suffix: Append " (Copy)" or " (Copy 2)" if duplicate already exists
- Quota: Duplication doesn't increment blogsUsed counter (only generation does)
- Analytics: Track duplicate usage to see which blogs users duplicate most

---

## Epic 6: Calendar Scheduling System

**Epic Goal:** Plan content strategy weeks ahead with visual calendar and automated publishing. Covers FR-034 to FR-041, FR-077 (partial) (8 FRs).

### Story 6.1: Visual Calendar UI Component

**As a** user,
**I want** a visual calendar view,
**So that** I can see my content schedule at a glance.

**Acceptance Criteria:**

**Given** I am on /calendar page
**When** the calendar loads
**Then** I see a monthly calendar grid showing:
- Current month + ability to navigate to next/previous months
- Day cells (Sunday-Saturday or Monday-Sunday based on locale)
- Today highlighted (distinct border or background)
- Blogs scheduled on each date shown as colored indicators:
  - Blue dot: Blog scheduled
  - Multiple dots: Multiple blogs that day
  - Hover shows blog title tooltip

**And** calendar header shows:
- Month and year (e.g., "November 2025")
- Navigation arrows: ← Previous Month | Next Month →
- "Today" button to jump to current date
- View toggle: Month view | Week view | List view

**And** clicking a date shows:
- Sidebar with all blogs scheduled for that date
- Each blog card shows: title, time, SEO score
- "Schedule New Blog" button for that date

**And** calendar is responsive:
- Desktop: Full month grid
- Tablet: Week view by default
- Mobile: List view by default (date-grouped)

**And** unscheduled blogs section shows:
- Sidebar or bottom panel with draggable blog cards
- Blogs in "draft" status that haven't been scheduled
- User can drag these to calendar dates to schedule

**Prerequisites:** Story 5.1 (blogs exist), Story 1.2 (Convex)

**Technical Notes:**
- Calendar library: Use `react-big-calendar` or `@fullcalendar/react`
- Styling: Customize with Tailwind CSS to match blogo design
- Date handling: Use `date-fns` or `dayjs` for date manipulation
- Timezone: Use browser's local timezone, store in UTC in database
- Drag-and-drop: Use `@dnd-kit/core` for smooth drag interactions
- State management: Zustand or React Context for calendar state

---

### Story 6.2: Drag-and-Drop Scheduling (FR-036)

**As a** user,
**I want** to drag blogs onto calendar dates,
**So that** scheduling is quick and intuitive.

**Acceptance Criteria:**

**Given** I have unscheduled blogs in the sidebar
**When** I drag a blog card onto a calendar date
**Then** the blog is scheduled for that date:
- Visual feedback: Calendar cell highlights on hover
- Drop confirms: Blog card animates to calendar date
- Time picker modal appears: "Schedule for Nov 18 at [time picker]"
- Default time: 9:00 AM (user-configurable in settings)
- User confirms time → Blog scheduled

**And** drag-and-drop works for:
- Unscheduled blogs → Calendar (new schedule)
- Calendar date → Different calendar date (reschedule)
- Calendar → Unscheduled list (unschedule)

**And** drag preview shows:
- Semi-transparent blog card following cursor
- Invalid drop zones show "not allowed" cursor
- Valid drop zones highlight with border

**And** scheduled blog updates in Convex:
- blogs.status → "scheduled"
- blogs.scheduledFor → timestamp (date + time in UTC)
- UI updates immediately via Convex subscription

**And** scheduling completes in <500ms (feels instant)

**And** mobile alternative: Click blog → calendar selector → time picker

**Prerequisites:** Story 6.1

**Technical Notes:**
- DnD library: `@dnd-kit/core` with sortable preset
- Drop handler: onDrop(blogId, date) → Convex mutation
- Time picker: shadcn/ui time input or custom component
- Timezone conversion: Convert user's local time to UTC for storage
- Optimistic UI: Update calendar immediately, rollback on error
- Accessibility: Provide keyboard navigation alternative (arrow keys + Enter)

---

### Story 6.3: Manual Scheduling via Date/Time Picker (FR-035)

**As a** user who prefers clicking over dragging,
**I want** to schedule blogs using a date picker,
**So that** I have a precise scheduling method.

**Acceptance Criteria:**

**Given** I click "Schedule" button on a blog
**When** the schedule modal opens
**Then** I see:
- Date picker: Calendar dropdown to select date
- Time picker: Hour:minute selector (12-hour or 24-hour based on locale)
- Timezone indicator: "Scheduling in Pacific Time (PST)"
- Recurring options (future enhancement, skip for MVP)
- "Schedule" and "Cancel" buttons

**And** date picker allows:
- Click any future date (past dates disabled)
- Navigate months with arrows
- Type date manually in MM/DD/YYYY format
- Keyboard shortcuts: arrow keys, Enter to confirm

**And** time picker allows:
- Dropdown or scroll selector for hour and minute
- AM/PM toggle (if 12-hour format)
- Common presets: 9:00 AM, 12:00 PM, 5:00 PM

**And** clicking "Schedule" confirms:
- Blog status → "scheduled"
- scheduledFor set to selected timestamp (UTC)
- Modal closes
- Blog appears on calendar at scheduled date
- Toast: "Blog scheduled for Nov 18 at 9:00 AM"

**And** validation ensures:
- Date is in future (not past)
- Time is valid (00:00-23:59)
- No conflicts with existing scheduled blogs (optional warning)

**Prerequisites:** Story 6.1

**Technical Notes:**
- Date picker: shadcn/ui Calendar + Popover components
- Time picker: Custom component or react-time-picker
- Timezone handling: Use `Intl.DateTimeFormat().resolvedOptions().timeZone` for user's timezone
- Validation: Zod schema for date/time validation
- UTC conversion: 
ew Date(selectedDate).toISOString()` for storage
- Modal: shadcn/ui Dialog component

---

### Story 6.4: Timezone-Aware Scheduling (FR-037)

**As a** user in a specific timezone,
**I want** blogs scheduled in my local time,
**So that** publishing happens at the right time for my audience.

**Acceptance Criteria:**

**Given** I schedule a blog
**When** I select a date and time
**Then** the system:
- Detects my browser's timezone automatically
- Displays all times in my local timezone
- Stores timestamps in UTC in database
- Converts back to my timezone when displaying

**And** timezone is clearly indicated:
- "Scheduling in Pacific Time (PST)" shown in scheduler
- "Scheduled for Nov 18, 9:00 AM PST" in blog card
- UTC time shown in technical details (for debugging)

**And** daylight saving time is handled automatically:
- Scheduled times respect DST transitions
- No blogs "lost" during DST switches

**And** I can change my timezone preference in settings:
- Default: Browser's detected timezone
- Override: Select from timezone dropdown (e.g., "America/Los_Angeles")
- Affects all scheduling and display times

**And** scheduled publish triggers at correct local time:
- Example: Scheduled for "Nov 18, 9:00 AM PST"
- Convex scheduled function runs at 2025-11-18T17:00:00Z (UTC)
- Blog publishes exactly at 9:00 AM Pacific time

**Prerequisites:** Story 6.2-6.3

**Technical Notes:**
- Timezone detection: `Intl.DateTimeFormat().resolvedOptions().timeZone`
- Library: Use `date-fns-tz` for timezone conversions
- Storage: Always store as ISO 8601 UTC string
- Display: Convert to user's timezone using `formatInTimeZone()`
- Convex scheduled function: Use `{ type: "scheduled", ts: timestampUTC }` for precise scheduling
- DST handling: date-fns-tz handles this automatically

---

### Story 6.5: Schedule Status Indicators (FR-038, FR-040)

**As a** user viewing the calendar,
**I want** visual indicators for blog status,
**So that** I can see what's scheduled, published, or failed at a glance.

**Acceptance Criteria:**

**Given** I view the calendar
**When** blogs have different statuses
**Then** I see color-coded indicators:

**Status colors:**
- **Scheduled** (blue): Blog waiting to publish
- **Published** (green): Blog successfully published
- **Failed** (red): Publish attempt failed, needs attention
- **Draft** (gray): In unscheduled list, not on calendar

**And** indicators show on calendar:
- Small colored dots on calendar dates
- Multiple dots if multiple blogs that day
- Larger indicator in day cell if >3 blogs

**And** clicking a date shows detailed status:
- Sidebar lists all blogs for that date
- Each blog card has status badge
- Failed blogs show error icon and message
- "Retry Publish" button for failed blogs

**And** calendar legend explains colors:
- Legend visible at bottom of calendar
- 🔵 Scheduled | 🟢 Published | 🔴 Failed

**And** failed blogs are prominent:
- Red border around date cell
- Notification badge in calendar header: "2 failed publishes"
- Click to see list of failures

**And** status updates in real-time (Convex subscription)

**Prerequisites:** Story 6.1-6.4

**Technical Notes:**
- Calendar event styling: Apply background color based on blogs.status
- Failed blog detection: Query blogs with status="failed" and scheduledFor < now
- Real-time: useQuery subscribes to blogs table, calendar re-renders on change
- Notification badge: Count of failed blogs, show in header
- Retry logic: Re-trigger publish workflow (Story 7.1)

---

### Story 6.6: Rescheduling and Unscheduling (FR-039)

**As a** user managing my schedule,
**I want** to move scheduled blogs to different dates,
**So that** I can adjust my content plan flexibly.

**Acceptance Criteria:**

**Given** a blog is scheduled
**When** I want to change the schedule
**Then** I have these options:

**Option 1: Drag to new date**
- Drag blog from calendar date to new date
- Time picker modal appears: "Reschedule to Nov 20 at [time]"
- Confirm → blog moved, scheduledFor updated

**Option 2: Click to reschedule**
- Click scheduled blog card
- "Reschedule" button in detail view
- Date/time picker opens with current schedule pre-filled
- Select new date/time → confirm → updated

**Option 3: Unschedule**
- Drag blog from calendar to "Unscheduled" list
- OR click "Unschedule" button in detail view
- Blog status → "draft"
- scheduledFor → null
- Blog removed from calendar, appears in unscheduled list

**And** rescheduling updates Convex immediately:
- blogs.scheduledFor updated to new timestamp
- Convex scheduled function canceled and recreated
- UI reflects change instantly

**And** bulk rescheduling:
- Select multiple blogs (checkbox)
- "Reschedule Selected" button
- Date picker → all blogs moved to new date with staggered times (e.g., 9 AM, 10 AM, 11 AM)

**And** rescheduling respects constraints:
- Can't schedule for past dates
- Warns if scheduling >10 blogs on same day

**Prerequisites:** Story 6.2-6.5

**Technical Notes:**
- Convex mutation: api.blogs.reschedule({ blogId, newScheduledFor })
- Convex scheduled function: Use `db.cancel(jobId)` and `db.schedule()` for new time
- Bulk operations: Mutation accepts array of blogIds and single new date
- Staggering: Increment time by 1 hour for each blog in bulk reschedule
- Validation: Check new date is future date

---

### Story 6.7: Automated Publishing with Convex Scheduled Functions (FR-041)

**As a** user with scheduled blogs,
**I want** blogs to publish automatically at the scheduled time,
**So that** I don't have to manually publish each one.

**Acceptance Criteria:**

**Given** a blog is scheduled for a specific date/time
**When** the scheduled time arrives
**Then** Convex scheduled function triggers automatically:
- Function `publishScheduledBlog(blogId)` runs at scheduled UTC timestamp
- Validates GitHub connection is still active
- Generates MDX file from blog content
- Commits to GitHub repository (Story 7.1)
- Tracks deployment status
- Updates blog status to "published" or "failed"

**And** scheduled function is durable:
- If function fails, auto-retries up to 3 times
- Retries happen 1 minute apart
- If all retries fail, status → "failed", user notified

**And** scheduling is precise:
- Publishes within 60 seconds of scheduled time
- No blogs published early or significantly late

**And** user receives notifications:
- Email: "Your blog '{title}' was published successfully"
- In-app: Toast notification if user is online
- Push notification (future enhancement)

**And** failed publishes are handled:
- Blog status → "failed"
- Error message stored (e.g., "GitHub API unavailable")
- User can view error and retry manually
- Email notification: "Publish failed for '{title}'. Please retry."

**And** scheduling scales:
- System handles 100+ scheduled blogs per day
- No performance degradation with many scheduled jobs

**Prerequisites:** Story 6.1-6.6, Story 7.1 (Publishing workflow)

**Technical Notes:**
- Convex scheduled functions: Use `ctx.scheduler.runAt(timestamp, "publishScheduledBlog", { blogId })`
- Durability: Convex handles retries automatically with `.retry()` configuration
- Precision: Convex guarantees execution within 1 minute of scheduled time
- Email notifications: Use Resend API with blog publish template
- Error logging: Log all failures to Sentry with context (blogId, userId, error)
- Cleanup: Cancel scheduled function if blog is unscheduled or deleted

---

### Story 6.8: Scheduled Publish Failure Notifications (FR-077 partial)

**As a** user,
**I want** to be notified if scheduled publish fails,
**So that** I can take corrective action quickly.

**Acceptance Criteria:**

**Given** a scheduled blog fails to publish
**When** all retry attempts are exhausted
**Then** the user receives notifications:

**Email notification:**
- Subject: "Publish Failed: {blog title}"
- Body: "Your blog scheduled for {date/time} failed to publish. Error: {error message}. Please review and retry from your dashboard."
- CTA button: "View Blog" → links to blog in dashboard
- Sent within 5 minutes of final failure

**In-app notification:**
- Toast notification (if user is online): "Publish failed: {blog title}. View details."
- Dashboard banner: "2 scheduled publishes failed. Review now →"
- Red indicator on calendar date

**And** blog detail view shows:
- Status: Failed
- Error message: "{detailed error from GitHub/API}"
- Timestamp of failure
- "Retry Publish" button
- "Edit & Fix" button (if content issue)
- "Unschedule" button

**And** error messages are user-friendly:
- Technical errors translated to plain English
- Actionable suggestions provided
- Link to troubleshooting docs

**And** notification preferences (in settings):
- User can toggle email notifications on/off
- User can set notification frequency: Immediate, Daily digest, Weekly summary

**Prerequisites:** Story 6.7, Story 7.3 (Deployment tracking)

**Technical Notes:**
- Email service: Resend API with failure template
- Notification trigger: Convex action after all retries fail
- In-app notifications: Store in notifications table, display in UI
- Error translation: Map technical errors to user-friendly messages
- Preferences: Store in users.notificationPreferences
- Retry button: Calls same publish workflow as Story 7.1

---

## Epic 7: Publishing & Deployment Automation

**Epic Goal:** Commit blogs to GitHub and track real-time deployment status with live site links. Covers FR-042 to FR-050, FR-077 (partial) (9 FRs).

### Story 7.1: Immediate "Publish Now" Action (FR-042-045)

**As a** user ready to publish a blog,
**I want** to publish immediately to my GitHub repository,
**So that** my blog goes live on my site right away.

**Acceptance Criteria:**

**Given** I have a blog in draft or scheduled status
**When** I click "Publish Now" button
**Then** the publishing workflow initiates:

1. **Pre-publish validation** (Story 3.8):
   - Verify GitHub connection active
   - Verify repository accessible
   - Verify branch exists
   - Check write permissions

2. **MDX file generation:**
   - Convert blog content to MDX format
   - Generate frontmatter:
     ```yaml
     ---
     title: "10 AI Tools for Developers"
     description: "Discover the best AI tools..."
     date: "2025-11-18"
     tags: ["AI", "Development", "Productivity"]
     image: "/images/ai-tools-hero.webp"
     seoScore: 94
     ---
     ```
   - Ensure proper formatting (no syntax errors)

3. **Filename generation:**
   - Convert title to kebab-case: "10-ai-tools-for-developers"
   - Add .mdx extension
   - Check for filename conflicts (append -2 if exists)
   - Final path: `/content/blog/10-ai-tools-for-developers.mdx`

4. **GitHub commit:**
   - Use Octokit to create/update file
   - API: PUT /repos/{owner}/{repo}/contents/{path}
   - Commit message: "Add blog: 10 AI Tools for Developers"
   - Branch: User's configured branch (default "main")

5. **Post-commit:**
   - Blog status → "published"
   - publishedAt → current timestamp
   - githubCommitSha stored (for tracking)

**And** entire publish flow completes in <10 seconds

**And** real-time UI shows progress (Story 7.2)

**And** user receives link to published blog (Story 7.3)

**Prerequisites:** Story 3.8 (validation), Story 5.2 (content ready)

**Technical Notes:**
- Octokit: `@octokit/rest` library
- Commit API: PUT /repos/{owner}/{repo}/contents/{path} with content (base64 encoded)
- Conflict resolution: GET file first, check SHA, update if exists
- Frontmatter: Use `gray-matter` library to stringify
- Kebab-case: Use `lodash.kebabCase` or custom function
- Error handling: Catch GitHub API errors, display to user

---

### Story 7.2: Real-Time Deployment Status UI (FR-046-047)

**As a** user publishing a blog,
**I want** to see real-time deployment progress,
**So that** I know exactly what's happening and when it will be live.

**Acceptance Criteria:**

**Given** publish workflow is initiated
**When** I view the publish modal or page
**Then** I see real-time status updates:

**Phase 1: Committing to GitHub**
- Progress: 0-30%
- Status: "Committing to GitHub..."
- Log: "✓ MDX file generated"
- Log: "✓ Commit created: {commitSha}"
- Duration: ~5 seconds

**Phase 2: Build Triggered**
- Progress: 31-60%
- Status: "Build triggered on {platform}..." (Netlify/Vercel/etc.)
- Log: "✓ Webhook received"
- Log: "⏳ Build in progress..."
- Duration: ~30-60 seconds (depends on platform)

**Phase 3: Deployment**
- Progress: 61-90%
- Status: "Deploying to production..."
- Log: "✓ Build completed"
- Log: "⏳ Deploying to CDN..."
- Duration: ~10-20 seconds

**Phase 4: Live**
- Progress: 100%
- Status: "✅ Published successfully!"
- Log: "✓ Blog is live"
- Log: "🔗 {liveURL}"
- Confetti animation (brief, celebratory)

**And** UI components:
- Progress bar (smooth animation, not jumpy)
- Phase indicator: Step 1/4, 2/4, etc.
- Live log stream (scrolls automatically to latest)
- Estimated time remaining: "~2 minutes remaining"
- Cancel button (stops workflow, reverts status)

**And** updates happen without page refresh (Convex subscriptions)

**And** deployment logs are stored for review later

**Prerequisites:** Story 7.1

**Technical Notes:**
- Progress tracking: Convex table `deployments` { blogId, phase, progress, logs, estimatedTime }
- Real-time: useQuery subscribes to deployments table
- Phase transitions: Backend updates phase after each step completes
- Netlify tracking: Optional webhook integration (if user provides webhook URL)
- Vercel tracking: Future integration via Vercel API
- Fallback: If platform tracking unavailable, estimate based on typical deploy time (60s)
- Animation: Use framer-motion for progress bar, log entries fade in

---

### Story 7.3: Live Site URL and Deployment Confirmation (FR-048)

**As a** user who published a blog,
**I want** a link to the live blog post,
**So that** I can verify it's published correctly and share it.

**Acceptance Criteria:**

**Given** blog is published successfully
**When** deployment completes
**Then** I receive:

**Live URL:**
- Constructed from user's configured domain
- Format: `{userDomain}/blog/{slug}`
- Example: `https://mysite.com/blog/10-ai-tools-for-developers`
- Displayed prominently in success state
- "View Live Blog" button (opens in new tab)

**And** blog card shows published status:
- Green "Published" badge
- Published date: "Published 5 minutes ago"
- Live URL link (clickable)
- Social share buttons: Twitter, LinkedIn, Copy Link

**And** published blogs list includes:
- Thumbnail, title, SEO score
- Published date
- Live URL
- Actions: View Live, Duplicate, Archive

**And** URL validation:
- Test that URL is accessible (HTTP 200)
- If 404, show warning: "Blog committed but not yet live. Framework may need rebuild."
- Provide troubleshooting link

**And** user can configure domain in settings:
- Default: Detected from GitHub Pages or deployment platform
- Override: Custom domain (e.g., "blog.mycompany.com")

**Prerequisites:** Story 7.1-7.2

**Technical Notes:**
- Domain detection: Check GitHub repo settings for Pages domain or Netlify/Vercel deployment URL
- URL construction: `${domain}/blog/${slug}` (assume standard content-collections pattern)
- Validation: Use `fetch()` to check URL returns 200 (optional, can skip for MVP)
- Social share: Use native share API or custom share buttons
- Settings: Store user's preferred domain in githubConnections.customDomain

---

### Story 7.4: Deployment Failure Tracking and Alerts (FR-049)

**As a** user whose deployment failed,
**I want** clear error messages and failure tracking,
**So that** I can diagnose and fix issues quickly.

**Acceptance Criteria:**

**Given** deployment encounters an error
**When** failure is detected
**Then** system captures failure details:

**Error information:**
- Phase where failure occurred (Commit, Build, Deploy)
- Error message from API (GitHub, Netlify, etc.)
- Timestamp of failure
- Attempted retries and results

**And** blog status updates:
- status → "failed"
- Error message stored in blogs.deploymentError
- Retry count tracked

**And** user sees clear error UI:
- Red progress bar at failure point
- Error icon and message:
  - "Commit failed: GitHub API rate limit exceeded"
  - "Build failed: Content-collections configuration error"
  - "Deploy failed: Netlify deployment timed out"
- Suggested actions:
  - "Wait 10 minutes and retry" (rate limit)
  - "Check content-collections config" (build error)
  - "Contact support" (unknown error)
- "Retry Publish" button
- "View Error Details" button (technical logs)

**And** error notifications:
- Email: "Publish failed: {blog title}" (if enabled in settings)
- In-app: Toast notification + dashboard alert
- Log to Sentry with full context

**And** failed blogs are highlighted:
- Dashboard shows "Failed" badge (red)
- Calendar shows red indicator on scheduled date
- Retry button prominent in blog card

**Prerequisites:** Story 7.1-7.3

**Technical Notes:**
- Error capture: Wrap all API calls in try-catch, log errors to Convex
- Error types: Create enum for common failures (rate limit, auth, network, build, deploy)
- User-friendly messages: Map technical errors to plain English
- Sentry logging: Include blogId, userId, phase, error stack trace
- Retry logic: Allow manual retry, implement exponential backoff for auto-retry
- Error details modal: Show raw API response for debugging (collapsed by default)

---

### Story 7.5: Manual Retry for Failed Deployments (FR-050)

**As a** user with a failed deployment,
**I want** to retry publishing manually,
**So that** I can resolve transient issues without recreating the blog.

**Acceptance Criteria:**

**Given** a blog has failed status
**When** I click "Retry Publish" button
**Then** the publish workflow reruns:
- Same content, same settings
- Fresh attempt at commit → build → deploy
- Progress UI shows (same as Story 7.2)
- Retry count increments (track attempts)

**And** retry respects constraints:
- Can't retry if GitHub connection lost (show reconnect prompt)
- Can't retry if rate limited (show cooldown timer)
- Unlimited retries allowed (user can keep trying)

**And** retry options:
- **Simple retry:** Same as before, no changes
- **Edit & retry:** Open editor to fix content issues, then retry
- **Force retry:** Skip validation, attempt publish anyway (advanced)

**And** successful retry updates status:
- status → "published"
- publishedAt → current timestamp
- deploymentError → null
- Retry count displayed: "Published after 2 attempts"

**And** retry button is accessible from:
- Blog card in failed list
- Blog detail view
- Calendar event (if was scheduled)
- Email notification (link to retry)

**Prerequisites:** Story 7.1-7.4

**Technical Notes:**
- Convex mutation: api.blogs.retryPublish({ blogId })
- Retry logic: Call same publish workflow as Story 7.1
- State management: Clear previous error state before retry
- Cooldown: If rate limited, disable button and show countdown timer
- Edit & retry: Open editor, mark as draft, allow republish after edits
- Retry tracking: Increment blogs.retryCount, log to analytics

---

## Epic 8: Dashboard & Monitoring

**Epic Goal:** Unified view of blog pipeline with quick actions and usage tracking. Covers FR-051 to FR-056 (6 FRs).

### Story 8.1: Dashboard Overview (FR-051-052)

**As a** user,
**I want** a dashboard showing my blog pipeline at a glance,
**So that** I can quickly understand my content status.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to /dashboard
**Then** I see dashboard widgets:

**1. Quick Stats Cards (StatsOverview component):**
- Shows Blogs/Drafts/Scheduled/Published with trend arrows and captions.

**2. Calendar Preview (link to /dashboard/calendar):**
- Mini view, “View Full Calendar” CTA.

**3. Blog Tables (BlogTable component):**
- Tables for Drafts/Scheduled/Published with status badges, SEO, and actions (Edit/Schedule).

**4. Images Section (ImageGallery component):**
- Grid of generated/hero images with labels.

**5. Editor Section (EditorPanel component):**
- CTA to TipTap editor for selected blog (/dashboard/drafts).

**6. Settings & Preferences (SettingsPanel + NotificationPreferences):**
- Workspace, timezone, notifications, repo placeholders; local notification prefs.

**7. Sidebar Navigation (DashboardSidebar):**
- Links to Overview, Calendar, Blogs, Drafts, Images, Settings; New Blog button.

**Naming/Routes (aligned to Epic 4):**
- Routes: /dashboard/drafts, /dashboard/generate, /dashboard/blogs/$blogId, /dashboard/calendar.
- Queries/Mutations: prefix with blogs (e.g., queries.blogs.listByStatus, queries.blogs.countByStatus, queries.blogs.getBlog, mutations.blogs.updateContent).
- Status values: draft | generating | scheduled | published | failed.
- Optional TipTap save: mutations.blogs.updateContent(blogId, content, frontmatter).

**And** dashboard updates in real-time (Convex subscriptions):
- Stats refresh when blogs are generated/published
- Activity feed updates with new actions
- Usage counter updates after generation

**And** dashboard is mobile-responsive:
- Cards stack vertically on small screens
- Condensed views for stats
- Bottom navigation for quick actions (mobile)

**Prerequisites:** Story 1.8 (navigation), Story 2.6 (usage tracking)

**Technical Notes:**
- Convex queries: Aggregate stats from blogs table (count by status, date range)
- Real-time: useQuery subscribes to blogs, updates stats reactively
- Activity feed: Store recent actions in userActivity table, query latest 10
- Caching: Memoize stats calculations to avoid repeated queries
- Responsive: Use Tailwind breakpoints (sm:, md:, lg:)

---

### Story 8.2: Usage Statistics Display (FR-053)

**As a** user,
**I want** detailed usage statistics,
**So that** I understand my consumption and plan accordingly.

**Acceptance Criteria:**

**Given** I view the dashboard or /billing page
**When** I check usage stats
**Then** I see:

**Current Period Usage:**
- Blogs generated this month: 15
- Blogs remaining: 35 (Pro tier) or 0 (Free tier exceeded)
- Progress bar: 30% used (color-coded: green <70%, yellow 70-90%, red >90%)
- Reset date: "Resets on Dec 1, 2025"

**Historical Usage:**
- Chart showing daily/weekly generation over time
- Comparison to previous month: +25% or -10%
- Peak usage days highlighted

**Usage Breakdown:**
- By status: 5 drafts, 5 scheduled, 5 published
- By category: 10 Tech, 3 Business, 2 Lifestyle
- Average SEO score: 88/100

**Cost Insights (optional for MVP):**
- API costs this month: $1.26 (15 blogs × $0.084)
- Projected costs: $4.20 if using full quota
- Cost per blog average: $0.084

**And** usage warnings appear:
- At 80% usage: Toast "You've used 80% of your quota. Consider upgrading."
- At 100% usage: Banner "Quota reached. Upgrade to continue generating."
- Email notification at 90% and 100%

**Prerequisites:** Story 2.6 (usage tracking)

**Technical Notes:**
- Convex query: Aggregate blogs by createdAt, status, category
- Chart library: Use recharts or chart.js for visualizations
- Historical data: Store monthly snapshots in usageHistory table
- Cost calculation: blogs.count × $0.084 (hardcoded for MVP)
- Warnings: Check usage percentage, show toast if threshold crossed

---

### Story 8.3: GitHub Connection Status Widget (FR-054)

**As a** user,
**I want** GitHub connection status visible on dashboard,
**So that** I'm aware if publishing will work.

**Acceptance Criteria:**

**Given** I view the dashboard
**When** I check GitHub status widget
**Then** I see:

**Connected status:**
- Green badge: "GitHub Connected ✓"
- Repository: username/repo-name
- Branch: main
- Framework: Next.js 15
- Last verified: 2 hours ago

**Disconnected status:**
- Gray badge: "GitHub Not Connected"
- CTA: "Connect GitHub" button
- Warning: "You won't be able to publish until GitHub is connected"

**Error status:**
- Red badge: "GitHub Connection Error ⚠️"
- Error message: "Token expired" or "Repository not found"
- CTA: "Reconnect" button

**And** clicking widget opens connection details modal (Story 3.5)

**And** status updates in real-time:
- If connection lost (token revoked), status updates immediately
- If repository deleted, status shows error

**And** dashboard highlights connection issues:
- If disconnected, widget is prominent (top of dashboard)
- If error, show alert banner across dashboard

**Prerequisites:** Story 3.5 (connection status tracking)

**Technical Notes:**
- Convex query: api.github.getConnectionStatus(userId)
- Real-time: useQuery subscribes to githubConnections table
- Status check: Background job verifies connection every 24 hours (Story 3.7)
- Widget styling: Use color-coded badges (green/gray/red)

---

### Story 8.4: Quick Actions Menu (FR-055)

**As a** user,
**I want** quick access to common actions,
**So that** I can navigate efficiently without multiple clicks.

**Acceptance Criteria:**

**Given** I am on any page
**When** I view the dashboard or navigation
**Then** I see quick action buttons:

**Primary actions:**
- **Generate New Blog:** Opens /generate page
- **View Calendar:** Opens /calendar page
- **View Drafts:** Opens /drafts page

**Secondary actions (dropdown):**
- View Published
- Manage GitHub Connection
- Check Usage
- Account Settings

**And** quick actions are accessible via:
- Dashboard: Large buttons in hero section
- Navigation: "+" button (top-right) → dropdown menu
- Keyboard shortcuts:
  - CMD+N: New blog generation
  - CMD+K: Command palette (search all actions)
  - CMD+D: Go to drafts
  - CMD+C: Go to calendar

**And** command palette (CMD+K) shows:
- Searchable list of all actions
- Recent actions at top
- Keyboard navigation (arrow keys, Enter)
- Fuzzy search (type "gen" → "Generate New Blog")

**And** mobile quick actions:
- Bottom navigation bar with icons
- Floating action button (FAB) for "Generate"

**Prerequisites:** Story 1.8 (navigation), Story 8.1 (dashboard)

**Technical Notes:**
- Command palette: Use cmdk library or custom implementation
- Keyboard shortcuts: Use react-hotkeys-hook or native event listeners
- Navigation: React Router or TanStack Router for routing
- Mobile FAB: Fixed position button, opens action sheet

---

### Story 8.5: Blog List Search and Filtering (FR-056)

**As a** user with many blogs,
**I want** to search and filter my blog list,
**So that** I can find specific blogs quickly.

**Acceptance Criteria:**

**Given** I am viewing blog list (drafts, scheduled, or published)
**When** I use search/filter controls
**Then** I can:

**Search by text:**
- Search bar at top of list
- Placeholder: "Search blogs by title..."
- Searches blog titles in real-time (debounced)
- Shows match count: "Found 5 blogs matching 'AI tools'"
- Clear button (×) to reset search

**Filter by status:**
- Dropdown: All, Drafts, Scheduled, Published, Failed
- Multi-select: Show drafts AND scheduled
- Badge shows active filters: "Showing: Drafts, Scheduled"

**Filter by date:**
- Presets: Today, This Week, This Month, Custom Range
- Custom range: Date picker (start and end date)
- Shows results: "15 blogs from Nov 1 - Nov 18"

**Filter by SEO score:**
- Range slider: 0-100
- Presets: Excellent (>90), Good (80-90), Needs Work (<80)
- Shows count: "12 blogs with score >90"

**Sort options:**
- Date: Newest first, Oldest first
- SEO Score: Highest first, Lowest first
- Title: A-Z, Z-A

**And** filters persist:
- Saved in URL query params (?status=draft&sort=score-desc)
- Sharable URLs (filter state preserved)
- Remembered across sessions (localStorage)

**And** filters are combinable:
- Search "AI" + filter "Drafts" + sort "Score desc"
- Shows: Draft blogs with "AI" in title, highest scores first

**And** empty state shows helpful message:
- "No blogs found matching your filters. Try adjusting your search."

**Prerequisites:** Story 5.1 (blog list)

**Technical Notes:**
- Search: Client-side filtering for <100 blogs, server-side for large lists
- Debouncing: 300ms delay for search input
- Convex query: Support filter parameters (status, dateRange, minSeoScore)
- URL state: Use react-router or tanstack-router for query params
- Filter UI: shadcn/ui Select, DatePicker, Slider components

---

## Epic 9: Subscription & Billing

**Epic Goal:** Monetize with frictionless free tier and simple upgrade path. Covers FR-057 to FR-064 (8 FRs).

### Story 9.1: Free Tier Implementation (FR-057-058)

**As a** new user,
**I want** a free tier to try blogo,
**So that** I can evaluate the product before paying.

**Acceptance Criteria:**

**Given** I create a new account
**When** my account is created
**Then** I am automatically on the Free tier:
- 3 blogs/month quota
- All features accessible
- No credit card required
- No time limit (free forever)

**And** free tier limitations:
- Public GitHub repositories only
- No team collaboration (future feature)
- Standard support (email only, no priority)

**And** usage tracking enforces limit:
- blogsUsed counter increments with each generation
- Quota resets monthly on subscription anniversary (30 days from signup)
- Hard limit: Can't generate >3 blogs/month

**And** when approaching limit:
- At 2/3 used: Toast "1 blog remaining this month"
- At 3/3 used: Banner "Quota reached. Upgrade to continue." + disable generate button

**And** blocked state UI:
- Generate button disabled (grayed out)
- Tooltip: "Upgrade to Pro for 50 blogs/month"
- Prominent "Upgrade Now" CTA on dashboard
- Email: "You've reached your free tier limit. Upgrade to continue generating blogs."

**Prerequisites:** Story 2.1 (user creation), Story 2.6 (usage tracking)

**Technical Notes:**
- Default subscription: { tier: "free", blogsUsed: 0, quotaResetDate: Date.now() + 30 days }
- Quota check: Before generation, verify blogsUsed < 3 (Free) or < 50 (Pro)
- Quota reset: Convex scheduled function runs daily, resets quotas for users with quotaResetDate < now
- Public repo enforcement: Check GitHub repo visibility, block private repos for Free tier

---

### Story 9.2: Upgrade Prompts (FR-060)

**As a** free tier user approaching my limit,
**I want** timely upgrade prompts,
**So that** I'm aware of Pro tier benefits before hitting the wall.

**Acceptance Criteria:**

**Given** I am on the Free tier
**When** I reach usage milestones
**Then** I see upgrade prompts:

**At 67% usage (2/3 blogs):**
- Toast notification: "1 blog remaining. Upgrade to Pro for 50 blogs/month at $10."
- "Upgrade" button in toast

**At 100% usage (3/3 blogs):**
- Dashboard banner (persistent): "You've reached your free tier limit. Upgrade to Pro to continue generating."
- Banner shows Pro benefits:
  - 50 blogs/month ($0.20 per blog)
  - Private repository access
  - Priority support
- Large "Upgrade to Pro - $10/month" button

**Trying to generate when quota exceeded:**
- Modal blocks action: "Upgrade Required"
- Message: "You've used all 3 free blogs this month. Upgrade to Pro for 50 blogs/month."
- Comparison table:
  - Free: 3 blogs ($0/month)
  - Pro: 50 blogs ($10/month) → Save 80% vs. alternatives
- "Upgrade to Pro" button
- "Cancel" button (closes modal, no generation)

**Strategic prompts (non-intrusive):**
- Generate page: Small banner "Upgrade to Pro for batch generation"
- Calendar page: Tooltip "Pro users can schedule unlimited blogs"
- Settings page: Section showing Pro features

**And** prompts are contextual:
- Show benefits relevant to current page
- Don't spam (max 1 prompt per session)
- Dismissible (except hard limit modal)

**Prerequisites:** Story 9.1

**Technical Notes:**
- Prompt triggers: Check usage percentage, show prompts at thresholds
- Modal: Use shadcn/ui AlertDialog with comparison table
- Dismissal tracking: Store dismissed prompts in localStorage
- Analytics: Track which prompts convert to upgrades

---

### Story 9.3: Pro Tier Upgrade with Autumn (FR-059)

**As a** user ready to upgrade,
**I want** a simple payment flow,
**So that** I can start using Pro features immediately.

**Acceptance Criteria:**

**Given** I click "Upgrade to Pro"
**When** the payment flow opens
**Then** I see Autumn-powered checkout:
- Plan details: Pro - $10/month, 50 blogs/month
- Payment form: Credit card fields (Stripe-powered via Autumn)
- No account creation (already logged in)
- Terms & Conditions checkbox

**And** completing payment:
- Autumn processes payment
- Subscription created in Autumn
- Convex user record updated:
  - subscription.tier → "pro"
  - subscription.blogsUsed → 0 (reset quota)
  - subscription.quotaResetDate → 30 days from now
  - subscription.autumnSubscriptionId → stored

**And** immediate Pro access:
- Generate button enabled
- Quota shown: 0/50 blogs
- Dashboard: "Pro" badge visible
- Private repo access enabled
- Success toast: "Welcome to Pro! You can now generate 50 blogs/month."

**And** payment flow completes in <60 seconds

**And** edge cases handled:
- Payment failure: Show error, allow retry
- Double-click prevention: Disable submit button during processing
- Existing Pro user: Show "Already subscribed" message

**Prerequisites:** Story 9.1-9.2

**Technical Notes:**
- Autumn integration:
  - `autumn.attach()` to link user account
  - `autumn.billing()` for checkout UI
  - `autumn.check()` to verify subscription status
- Payment success webhook: Autumn calls Convex HTTP endpoint
- Convex HTTP handler: Update user subscription on webhook
- Security: Verify webhook signature to prevent fraud
- Redirect: After payment, redirect to /dashboard with success param

---

### Story 9.4: Billing History and Subscription Management (FR-063-064)

**As a** Pro user,
**I want** to view my billing history and manage my subscription,
**So that** I have full control over payments.

**Acceptance Criteria:**

**Given** I am on /billing page
**When** I view subscription details
**Then** I see:

**Current Subscription:**
- Plan: Pro ($10/month)
- Status: Active
- Renewal date: Dec 18, 2025
- Payment method: Visa ending in 1234
- "Update Payment Method" button
- "Cancel Subscription" button

**Billing History:**
- Table showing all past invoices:
  - Date, Amount, Status (Paid/Failed), Invoice PDF link
  - Example: Nov 18, 2025 | $10.00 | Paid ✓ | Download PDF
- Pagination or "Load More" for long history

**Usage This Month:**
- Blogs generated: 15/50
- Amount saved vs. alternatives: $118 (vs. $128 for Jasper + Surfer)
- Average cost per blog: $0.20 ($10/50)

**Downgrade/Cancel Options:**
- "Downgrade to Free" button:
  - Modal: "Downgrade to Free tier?"
  - Warning: "You'll lose Pro features at the end of your billing period (Dec 18)"
  - Keeps access until period ends (no prorating)
- "Cancel Subscription" button:
  - Separate from downgrade
  - Same grace period (access until end of period)
  - Cancellation survey (optional): "Why are you canceling?"

**And** subscription changes take effect:
- Downgrade: tier → "free" on next renewal date
- Cancel: tier → "free" on next renewal date
- No immediate access revocation (user-friendly)

**And** email notifications sent:
- Payment success: "Payment received for Pro subscription"
- Payment failure: "Payment failed. Update payment method."
- Cancellation: "Subscription cancelled. Access until Dec 18."

**Prerequisites:** Story 9.3

**Technical Notes:**
- Autumn API: Fetch subscription and invoice history
- Cancellation: Call `autumn.cancelSubscription(subscriptionId)`
- Grace period: Store cancelledAt timestamp, keep Pro access until quotaResetDate
- Invoice PDFs: Link to Autumn's invoice URL or generate custom PDFs
- Payment method update: Use Autumn's update payment UI

---

### Story 9.5: Private Repository Access for Pro Tier (FR-061)

**As a** Pro user,
**I want** to publish to private GitHub repositories,
**So that** I can keep my code private while using blogo.

**Acceptance Criteria:**

**Given** I am a Pro user
**When** I connect GitHub and select a repository
**Then** I can select private repositories:
- Repository dropdown shows both public and private repos
- Private repos labeled with 🔒 icon
- Free tier users see private repos grayed out with "Pro" badge

**And** attempting to select private repo on Free tier:
- Modal: "Private repositories require Pro"
- Benefits explained: "Upgrade to Pro for private repo access + 50 blogs/month"
- "Upgrade Now" button

**And** Pro users can publish to private repos:
- No restrictions
- Publishing workflow identical to public repos (Story 7.1)
- GitHub OAuth scopes already request `repo` access (public + private)

**And** downgrading from Pro to Free:
- If connected to private repo, show warning:
  - "You're downgrading to Free. Private repo publishing will be disabled."
  - "Reconnect to a public repo or upgrade to continue."
- After downgrade: Publish button disabled if private repo connected
- Error message: "Private repository access requires Pro tier. Please upgrade or switch to a public repository."

**Prerequisites:** Story 3.2 (repo selection), Story 9.3 (Pro tier)

**Technical Notes:**
- GitHub API: Check repo.private field when fetching repos
- Tier check: Before publishing, verify user.subscription.tier === "pro" if repo is private
- UI filtering: Show all repos but disable private ones for Free tier users
- OAuth scopes: `repo` scope covers both public and private (no additional scope needed)

---

### Story 9.6: Quota Reset Automation (FR-062)

**As a** user,
**I want** my quota to reset automatically each month,
**So that** I don't have to manually track billing cycles.

**Acceptance Criteria:**

**Given** I have an active subscription (Free or Pro)
**When** my quota reset date arrives
**Then** the system automatically:
- Resets blogsUsed to 0
- Sets new quotaResetDate to 30 days from now
- Sends email: "Your blogo quota has reset. You have 50 blogs available this month." (Pro) or "3 blogs" (Free)

**And** quota reset is triggered by:
- Convex scheduled function runs daily at midnight UTC
- Queries users with quotaResetDate <= current date
- Updates each user's blogsUsed and quotaResetDate
- Logs reset to analytics

**And** quota reset is timezone-agnostic:
- Stored in UTC
- Displayed in user's local timezone
- Resets at midnight UTC regardless of user location

**And** edge cases handled:
- User upgrades mid-cycle: Reset immediately + extend reset date
- User downgrades mid-cycle: Keep quota until reset, then apply new limit
- User cancels: Continue Pro quota until reset, then revert to Free

**And** quota reset is instant:
- Dashboard updates immediately (Convex subscription)
- Generate button re-enabled if was quota-limited
- Usage widget shows: "0/50 blogs"

**Prerequisites:** Story 2.6 (usage tracking), Story 9.1-9.3 (tiers)

**Technical Notes:**
- Convex scheduled function: `cron("0 0 * * *", resetQuotas)` (runs daily at midnight UTC)
- Reset logic: Query all users, filter by quotaResetDate <= now, batch update
- Batch operations: Use Convex's `db.patch()` for efficient updates
- Email notifications: Use Resend to send quota reset emails
- Analytics: Track quota resets for usage patterns

---

### Story 9.7: Subscription Status Indicator in Navigation (FR-006, FR-053)

**As a** user,
**I want** my subscription status visible in navigation,
**So that** I always know my plan and usage.

**Acceptance Criteria:**

**Given** I am logged in
**When** I view the navigation header
**Then** I see subscription indicator:

**Free tier:**
- Badge: "Free" (gray background)
- Usage: "2/3 blogs"
- Hover tooltip: "Upgrade to Pro for 50 blogs/month"
- Clickable → opens upgrade modal

**Pro tier:**
- Badge: "Pro" (gradient background, premium look)
- Usage: "15/50 blogs"
- Hover tooltip: "Resets Dec 18, 2025 | Manage subscription"
- Clickable → opens /billing page

**Quota warnings:**
- Free at 100%: Red badge "Free - Quota Reached"
- Pro at 90%: Yellow badge "Pro - 45/50 blogs"
- Pro at 100%: Red badge "Pro - Quota Reached"

**And** indicator updates in real-time:
- After blog generation, usage increments immediately
- After upgrade, badge changes from "Free" to "Pro"
- After quota reset, usage resets to "0/X"

**And** mobile view:
- Condense to icon + number: "🔓 2/3" (Free) or "⭐ 15/50" (Pro)
- Full details in profile dropdown

**Prerequisites:** Story 1.8 (navigation), Story 2.6 (usage tracking), Story 9.1-9.3 (tiers)

**Technical Notes:**
- Component: `<SubscriptionBadge />` in navigation header
- Convex query: useQuery(api.users.getSubscriptionStatus)
- Real-time: Convex subscription updates badge reactively
- Styling: Color-coded based on tier and usage percentage
- Click handler: Opens upgrade modal or billing page based on tier

---

### Story 9.8: Quota Exceeded Handling Across All Features (FR-058)

**As a** system,
**I want** to enforce quota limits consistently,
**So that** users can't bypass restrictions.

**Acceptance Criteria:**

**Given** a user has exceeded their quota
**When** they attempt to generate blogs
**Then** quota is enforced at multiple levels:

**1. Frontend prevention:**
- Generate button disabled (grayed out, cursor not-allowed)
- Tooltip: "Quota exceeded. Upgrade to continue."
- Batch generate disabled
- Single generate disabled

**2. Backend validation:**
- Convex mutation: `generateBlog()` checks quota before proceeding
- If blogsUsed >= quota: Throw error "Quota exceeded"
- Frontend catches error, shows upgrade modal
- No blog generated, no API calls wasted

**3. Scheduled generation prevention:**
- If user downgrades and has scheduled blogs beyond new quota:
  - Show warning: "You have 10 blogs scheduled but Free tier only allows 3/month"
  - Options: "Cancel extra schedules" or "Upgrade to keep schedules"
- Convex scheduled function checks quota before publishing
- If quota exceeded at publish time: Mark as "failed" with reason "Quota exceeded"

**4. Consistent messaging:**
- All quota errors show same message: "You've reached your {tier} tier limit of {limit} blogs per month. Upgrade to Pro for 50 blogs/month."
- "Upgrade Now" button always present in error states

**5. Grace periods (optional for MVP):**
- Allow 1 blog over quota (buffer for race conditions)
- Soft limit: Warning at 100%, hard limit at 101%

**And** quota is checked before:
- Single blog generation (Story 4.1)
- Batch blog generation (Story 4.2)
- Scheduled blog publish (Story 6.7)

**And** quota bypass attempts are logged:
- Log to Sentry if backend receives generation request with exceeded quota
- Analytics: Track quota exceeded events for business insights

**Prerequisites:** Story 2.6 (usage tracking), Story 9.1 (Free tier enforcement)

**Technical Notes:**
- Quota check function: `checkQuota(userId)` returns { canGenerate: boolean, remaining: number }
- Frontend: Call before showing generate UI
- Backend: Call in Convex mutation before expensive operations
- Error handling: Use custom error class `QuotaExceededError`
- Rate limiting: Prevent rapid retry attempts if quota exceeded

---

## FR Coverage Matrix (Validation)

| FR | Epic | Story | Covered |
|---|---|---|---|
| FR-001 | Epic 2 | Story 2.1 | ✅ |
| FR-002 | Epic 2 | Story 2.2 | ✅ |
| FR-003 | Epic 2 | Story 2.3 | ✅ |
| FR-004 | Epic 2 | Story 2.4 | ✅ |
| FR-005 | Epic 2 | Story 2.5 | ✅ |
| FR-006 | Epic 2 | Story 2.6, Epic 9 | Story 9.7 | ✅ |
| FR-007 | Epic 3 | Story 3.1 | ✅ |
| FR-008 | Epic 3 | Story 3.2 | ✅ |
| FR-009 | Epic 3 | Story 3.1 | ✅ |
| FR-010 | Epic 3 | Story 3.3 | ✅ |
| FR-011 | Epic 3 | Story 3.4 | ✅ |
| FR-012 | Epic 3 | Story 3.6 | ✅ |
| FR-013 | Epic 3 | Story 3.5 | ✅ |
| FR-014 | Epic 4 | Story 4.1 | ✅ |
| FR-015 | Epic 4 | Story 4.2 | ✅ |
| FR-016 | Epic 4 | Story 4.7 | ✅ |
| FR-017 | Epic 4 | Story 4.1 | ✅ |
| FR-018 | Epic 4 | Story 4.3 | ✅ |
| FR-019 | Epic 4 | Story 4.4 | ✅ |
| FR-020 | Epic 4 | Story 4.5 | ✅ |
| FR-021 | Epic 4 | Story 4.1 | ✅ |
| FR-022 | Epic 4 | Story 4.6 | ✅ |
| FR-023 | Epic 4 | Story 4.6 | ✅ |
| FR-024 | Epic 4 | Story 4.8 | ✅ |
| FR-025 | Epic 5 | Story 5.1 | ✅ |
| FR-026 | Epic 5 | Story 5.2 | ✅ |
| FR-027 | Epic 5 | Story 5.2 | ✅ |
| FR-028 | Epic 5 | Story 5.3 | ✅ |
| FR-029 | Epic 5 | Story 5.4 | ✅ |
| FR-030 | Epic 5 | Story 5.5 | ✅ |
| FR-031 | Epic 5 | Story 5.4 | ✅ |
| FR-032 | Epic 5 | Story 5.6 | ✅ |
| FR-033 | Epic 5 | Story 5.7 | ✅ |
| FR-034 | Epic 6 | Story 6.1 | ✅ |
| FR-035 | Epic 6 | Story 6.3 | ✅ |
| FR-036 | Epic 6 | Story 6.2 | ✅ |
| FR-037 | Epic 6 | Story 6.4 | ✅ |
| FR-038 | Epic 6 | Story 6.5 | ✅ |
| FR-039 | Epic 6 | Story 6.6 | ✅ |
| FR-040 | Epic 6 | Story 6.5 | ✅ |
| FR-041 | Epic 6 | Story 6.7 | ✅ |
| FR-042 | Epic 7 | Story 7.1 | ✅ |
| FR-043 | Epic 7 | Story 7.1 | ✅ |
| FR-044 | Epic 7 | Story 7.1 | ✅ |
| FR-045 | Epic 7 | Story 7.1 | ✅ |
| FR-046 | Epic 7 | Story 7.2 | ✅ |
| FR-047 | Epic 7 | Story 7.2 | ✅ |
| FR-048 | Epic 7 | Story 7.3 | ✅ |
| FR-049 | Epic 7 | Story 7.4 | ✅ |
| FR-050 | Epic 7 | Story 7.5 | ✅ |
| FR-051 | Epic 8 | Story 8.1 | ✅ |
| FR-052 | Epic 8 | Story 8.1 | ✅ |
| FR-053 | Epic 8 | Story 8.2, Epic 9 | Story 9.7 | ✅ |
| FR-054 | Epic 8 | Story 8.3 | ✅ |
| FR-055 | Epic 8 | Story 8.4 | ✅ |
| FR-056 | Epic 8 | Story 8.5 | ✅ |
| FR-057 | Epic 9 | Story 9.1 | ✅ |
| FR-058 | Epic 9 | Story 9.1, Story 9.8 | ✅ |
| FR-059 | Epic 9 | Story 9.3 | ✅ |
| FR-060 | Epic 9 | Story 9.2 | ✅ |
| FR-061 | Epic 9 | Story 9.5 | ✅ |
| FR-062 | Epic 9 | Story 9.6 | ✅ |
| FR-063 | Epic 9 | Story 9.4 | ✅ |
| FR-064 | Epic 9 | Story 9.4 | ✅ |
| FR-065 | Epic 4 | Story 4.5 | ✅ |
| FR-066 | Epic 4 | Story 4.5 | ✅ |
| FR-067 | Epic 4 | Story 4.5 | ✅ |
| FR-068 | Epic 4 | Story 4.5 | ✅ |
| FR-069 | Epic 4 | Story 4.3, Story 4.5 | ✅ |
| FR-070 | Epic 4 | Story 4.3, Story 4.5 | ✅ |
| FR-071 | Epic 4 | Story 4.5 | ✅ |
| FR-072 | Epic 3 | Story 3.7 | ✅ |
| FR-073 | Epic 4 | Story 4.8 | ✅ |
| FR-074 | Epic 4 | Story 4.8 | ✅ |
| FR-075 | Epic 4 | Story 4.8 | ✅ |
| FR-076 | Epic 3 | Story 3.8 | ✅ |
| FR-077 | Epic 6 | Story 6.8, Epic 7 | Story 7.4 | ✅ |

**TOTAL: 77/77 FRs Covered (100%)** ✅

---

## Summary

**Epic Breakdown Complete:**

- **Epic 1 (Foundation):** 8 stories - Project setup, Convex, Better Auth, database, deployment, Sentry, CodeRabbit, navigation
- **Epic 2 (Auth & User Management):** 6 stories - Registration, login, password reset, profile, account deletion, usage tracking
- **Epic 3 (GitHub Integration):** 8 stories - OAuth, repo selection, framework detection, content-collections validation, status display, reconnection, error handling, pre-publish validation
- **Epic 4 (AI Generation):** 8 stories - Single generation, batch generation, Firecrawl sources, Gemini images, SEO scoring, real-time progress, trending topics, error handling
- **Epic 5 (Content Management):** 7 stories - Blog list, TipTap editor, image upload/regeneration, live preview, auto-save, deletion, duplication
- **Epic 6 (Calendar Scheduling):** 8 stories - Calendar UI, drag-and-drop, date/time picker, timezone handling, status indicators, rescheduling, automated publishing, failure notifications
- **Epic 7 (Publishing & Deployment):** 5 stories - Publish now, real-time status UI, live URL, failure tracking, manual retry
- **Epic 8 (Dashboard & Monitoring):** 5 stories - Dashboard overview, usage stats, GitHub status widget, quick actions, search/filtering
- **Epic 9 (Subscription & Billing):** 8 stories - Free tier, upgrade prompts, Pro upgrade, billing history, private repo access, quota reset, subscription indicator, quota enforcement

**Total: 63 comprehensive stories covering all 77 functional requirements**

**Next Steps:**
1. UX Design workflow will add interaction details to these stories
2. Architecture workflow will add technical implementation details
3. Phase 4 Implementation will pull context from: PRD + epics.md + UX + Architecture

_This living document evolves through the BMAD Method workflow chain._

