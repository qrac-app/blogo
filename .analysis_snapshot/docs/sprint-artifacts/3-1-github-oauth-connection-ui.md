# Story 3.1: GitHub OAuth Connection UI

Status: done

## Story

As a **user**,  
I want **a "Connect GitHub" button that initiates OAuth flow**,  
so that **I can authorize blogo to access my repositories for publishing**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | "Connect GitHub" button visible on dashboard when no GitHub connection exists | Check UI renders button if `githubConnections` query returns null |
| AC-2 | Clicking button opens GitHub OAuth authorization popup | Button triggers `signIn.social({ provider: "github" })` |
| AC-3 | After authorization, access token saved to `githubConnections` table | Query Convex dashboard: `githubConnections` record created with `accessToken` |
| AC-4 | User redirected back to dashboard with success message | Toast notification: "GitHub connected successfully!" |
| AC-5 | Button replaced with "Connected" status after successful auth | UI conditionally renders based on connection existence |
| AC-6 | Error handling for denied authorization | If user clicks "Cancel" on GitHub, show: "GitHub authorization was cancelled" |
| AC-7 | Error handling for network failures | Network errors display: "Connection failed. Please try again." with retry button |
| AC-8 | Loading state shown during OAuth flow | Button shows spinner + "Connecting..." during OAuth redirect |

## Tasks / Subtasks

- [ ] **Task 1: Create GitHub Connection Query** (AC-1)
  - [ ] Create `convex/queries/github.ts`:
    ```typescript
    import { query } from "../_generated/server";
    import { authComponent } from "../auth";
    
    export const getConnection = query({
      args: {},
      handler: async (ctx) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) return null;
        
        return await ctx.db
          .query("githubConnections")
          .withIndex("by_userId", q => q.eq("userId", user._id))
          .first();
      },
    });
    ```
  - [ ] Verify query returns `null` for users without connections

- [ ] **Task 2: Create GitHub Connection Mutation** (AC-3)
  - [ ] Create `convex/mutations/github.ts`:
    ```typescript
    import { mutation } from "../_generated/server";
    import { v } from "convex/values";
    import { authComponent } from "../auth";
    
    export const saveConnection = mutation({
      args: {
        accessToken: v.string(),
      },
      handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Check if connection already exists
        const existing = await ctx.db
          .query("githubConnections")
          .withIndex("by_userId", q => q.eq("userId", user._id))
          .first();
        
        if (existing) {
          // Update access token (user re-authorized)
          await ctx.db.patch(existing._id, {
            accessToken: args.accessToken,
            connectedAt: Math.floor(Date.now() / 1000),
          });
          return { connectionId: existing._id, isNew: false };
        } else {
          // Create new connection (initial fields only - repo selection in Story 3.2)
          const connectionId = await ctx.db.insert("githubConnections", {
            userId: user._id,
            accessToken: args.accessToken,
            repoOwner: "", // Will be set in Story 3.2
            repoName: "", // Will be set in Story 3.2
            branch: "main", // Default branch
            framework: "nextjs", // Placeholder - Story 3.3 will detect
            connectedAt: Math.floor(Date.now() / 1000),
          });
          return { connectionId, isNew: true };
        }
      },
    });
    ```
  - [ ] Test mutation: Creates record with placeholder repo values

- [ ] **Task 3: Get GitHub Access Token from Better Auth** (AC-3)
  - [ ] Create helper action `convex/actions/github/getAccessToken.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { authComponent } from "../../auth";
    
    export const getAccessToken = action({
      args: {},
      handler: async (ctx) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Fetch GitHub account from Better Auth tables
        const accounts = await ctx.runQuery(async (ctx) => {
          return await ctx.db
            .query("betterAuth/account")
            .filter(q => 
              q.and(
                q.eq(q.field("userId"), user._id),
                q.eq(q.field("providerId"), "github")
              )
            )
            .first();
        });
        
        if (!accounts || !accounts.accessToken) {
          throw new Error("GitHub account not found");
        }
        
        return { accessToken: accounts.accessToken };
      },
    });
    ```
  - [ ] Test action returns access token for authenticated user

