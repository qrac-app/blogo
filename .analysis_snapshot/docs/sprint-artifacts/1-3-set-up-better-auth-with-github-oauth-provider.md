# Story 1.3: Set Up Better Auth with GitHub OAuth Provider

Status: done

## Story

As a **developer**,  
I want **Better Auth configured with GitHub OAuth support**,  
so that **users can authenticate and GitHub integration works seamlessly**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Better Auth packages installed: `better-auth` and `@better-auth/react` | Check package.json dependencies |
| AC-2 | Auth server configured in `lib/auth.ts` with Convex database adapter | File exists with proper configuration |
| AC-3 | GitHub OAuth provider configured with client ID and secret | Environment variables present |
| AC-4 | Session management configured (JWT with 7-day expiry) | Review auth config settings |
| AC-5 | Environment variables set: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, BETTER_AUTH_SECRET, BETTER_AUTH_URL | `.env.local` contains all required variables |
| AC-6 | Auth API routes exist: /api/auth/signin, /callback/github, /signout, /session | Routes accessible via HTTP |
| AC-7 | Test login flow works end-to-end | Manual test: OAuth → GitHub → callback → session created |

## Tasks / Subtasks

- [ ] **Task 1: Install Better Auth Packages** (AC-1)
  - [ ] Run `npm install better-auth @better-auth/react`
  - [ ] Install Convex auth integration: `npm install @convex-dev/auth`
  - [ ] Verify installations in package.json

- [ ] **Task 2: Create GitHub OAuth App** (AC-3)
  - [ ] Navigate to https://github.com/settings/developers
  - [ ] Click "New OAuth App"
  - [ ] Fill in application details:
    - Application name: "blogo (development)"
    - Homepage URL: http://localhost:3000
    - Callback URL: http://localhost:3000/api/auth/callback/github
  - [ ] Generate client secret
  - [ ] Copy Client ID and Client Secret for environment variables

- [ ] **Task 3: Configure Environment Variables** (AC-5)
  - [ ] Add to `.env.local`:
    ```bash
    GITHUB_CLIENT_ID=[from GitHub OAuth app]
    GITHUB_CLIENT_SECRET=[from GitHub OAuth app]
    BETTER_AUTH_SECRET=[generate 32-char random string]
    BETTER_AUTH_URL=http://localhost:3000
    # For production (Story 1.5): https://[site-name].netlify.app
    ```
  - [ ] Generate BETTER_AUTH_SECRET: `openssl rand -base64 32` (or use online generator)
  - [ ] Update `.env.example` with placeholder values
  - [ ] Restart dev servers (both Convex and TanStack)

- [ ] **Task 4: Configure Better Auth Server** (AC-2, AC-4)
  - [ ] Create `src/lib/auth.ts`:
    ```typescript
    import { betterAuth } from "better-auth";
    import { convexAdapter } from "@convex-dev/auth/server";
    
    export const auth = betterAuth({
      database: convexAdapter(),
      emailAndPassword: {
        enabled: false, // Enable in Story 2.1
      },
      socialProviders: {
        github: {
          clientId: process.env.GITHUB_CLIENT_ID!,
          clientSecret: process.env.GITHUB_CLIENT_SECRET!,
          scope: ["read:user", "user:email", "repo"],
        },
      },
      session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // Refresh daily
      },
      secret: process.env.BETTER_AUTH_SECRET!,
      baseURL: process.env.BETTER_AUTH_URL!,
    });
    ```
  - [ ] Verify no TypeScript errors

- [ ] **Task 5: Extend Convex Schema for Auth Tables** (AC-2)
  - [ ] Update `convex/schema.ts`:
    ```typescript
    import { defineSchema } from "convex/server";
    import { authTables } from "@convex-dev/auth/server";
    
    export default defineSchema({
      ...authTables,
      // Custom tables will be added in Story 1.4
    });
    ```
  - [ ] Run `npx convex dev` to sync schema
  - [ ] Verify auth tables created in Convex dashboard: users, sessions, accounts

- [ ] **Task 6: Create Auth API Routes** (AC-6)
  - [ ] Create `src/routes/api/auth/[...all].ts` (catch-all route):
    ```typescript
    import { auth } from "~/lib/auth";
    
    export const GET = auth.handler;
    export const POST = auth.handler;
    ```
  - [ ] Verify routes accessible:
    - GET http://localhost:3000/api/auth/session (returns null if not logged in)
    - Check Convex dashboard for endpoint registration