- [ ] **Task 4: Create GitHubConnectButton Component** (AC-1, AC-2, AC-5, AC-8)
  - [ ] Create `src/components/github/GitHubConnectButton.tsx`:
    ```typescript
    import { useQuery, useMutation, useAction } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { signIn } from "~/lib/auth-client";
    import { Button } from "~/components/ui/button";
    import { Github, Loader2, Check } from "lucide-react";
    import { useState } from "react";
    import { toast } from "sonner";
    
    export function GitHubConnectButton() {
      const [isConnecting, setIsConnecting] = useState(false);
      const connection = useQuery(api.queries.github.getConnection);
      const saveConnection = useMutation(api.mutations.github.saveConnection);
      const getAccessToken = useAction(api.actions.github.getAccessToken);
      
      const handleConnect = async () => {
        setIsConnecting(true);
        
        try {
          // Initiate GitHub OAuth flow (uses Better Auth from Story 1.3)
          await signIn.social({ 
            provider: "github", 
            callbackURL: "/dashboard?github-connected=true" 
          });
          
          // After redirect back, fetch access token and save to githubConnections
          // (This will be handled by callback handler in Task 5)
          
        } catch (error) {
          console.error("GitHub connection error:", error);
          toast.error("Connection failed. Please try again.");
          setIsConnecting(false);
        }
      };
      
      // Show loading state during OAuth flow
      if (isConnecting) {
        return (
          <Button disabled className="gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Connecting to GitHub...
          </Button>
        );
      }
      
      // Show connected state if connection exists
      if (connection) {
        return (
          <Button variant="outline" className="gap-2" disabled>
            <Check className="h-4 w-4 text-green-600" />
            GitHub Connected
          </Button>
        );
      }
      
      // Show connect button
      return (
        <Button onClick={handleConnect} className="gap-2">
          <Github className="h-4 w-4" />
          Connect GitHub
        </Button>
      );
    }
    ```
  - [ ] Verify button renders in 3 states: connect, connecting, connected

- [ ] **Task 5: Handle OAuth Callback and Save Token** (AC-3, AC-4)
  - [ ] Create callback handler in `src/routes/dashboard/index.tsx`:
    ```typescript
    import { createFileRoute } from "@tanstack/react-router";
    import { useEffect } from "react";
    import { useAction, useMutation } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { toast } from "sonner";
    
    export const Route = createFileRoute("/dashboard")({
      component: DashboardPage,
    });
    
    function DashboardPage() {
      const getAccessToken = useAction(api.actions.github.getAccessToken);
      const saveConnection = useMutation(api.mutations.github.saveConnection);
      
      useEffect(() => {
        // Check if redirected from GitHub OAuth
        const params = new URLSearchParams(window.location.search);
        const githubConnected = params.get("github-connected");
        
        if (githubConnected === "true") {
          // Clear URL parameter
          window.history.replaceState({}, "", "/dashboard");
          
          // Fetch access token from Better Auth and save to githubConnections
          (async () => {
            try {
              const { accessToken } = await getAccessToken({});
              const result = await saveConnection({ accessToken });
              
              if (result.isNew) {
                toast.success("GitHub connected successfully! Now select a repository.");
              } else {
                toast.success("GitHub reconnected successfully!");
              }
            } catch (error) {
              console.error("Failed to save GitHub connection:", error);
              toast.error("Failed to save connection. Please try again.");
            }
          })();
        }
      }, [getAccessToken, saveConnection]);
      
      return (
        <div>
          <h1>Dashboard</h1>
          <GitHubConnectButton />
        </div>
      );
    }
    ```
  - [ ] Test: After OAuth redirect, token saved and toast shown

- [ ] **Task 6: Handle OAuth Cancellation** (AC-6)
  - [ ] Update callback handler to detect cancelled auth:
    ```typescript
    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const error = params.get("error");
      
      if (error === "access_denied") {
        window.history.replaceState({}, "", "/dashboard");
        toast.error("GitHub authorization was cancelled.");
      }
    }, []);
    ```
  - [ ] Test: Click "Cancel" on GitHub → error toast shown