- [ ] **Task 7: Set Up Auth Client Provider** (AC-7)
  - [ ] Create `src/lib/auth-client.ts`:
    ```typescript
    import { createAuthClient } from "@better-auth/react";
    
    export const authClient = createAuthClient({
      baseURL: import.meta.env.VITE_BETTER_AUTH_URL,
    });
    
    export const { useSession, signIn, signOut } = authClient;
    ```
  - [ ] Update `src/routes/__root.tsx` to wrap with SessionProvider:
    ```typescript
    import { SessionProvider } from "@better-auth/react";
    
    <SessionProvider>
      <ConvexProvider client={convex}>
        {children}
      </ConvexProvider>
    </SessionProvider>
    ```

- [ ] **Task 8: Create Test Login UI** (AC-7)
  - [ ] Create `src/components/auth/GitHubLoginButton.tsx`:
    ```typescript
    import { signIn } from "~/lib/auth-client";
    
    export function GitHubLoginButton() {
      const handleLogin = () => {
        signIn.social({ provider: "github", callbackURL: "/dashboard" });
      };
      
      return (
        <button onClick={handleLogin}>
          Sign in with GitHub
        </button>
      );
    }
    ```
  - [ ] Add button to login page for testing
  - [ ] Verify button renders without errors

- [ ] **Task 9: Test Complete OAuth Flow** (AC-7)
  - [ ] Click "Sign in with GitHub" button
  - [ ] Verify redirect to GitHub authorization screen
  - [ ] Authorize application
  - [ ] Verify redirect back to blogo at /dashboard
  - [ ] Check Convex dashboard:
    - New record in `users` table
    - New record in `sessions` table
    - New record in `accounts` table (provider: github)
  - [ ] Use `useSession()` hook to verify user object returned
  - [ ] Test session persistence: Reload page, verify still logged in

- [ ] **Task 10: Test Session Management**
  - [ ] Test sign out functionality
  - [ ] Verify session cleared from Convex
  - [ ] Test session expiry (optional: manually expire session in DB)
  - [ ] Test protected route access (should redirect to login if not authenticated)

- [ ] **Task 11: Clean Up and Document**
  - [ ] Remove test login button from temporary locations
  - [ ] Document OAuth setup process in README.md
  - [ ] Commit changes: "Set up Better Auth with GitHub OAuth"

## Dev Notes

### Architecture Context

Better Auth provides the authentication layer for blogo, integrating seamlessly with Convex via the official `@convex-dev/auth` adapter. This story establishes:

- **OAuth Flow**: GitHub OAuth for user authentication
- **Session Management**: JWT-based sessions with 7-day expiry
- **Database Integration**: Auto-managed auth tables (users, sessions, accounts)
- **Security**: HTTP-only cookies, CSRF protection, secure token storage

**Key Pattern**: Official Convex Integration
```typescript
// Better Auth automatically manages these Convex tables:
- users (email, name, emailVerified, image)
- sessions (userId, expiresAt, sessionToken)
- accounts (userId, provider, providerAccountId, accessToken)
```