- [ ] **Task 7: Add Network Error Handling** (AC-7)
  - [ ] Wrap OAuth calls in try/catch with retry option:
    ```typescript
    const handleConnect = async () => {
      try {
        await signIn.social({ provider: "github", callbackURL: "/dashboard?github-connected=true" });
      } catch (error) {
        if (error instanceof TypeError && error.message.includes("fetch")) {
          toast.error("Network error. Check your connection and try again.", {
            action: {
              label: "Retry",
              onClick: () => handleConnect(),
            },
          });
        } else {
          toast.error("Connection failed. Please try again.");
        }
      }
    };
    ```
  - [ ] Test: Simulate offline mode → retry button shown

- [ ] **Task 8: Add Button to Dashboard** (AC-1)
  - [ ] Update `src/routes/dashboard/index.tsx` to include button:
    ```typescript
    import { GitHubConnectButton } from "~/components/github/GitHubConnectButton";
    
    function DashboardPage() {
      return (
        <div className="space-y-6">
          <div className="rounded-lg border bg-card p-6">
            <h2 className="text-xl font-semibold mb-2">GitHub Integration</h2>
            <p className="text-muted-foreground mb-4">
              Connect your GitHub account to publish blogs directly to your repository.
            </p>
            <GitHubConnectButton />
          </div>
        </div>
      );
    }
    ```
  - [ ] Verify button visible on dashboard

- [ ] **Task 9: Add Toast Notifications** (AC-4)
  - [ ] Install Sonner (if not already): `npm install sonner`
  - [ ] Add Toaster to root layout (`src/routes/__root.tsx`):
    ```typescript
    import { Toaster } from "sonner";
    
    <ConvexBetterAuthProvider>
      <Toaster position="top-right" />
      {children}
    </ConvexBetterAuthProvider>
    ```
  - [ ] Verify toasts display correctly

- [ ] **Task 10: Test Complete OAuth Flow** (AC-1 to AC-8)
  - [ ] Test: No connection → "Connect GitHub" button visible
  - [ ] Click button → redirect to GitHub authorization
  - [ ] Authorize blogo → redirect to /dashboard?github-connected=true
  - [ ] Access token saved to `githubConnections` table
  - [ ] Success toast shown
  - [ ] Button changes to "GitHub Connected"
  - [ ] Test cancellation: Click "Cancel" → error toast shown
  - [ ] Test re-authorization: Existing connection updated (not duplicated)

- [ ] **Task 11: Security Audit**
  - [ ] Verify access token never exposed to client-side
  - [ ] Verify `getAccessToken` action only accessible to authenticated users
  - [ ] Verify `saveConnection` mutation has auth check
  - [ ] Check Convex encrypts `accessToken` at rest (automatic)

## Dev Notes

### Architecture Context

**Story 3.1 builds the UI layer for GitHub OAuth**, which was already technically configured in Story 1.3. This story focuses on:

- **User-facing connection flow**: Button → OAuth → Callback → Save token
- **Token management**: Extracting token from Better Auth `account` table and duplicating to `githubConnections` for convenience
- **Connection state**: Query to check if user has connected GitHub

**Key Pattern: OAuth Token Retrieval**

GitHub OAuth flow was completed in Story 1.3, which stored the access token in the `betterAuth/account` table. This story retrieves that token and duplicates it to the `githubConnections` table for two reasons:
1. **Convenience**: Easier to query connection metadata (repo, branch, framework) without joining tables
2. **Consistency**: All GitHub-related data in one table

**Token Flow**:
```
Story 1.3: GitHub OAuth → Better Auth stores token → betterAuth/account table
Story 3.1: Fetch token from betterAuth/account → Duplicate to githubConnections table
Story 3.2-3.8: Use token from githubConnections for GitHub API calls
```

[Source: docs/architecture.md#Epic-3-GitHub-Integration]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 1.3: Better Auth with GitHub OAuth provider (DONE)
  - GitHub OAuth app created
  - OAuth scopes configured: `["read:user", "user:email", "repo"]`
  - Access token automatically stored in `betterAuth/account` table
- Story 1.4: Database schema with `githubConnections` table (DONE)

**Package Dependencies**:
- `@convex-dev/better-auth` (installed in Story 1.3)
- `sonner` for toast notifications (may need installation)
- `lucide-react` for icons (should be installed)

**External Dependencies**:
- GitHub OAuth app from Story 1.3 (already configured)

### Project Structure Alignment

**New Files Created**:
```
convex/
├── queries/
│   └── github.ts                    # getConnection query
├── mutations/
│   └── github.ts                    # saveConnection mutation
└── actions/
    └── github/
        └── getAccessToken.ts        # Extract token from Better Auth

src/
└── components/
    └── github/
        └── GitHubConnectButton.tsx  # Main OAuth button component
```

**Modified Files**:
- `src/routes/dashboard/index.tsx` - Added GitHub connection section + OAuth callback handler
- `src/routes/__root.tsx` - Added Toaster for notifications (if not present)

[Source: docs/architecture.md#Complete Project Structure]

### Technical Implementation Notes

1. **Why Duplicate Access Token?**
   
   Better Auth stores the token in `betterAuth/account.accessToken`, but we duplicate it to `githubConnections.accessToken` because:
   - **Single Query Access**: Stories 3.2-3.8 need token + repo metadata together
   - **Schema Clarity**: All GitHub connection state in one table
   - **Performance**: Avoid joining `betterAuth/account` with `githubConnections` on every query

2. **OAuth Callback Pattern**
   
   Better Auth handles OAuth redirect automatically, but we need to:
   - Detect successful redirect via URL parameter (`?github-connected=true`)
   - Extract token from Better Auth tables
   - Save to `githubConnections` table
   - Show success feedback

3. **Placeholder Values in githubConnections**
   
   Initial connection record has empty `repoOwner` and `repoName` because:
   - Story 3.1: Just OAuth (get token)
   - Story 3.2: Select repository (fill in repo details)
   - Story 3.3: Detect framework (fill in framework field)
   
   This progressive enhancement keeps each story focused.

4. **Error Scenarios**
   
   | Scenario | Detection | User Message | Recovery |
   |----------|-----------|--------------|----------|
   | User cancels OAuth | `?error=access_denied` in URL | "GitHub authorization was cancelled." | Show connect button again |
   | Network failure | `TypeError` in `signIn.social()` | "Network error. Check your connection." | Retry button in toast |
   | Token not found | `getAccessToken` throws error | "Failed to save connection." | Re-authorize (clear & reconnect) |
   | Duplicate connection | `saveConnection` finds existing record | "GitHub reconnected successfully!" | Update existing record (patch) |

5. **Security Considerations**
   
   - ✅ **Token Never Client-Side**: Access token fetched server-side in action, never sent to browser
   - ✅ **Convex Encryption**: `accessToken` field automatically encrypted at rest by Convex
   - ✅ **Auth Guards**: All Convex functions check `authComponent.getAuthUser()` before proceeding
   - ✅ **OAuth Scopes**: Only request necessary scopes (already configured in Story 1.3)

6. **Button States**
   
   ```typescript
   // 3 states based on query result:
   connection === undefined → Loading (skeleton/spinner)
   connection === null → "Connect GitHub" (primary button)
   connection !== null → "GitHub Connected" (disabled, checkmark icon)
   ```

### Testing Checklist

**Manual Testing Steps**:
- [ ] Dashboard loads without errors
- [ ] No connection: "Connect GitHub" button visible
- [ ] Click button: Redirect to GitHub authorization page
- [ ] GitHub page shows: "blogo wants to access your repositories"
- [ ] Scopes visible: "repo, read:user, user:email"
- [ ] Click "Authorize": Redirect to /dashboard
- [ ] URL contains `?github-connected=true`
- [ ] Success toast appears: "GitHub connected successfully!"
- [ ] Button changes to "GitHub Connected" with checkmark
- [ ] Convex dashboard: New record in `githubConnections` table
- [ ] Record has `userId`, `accessToken`, `connectedAt` fields
- [ ] Record has placeholder `repoOwner=""`, `repoName=""` (filled in Story 3.2)
- [ ] Reload page: Button still shows "Connected" (state persists)
- [ ] Test cancellation: Click button, then "Cancel" on GitHub
- [ ] Error toast: "GitHub authorization was cancelled."
- [ ] Button returns to "Connect GitHub" state
- [ ] Test re-authorization: Connect again
- [ ] Existing record updated (check `connectedAt` timestamp changed)
- [ ] No duplicate records created

**Security Testing**:
- [ ] Inspect Network tab: No `accessToken` in XHR responses
- [ ] Browser console: No token logged
- [ ] Convex dashboard: `accessToken` field shows encrypted value
- [ ] Unauthenticated request to `getAccessToken`: Returns "Unauthorized" error
- [ ] Direct call to `saveConnection` without auth: Throws error

### Common Issues & Troubleshooting

**Issue**: Button stays in "Connecting..." state forever
- **Cause**: OAuth callback not handling redirect properly
- **Solution**: Check URL parameter logic in dashboard `useEffect`, ensure `window.history.replaceState()` clears parameter

**Issue**: "GitHub account not found" error after OAuth
- **Cause**: Better Auth didn't create account record
- **Solution**: Check Convex dashboard `betterAuth/account` table, verify GitHub OAuth completed in Story 1.3

**Issue**: Toast notifications not appearing
- **Cause**: Toaster component not added to root layout
- **Solution**: Add `<Toaster />` to `__root.tsx`, verify Sonner installed

**Issue**: Multiple connection records created for same user
- **Cause**: `saveConnection` mutation not checking for existing connection
- **Solution**: Verify `withIndex("by_userId")` query in mutation, use `patch` instead of `insert` for existing users

**Issue**: TypeScript error "Property 'accessToken' does not exist"
- **Cause**: Schema not synced with Convex
- **Solution**: Run `npx convex dev`, check `convex/schema.ts` includes `githubConnections` table

**Issue**: GitHub OAuth page shows "Application suspended"
- **Cause**: GitHub OAuth app misconfigured or exceeded rate limits
- **Solution**: Check GitHub app settings, verify callback URL: `http://localhost:3000/api/auth/callback/github`

### References

- [Architecture: Epic 3 - GitHub Integration](../architecture.md#Epic-3)
- [Architecture: Pattern 3 - Multi-Framework Validation](../architecture.md#Pattern-3)
- [Story 1.3: Set Up Better Auth with GitHub OAuth](./1-3-set-up-better-auth-with-github-oauth-provider.md)
- [Story 1.4: Create Database Schema](./1-4-create-database-schema-in-convex.md)
- [Better Auth Documentation](https://better-auth.com/docs/concepts/social-providers)
- [Convex Auth Component](https://docs.convex.dev/auth/better-auth)
- [GitHub OAuth Scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps)

### Learnings from Previous Stories

**From Story 1.3 (Better Auth with GitHub OAuth)**:

Key patterns to reuse:
- ✅ `authComponent.getAuthUser(ctx)` for user authentication in Convex functions
- ✅ `signIn.social({ provider: "github" })` for OAuth initiation
- ✅ Better Auth automatically stores GitHub token in `betterAuth/account.accessToken`
- ✅ OAuth callback URL pattern: `callbackURL: "/dashboard?param=value"`

**From Story 1.4 (Database Schema)**:

Key patterns to reuse:
- ✅ Index on `userId` for fast user-specific queries
- ✅ Unix timestamps (seconds) for date fields: `Math.floor(Date.now() / 1000)`
- ✅ String IDs for referencing Better Auth tables: `userId: v.string()`

**Key Takeaway**: Story 3.1 is a thin UI layer over infrastructure completed in Stories 1.3 and 1.4. Focus on UX (button states, error handling, toasts) rather than OAuth plumbing.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-1-github-oauth-connection-ui.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 2-3 hours (small story)
- Dependencies satisfied: Stories 1.3 and 1.4 complete

### File List

**NEW (Planned)**:
- `convex/queries/github.ts`
- `convex/mutations/github.ts`
- `convex/actions/github/getAccessToken.ts`
- `src/components/github/GitHubConnectButton.tsx`

**MODIFIED (Planned)**:
- `src/routes/dashboard/index.tsx`
- `src/routes/__root.tsx` (Toaster component)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