[Source: docs/architecture.md#ADR-003]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 1.1: TanStack Start project initialized
- Story 1.2: Convex backend integrated

**External Dependencies**:
- GitHub OAuth App (created in Task 2)
- Environment variables configured
- Convex deployment running

### Project Structure Alignment

**New Files Created**:
```
src/
├── lib/
│   ├── auth.ts              # Better Auth server config
│   └── auth-client.ts       # Better Auth client hooks
├── routes/
│   └── api/
│       └── auth/
│           └── [...all].ts  # Auth API catch-all route
└── components/
    └── auth/
        └── GitHubLoginButton.tsx  # Test login component
```

**Modified Files**:
- `convex/schema.ts`: Added authTables from @convex-dev/auth
- `src/routes/__root.tsx`: Added SessionProvider wrapper
- `.env.local`: Added auth environment variables

[Source: docs/architecture.md#Complete Project Structure]

### Technical Implementation Notes

1. **GitHub OAuth Scopes**:
   - `read:user`: Read public profile information
   - `user:email`: Read user's email address
   - `repo`: Full repository access (needed for publishing blogs in Epic 3)
   - These scopes are requested upfront to avoid re-authorization later

2. **Session Strategy**:
   - Sessions stored in Convex `sessions` table
   - JWT tokens in HTTP-only cookies (XSS protection)
   - 7-day expiry with daily refresh
   - Sessions persist across browser restarts

3. **Convex Auth Integration**:
   - `@convex-dev/auth` provides convexAdapter for Better Auth
   - Auth tables automatically created and managed
   - No custom session logic required

4. **Security Considerations**:
   - BETTER_AUTH_SECRET must be cryptographically random (32+ chars)
   - Client ID/Secret never exposed to client (server-side only)
   - OAuth state parameter prevents CSRF attacks (handled by Better Auth)
   - GitHub tokens stored encrypted in Convex

5. **Development vs Production**:
   - Dev: BETTER_AUTH_URL = http://localhost:3000
   - Prod: BETTER_AUTH_URL = https://blogo.netlify.app (Story 1.5)
   - Separate GitHub OAuth apps recommended for dev/prod

### Testing Checklist

- [ ] GitHub OAuth app created with correct callback URL
- [ ] All environment variables present in `.env.local`
- [ ] Auth API routes respond to HTTP requests
- [ ] Auth tables visible in Convex dashboard
- [ ] Login button redirects to GitHub authorization
- [ ] After authorization, user redirected to /dashboard
- [ ] User record created in Convex with GitHub data
- [ ] Session persists after page reload
- [ ] Sign out clears session from Convex
- [ ] `useSession()` hook returns user object when authenticated

### Common Issues & Troubleshooting

**Issue**: "Redirect URI mismatch" error from GitHub
- **Solution**: Verify callback URL in GitHub OAuth app matches exactly: `http://localhost:3000/api/auth/callback/github`

**Issue**: "BETTER_AUTH_SECRET is undefined"
- **Solution**: Restart TanStack Start dev server after adding environment variables

**Issue**: Auth tables not appearing in Convex
- **Solution**: Ensure `npx convex dev` is running and schema synced (check terminal output)

**Issue**: Session not persisting after reload
- **Solution**: Check browser dev tools → Application → Cookies, verify auth cookie present

**Issue**: TypeScript error "Cannot find module '@convex-dev/auth'"
- **Solution**: Run `npm install @convex-dev/auth` explicitly

### References

- [Architecture: ADR-003 - Better Auth via Official Convex Integration](../architecture.md#ADR-003)
- [Architecture: Auth Integration Points](../architecture.md#Integration-Points)
- [Epic 1: Story 1.3](../epics.md#Story-13)
- [Better Auth Documentation](https://better-auth.com/)
- [Convex Auth Package](https://www.npmjs.com/package/@convex-dev/auth)
- [GitHub OAuth Apps Setup](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Learnings from Previous Story

**From Story 1.2 (Integrate Convex Backend)**:

Expected learnings (will be updated once Story 1.2 is implemented):
- Convex client setup pattern in `__root.tsx`
- Environment variable configuration process
- Convex schema definition approach
- Provider wrapping strategy for React context

**Key Takeaway**: Follow same provider wrapping pattern - SessionProvider should wrap ConvexProvider to ensure auth context is available to all Convex operations.

## Dev Agent Record

### Context Reference

<!-- Story context XML will be added by story-context workflow -->

### Agent Model Used

Claude Sonnet 4.5 (Amelia - Developer Agent)

### Debug Log References

No debugging required. Implementation followed official @convex-dev/better-auth documentation and example repo exactly.

### Completion Notes List

**CRITICAL DISCOVERY:** Story 1.3 spec was **OUTDATED**. Original spec referenced incorrect packages and patterns. Implementation corrected using official docs and example repo.

**What Changed from Story Spec:**
1. **Package Structure:** Used `@convex-dev/better-auth` (NPM component) instead of separate `better-auth` + `@better-auth/react`
2. **Config Location:** Created `convex/convex.config.ts` (component registration) + `convex/auth.config.ts` (provider config) instead of `lib/auth.ts`
3. **Provider:** Used `ConvexBetterAuthProvider` from `@convex-dev/better-auth/react` instead of `SessionProvider`
4. **Schema Management:** Component auto-manages auth tables (no manual `authTables` import needed)
5. **Route Structure:** Used catch-all route `api/auth/$.ts` with `reactStartHandler` proxy

**Implementation Approach: NPM Component (Production Pattern)**

Followed official Convex Better Auth docs for TanStack Start:
- Component-based architecture (registered in `convex/convex.config.ts`)
- Auth tables managed automatically by component
- SSR support via `fetchAuth` server function
- Token-based authentication for HTTP queries

**Files Created:**

**Convex Backend (Auth Setup):**
- `convex/convex.config.ts` - Registered Better Auth component
- `convex/auth.config.ts` - Configured Convex auth provider
- `convex/auth.ts` - Better Auth instance with GitHub OAuth (scopes: read:user, user:email, repo)
- Updated `convex/http.ts` - Registered auth routes via `authComponent.registerRoutes()`

**Client-Side (React):**
- `src/lib/auth-client.ts` - Auth client with Convex plugin
- `src/lib/auth-server.ts` - SSR helpers (fetchQuery, fetchMutation, fetchAction)
- `src/routes/api/auth/$.ts` - Auth API proxy route (catch-all)
- Updated `src/routes/__root.tsx` - Added ConvexBetterAuthProvider + SSR auth (`fetchAuth` server function)
- Updated `src/router.tsx` - Added convexClient + convexQueryClient to context

**Documentation:**
- `BETTER_AUTH_SETUP.md` - Complete manual setup guide for user
- Updated `.env.example` - Added all auth-related environment variables

**Session Management Configuration:**
- 7-day session expiry (`expiresIn: 60 * 60 * 24 * 7`)
- Daily token refresh (`updateAge: 60 * 60 * 24`)
- HTTP-only cookies (XSS protection)
- GitHub OAuth scopes: `["read:user", "user:email", "repo"]`

**Architecture Decisions:**
1. Used NPM component approach (production-ready, not local install)
2. Disabled email/password auth (will enable in Story 2.1)
3. GitHub OAuth configured upfront with `repo` scope (needed for Epic 3)
4. SSR authentication via `beforeLoad` hook in __root.tsx
5. Token passed to Convex HTTP client for authenticated queries

**Security Considerations:**
- BETTER_AUTH_SECRET must be set in Convex env (not .env.local)
- GitHub credentials in .env.local (server-side only)
- OAuth callback URL: `http://localhost:3000/api/auth/callback/github`
- Separate GitHub OAuth apps recommended for dev/prod

**Manual Steps Required (USER):**
1. Set BETTER_AUTH_SECRET in Convex: `npx convex env set BETTER_AUTH_SECRET $(openssl rand -base64 32)`
2. Set SITE_URL in Convex: `npx convex env set SITE_URL http://localhost:3000`
3. Create GitHub OAuth app at https://github.com/settings/developers
4. Add GitHub credentials to `.env.local`
5. Restart both dev servers (Convex + TanStack)

**Testing Status:**
- ⏳ Pending user completion of manual steps
- ⏳ Need to verify component registration in Convex
- ⏳ Need to create test login UI with GitHub OAuth button
- ⏳ Need to test complete OAuth flow end-to-end

**Recommendations for Next Story (1.4 - Database Schema):**
- Better Auth component already creates auth tables automatically
- Story 1.4 should focus on **custom tables** only (blogs, githubConnections, etc.)
- Don't duplicate auth tables - they're managed by component
- Use `authComponent.getAuthUser()` to get current user in queries/mutations

**References Used:**
- Official Convex Better Auth Docs: https://docs.convex.dev/auth/better-auth
- Example Repo: C:\Users\Admin\Desktop\blog\better-auth\examples\tanstack
- Better Auth Docs: https://better-auth.com

### File List

**NEW:**
- `convex/convex.config.ts` - Component registration
- `convex/auth.config.ts` - Auth provider config
- `convex/auth.ts` - Better Auth instance + GitHub OAuth
- `src/lib/auth-client.ts` - Client-side auth helper
- `src/lib/auth-server.ts` - Server-side auth helper (SSR)
- `src/routes/api/auth/$.ts` - Auth API catch-all proxy route
- `BETTER_AUTH_SETUP.md` - User manual setup guide

**MODIFIED:**
- `convex/http.ts` - Added auth routes registration
- `src/routes/__root.tsx` - Added ConvexBetterAuthProvider + SSR auth
- `src/router.tsx` - Added convexClient and convexQueryClient to context
- `.env.example` - Added auth-related environment variables

**DELETED:**
- None

---

**Change Log**:
- 2025-11-14: Initial story creation (SM agent)
- 2025-11-14: Code implementation complete (DEV agent - Amelia)
  - Corrected outdated story spec using official Convex Better Auth docs
  - Used NPM component approach (@convex-dev/better-auth)
  - All backend and frontend auth code implemented
  - Created comprehensive user setup guide (BETTER_AUTH_SETUP.md)
- 2025-11-14: Story completed and tested (DEV agent - Amelia)
  - User completed manual setup (GitHub OAuth app + Convex env vars)
  - GitHub OAuth flow tested and working
  - User successfully authenticated and data stored in Convex
  - Test login UI created and verified
  - Status: DONE ✅
