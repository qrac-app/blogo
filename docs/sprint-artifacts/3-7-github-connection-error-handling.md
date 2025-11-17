# Story 3.7: GitHub Connection Error Handling

Status: ready-for-dev

## Story

As a **user**,  
I want **clear, actionable error messages when GitHub API calls fail**,  
so that **I understand what went wrong and how to fix it**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Detect expired GitHub token (401 Unauthorized) | GitHub API returns 401 → Show re-auth prompt |
| AC-2 | Detect invalid or revoked token (401/403) | Show: "GitHub connection expired. Please reconnect." |
| AC-3 | Detect rate limit exceeded (403 with rate limit headers) | Show: "Rate limit exceeded. Try again in X minutes." with countdown |
| AC-4 | Detect repository not found (404) | Show: "Repository not found. It may have been deleted or made private." |
| AC-5 | Detect network failures (fetch errors, timeouts) | Show: "Connection failed. Check your internet and try again." with retry button |
| AC-6 | Detect permission errors (403 Forbidden) | Show: "Missing repository permissions. Re-authorize blogo." |
| AC-7 | Auto-clear connection if token permanently invalid | Delete `githubConnections` record, show empty state |
| AC-8 | Retry mechanism for transient errors (network, rate limit) | "Retry" button for recoverable errors |
| AC-9 | Error boundary catches uncaught GitHub API errors | Global error handler prevents app crash |
| AC-10 | Errors logged to Convex for debugging | Console.error with userId, timestamp, error details |
| AC-11 | User-friendly error messages (no technical jargon) | Replace "401" with "Connection expired", etc. |
| AC-12 | Rate limit countdown timer updates in real-time | Shows "Try again in 5:32" and decrements |

## Tasks / Subtasks

- [ ] **Task 1: Create Error Type Mapping** (AC-11)
  - [ ] Create `convex/actions/github/handleGitHubError.ts`:
    ```typescript
    import { ConvexError } from "convex/values";
    
    interface GitHubErrorResponse {
      status: number;
      message: string;
      headers?: Record<string, string>;
    }
    
    interface UserFriendlyError {
      title: string;
      message: string;
      action: "retry" | "reconnect" | "contact-support" | "none";
      recoverable: boolean;
      retryAfter?: number; // seconds
    }
    
    export function handleGitHubError(error: any): UserFriendlyError {
      // Network errors (fetch failures)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        return {
          title: "Connection Failed",
          message: "Check your internet connection and try again.",
          action: "retry",
          recoverable: true,
        };
      }
      
      // GitHub API errors
      const status = error.status;
      const headers = error.response?.headers || {};
      
      switch (status) {
        case 401: // Unauthorized (invalid token)
          return {
            title: "GitHub Connection Expired",
            message: "Your GitHub authorization has expired. Please reconnect your account.",
            action: "reconnect",
            recoverable: true,
          };
        
        case 403: // Forbidden (rate limit or permissions)
          if (headers["x-ratelimit-remaining"] === "0") {
            const resetTime = parseInt(headers["x-ratelimit-reset"] || "0");
            const retryAfter = resetTime - Math.floor(Date.now() / 1000);
            
            return {
              title: "Rate Limit Exceeded",
              message: `You've made too many requests. Try again later.`,
              action: "retry",
              recoverable: true,
              retryAfter: Math.max(retryAfter, 0),
            };
          } else {
            return {
              title: "Permission Denied",
              message: "Missing repository permissions. Re-authorize blogo to grant access.",
              action: "reconnect",
              recoverable: true,
            };
          }
        
        case 404: // Not Found (repo deleted or private)
          return {
            title: "Repository Not Found",
            message: "The repository may have been deleted, renamed, or made private.",
            action: "none",
            recoverable: false,
          };
        
        case 500: // Server Error
        case 502: // Bad Gateway
        case 503: // Service Unavailable
          return {
            title: "GitHub Service Issue",
            message: "GitHub is experiencing issues. Try again in a few minutes.",
            action: "retry",
            recoverable: true,
            retryAfter: 60, // Retry after 1 minute
          };
        
        default:
          return {
            title: "Unexpected Error",
            message: error.message || "Something went wrong with GitHub API.",
            action: "contact-support",
            recoverable: false,
          };
      }
    }
    
    // Convert to Convex error (thrown from actions)
    export function throwUserFriendlyError(error: any): never {
      const friendly = handleGitHubError(error);
      throw new ConvexError({
        title: friendly.title,
        message: friendly.message,
        action: friendly.action,
        recoverable: friendly.recoverable,
        retryAfter: friendly.retryAfter,
      });
    }
    ```
  - [ ] Reuse in all GitHub actions (Stories 3.2, 3.3, 3.4)

- [ ] **Task 2: Update GitHub Actions with Error Handling** (AC-1 to AC-6)
  - [ ] Update `convex/actions/github/listRepositories.ts`:
    ```typescript
    import { throwUserFriendlyError } from "./handleGitHubError";
    
    export const listRepositories = action({
      args: {},
      handler: async (ctx) => {
        // ... existing code ...
        
        try {
          const { data: repos } = await octokit.repos.listForAuthenticatedUser({ ... });
          return repos.map(...);
        } catch (error: any) {
          console.error("GitHub API error:", { userId: user._id, error: error.message });
          throwUserFriendlyError(error); // Throws ConvexError with user-friendly message
        }
      },
    });
    ```
  - [ ] Apply same pattern to:
    - `detectFramework.ts`
    - `validateContentCollections.ts`
    - `listBranches.ts`
    - `checkFileExists.ts`

- [ ] **Task 3: Create Error Display Component** (AC-8, AC-11, AC-12)
  - [ ] Create `src/components/github/GitHubErrorAlert.tsx`:
    ```typescript
    import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
    import { Button } from "~/components/ui/button";
    import { AlertCircle, RefreshCw, Link2 } from "lucide-react";
    import { useState, useEffect } from "react";
    
    interface GitHubErrorAlertProps {
      error: {
        title: string;
        message: string;
        action: "retry" | "reconnect" | "contact-support" | "none";
        recoverable: boolean;
        retryAfter?: number; // seconds
      };
      onRetry?: () => void;
      onReconnect?: () => void;
    }
    
    export function GitHubErrorAlert({ 
      error, 
      onRetry, 
      onReconnect 
    }: GitHubErrorAlertProps) {
      const [countdown, setCountdown] = useState(error.retryAfter || 0);
      
      // Countdown timer for rate limit
      useEffect(() => {
        if (countdown <= 0) return;
        
        const timer = setInterval(() => {
          setCountdown(prev => Math.max(prev - 1, 0));
        }, 1000);
        
        return () => clearInterval(timer);
      }, [countdown]);
      
      const formatCountdown = (seconds: number): string => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs.toString().padStart(2, "0")}`;
      };
      
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{error.title}</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{error.message}</p>
            
            {error.action === "retry" && onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                disabled={countdown > 0}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                {countdown > 0 
                  ? `Retry in ${formatCountdown(countdown)}`
                  : "Retry Now"
                }
              </Button>
            )}
            
            {error.action === "reconnect" && onReconnect && (
              <Button
                variant="outline"
                size="sm"
                onClick={onReconnect}
                className="gap-2"
              >
                <Link2 className="h-4 w-4" />
                Reconnect GitHub
              </Button>
            )}
            
            {error.action === "contact-support" && (
              <p className="text-xs text-muted-foreground">
                If this persists, contact support with error details.
              </p>
            )}
          </AlertDescription>
        </Alert>
      );
    }
    ```
  - [ ] Verify component renders for all error types

- [ ] **Task 4: Integrate Error Handling in Repository Selection** (AC-2, AC-5, AC-8)
  - [ ] Update `src/components/github/RepositorySelectionModal.tsx`:
    ```typescript
    import { GitHubErrorAlert } from "./GitHubErrorAlert";
    
    const [error, setError] = useState<any>(null);
    
    // In repository fetch:
    try {
      const repositories = await listRepos({});
      setRepos(repositories);
      setError(null); // Clear previous errors
    } catch (err: any) {
      setError({
        title: err.data?.title || "Error",
        message: err.data?.message || err.message,
        action: err.data?.action || "retry",
        recoverable: err.data?.recoverable ?? true,
        retryAfter: err.data?.retryAfter,
      });
    }
    
    // In modal content:
    {error && (
      <GitHubErrorAlert
        error={error}
        onRetry={() => {
          setError(null);
          // Re-fetch repositories
          fetchRepositories();
        }}
        onReconnect={() => {
          // Clear connection and trigger OAuth
          disconnectAndReconnect();
        }}
      />
    )}
    ```
  - [ ] Test: Simulate errors → Error alert shown with appropriate actions

- [ ] **Task 5: Auto-Clear Invalid Token** (AC-7)
  - [ ] Create utility action `convex/actions/github/clearInvalidConnection.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { internal } from "../../_generated/api";
    import { authComponent } from "../../auth";
    
    export const clearInvalidConnection = action({
      args: {},
      handler: async (ctx) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) return;
        
        // Delete connection
        await ctx.runMutation(internal.mutations.github.disconnect, {});
        
        console.log(`Cleared invalid GitHub connection for user ${user._id}`);
      },
    });
    ```
  - [ ] Call from error handler when token permanently invalid:
    ```typescript
    if (error.status === 401) {
      // Token expired/revoked - clear connection
      await clearInvalidConnection({});
      throwUserFriendlyError(error);
    }
    ```

- [ ] **Task 6: Add Error Boundary for Uncaught Errors** (AC-9)
  - [ ] Create `src/components/ErrorBoundary.tsx`:
    ```typescript
    import { Component, ErrorInfo, ReactNode } from "react";
    import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
    import { AlertCircle } from "lucide-react";
    
    interface ErrorBoundaryProps {
      children: ReactNode;
    }
    
    interface ErrorBoundaryState {
      hasError: boolean;
      error?: Error;
    }
    
    export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
      constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
      }
      
      static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
      }
      
      componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
      }
      
      render() {
        if (this.state.hasError) {
          return (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Something Went Wrong</AlertTitle>
              <AlertDescription>
                An unexpected error occurred. Please refresh the page.
              </AlertDescription>
            </Alert>
          );
        }
        
        return this.props.children;
      }
    }
    ```
  - [ ] Wrap GitHub components in ErrorBoundary:
    ```typescript
    <ErrorBoundary>
      <GitHubConnectionStatus />
    </ErrorBoundary>
    ```

- [ ] **Task 7: Test Error Scenarios** (AC-1 to AC-6)
  - [ ] **401 Unauthorized (expired token)**:
    - Manually revoke GitHub OAuth app authorization
    - Trigger GitHub API call (e.g., list repos)
    - Error: "GitHub Connection Expired"
    - Action: "Reconnect GitHub" button shown
  - [ ] **403 Rate Limit**:
    - Simulate rate limit by making 5000+ requests (or mock response)
    - Error: "Rate limit exceeded"
    - Countdown: "Try again in 5:00" decrements to "4:59", "4:58", etc.
    - Retry button disabled until countdown reaches 0
  - [ ] **404 Not Found**:
    - Select repository, then delete it on GitHub
    - Trigger API call (e.g., fetch branches)
    - Error: "Repository not found"
    - No retry button (non-recoverable)
  - [ ] **Network failure**:
    - Disconnect internet
    - Trigger API call
    - Error: "Connection failed"
    - Retry button enabled immediately

- [ ] **Task 8: Test Auto-Clear on Invalid Token** (AC-7)
  - [ ] Revoke GitHub OAuth authorization
  - [ ] Trigger GitHub API call
  - [ ] Error shown: "GitHub Connection Expired"
  - [ ] Connection automatically cleared from Convex
  - [ ] Status widget switches to empty state
  - [ ] User can reconnect via "Connect GitHub" button

- [ ] **Task 9: Add Error Logging** (AC-10)
  - [ ] All GitHub actions log errors:
    ```typescript
    catch (error: any) {
      console.error("GitHub API error:", {
        userId: user._id,
        timestamp: Date.now(),
        endpoint: "listRepositories",
        status: error.status,
        message: error.message,
        headers: error.response?.headers,
      });
      throwUserFriendlyError(error);
    }
    ```
  - [ ] Check Convex logs for error details
  - [ ] Optional: Store in `errorLog` table for analytics

- [ ] **Task 10: Test Error Boundary** (AC-9)
  - [ ] Simulate uncaught error (e.g., undefined variable)
  - [ ] ErrorBoundary catches error
  - [ ] Fallback UI shown: "Something Went Wrong"
  - [ ] App doesn't crash, other components still work

## Dev Notes

### Architecture Context

**Story 3.7 establishes comprehensive error handling** for all GitHub API interactions. This story:

- **User-friendly errors**: Replace technical codes with plain English
- **Actionable guidance**: "Reconnect", "Retry", or "Contact support"
- **Auto-recovery**: Clear invalid tokens, retry transient failures
- **Error logging**: Debug issues via Convex logs

**Key Pattern: Error Abstraction Layer**

Instead of exposing raw GitHub API errors:
```
❌ Bad: "Error 401: Unauthorized"
✅ Good: "GitHub connection expired. Please reconnect."
```

**Error Handling Flow**:
```
GitHub API Call → Error → handleGitHubError() → User-Friendly Error → Display in UI
                                                ↓
                                          Log to Convex → Debugging
```

[Source: docs/architecture.md#Error-Handling-Strategy]

### Prerequisites & Dependencies

**Story Dependencies**:
- Stories 3.1-3.6: All GitHub API actions to be updated with error handling

**Package Dependencies**:
- `convex/values` for ConvexError
- `shadcn/ui`: `alert`

**External Dependencies**:
- GitHub API error responses (status codes, headers)

### Project Structure Alignment

**New Files Created**:
```
convex/
└── actions/
    └── github/
        ├── handleGitHubError.ts             # Error mapping logic
        └── clearInvalidConnection.ts        # Auto-clear invalid tokens

src/
└── components/
    ├── github/
    │   └── GitHubErrorAlert.tsx             # Error display component
    └── ErrorBoundary.tsx                    # Global error catcher
```

**Modified Files**:
- All GitHub actions (add error handling wrapper)
- `src/components/github/RepositorySelectionModal.tsx` (show errors)
- `src/routes/dashboard/index.tsx` (wrap in ErrorBoundary)

### Technical Implementation Notes

1. **GitHub API Error Response Structure**
   
   ```typescript
   {
     status: 403,
     message: "API rate limit exceeded",
     response: {
       headers: {
         "x-ratelimit-remaining": "0",
         "x-ratelimit-reset": "1699999999", // Unix timestamp
       }
     }
   }
   ```

2. **Rate Limit Calculation**
   
   ```typescript
   const resetTime = parseInt(headers["x-ratelimit-reset"]);
   const now = Math.floor(Date.now() / 1000);
   const retryAfter = resetTime - now; // Seconds until reset
   ```

3. **Convex Error Handling**
   
   ```typescript
   // Throw ConvexError (automatically serialized to client)
   throw new ConvexError({
     title: "User-friendly title",
     message: "Detailed explanation",
     action: "retry", // Tells client what to do
   });
   ```
   
   Client receives error in `.data` property:
   ```typescript
   catch (error: any) {
     console.log(error.data.title); // "Rate Limit Exceeded"
   }
   ```

4. **Auto-Clear Strategy**
   
   When to auto-clear connection:
   - ✅ **401 Unauthorized**: Token expired/revoked (clear immediately)
   - ❌ **403 Rate Limit**: Temporary, will recover (don't clear)
   - ❌ **404 Not Found**: Repo issue, not token issue (don't clear)
   - ✅ **401 after multiple retries**: Likely permanent (clear)

5. **Retry Logic**
   
   ```typescript
   // Exponential backoff for transient errors
   const retryDelays = [1, 2, 4, 8]; // seconds
   
   for (const delay of retryDelays) {
     try {
       return await octokit.repos.list();
     } catch (error) {
       if (!isTransient(error)) throw error;
       await sleep(delay * 1000);
     }
   }
   ```

6. **Error Categorization**
   
   | Category | Examples | Action |
   |----------|----------|--------|
   | **Recoverable (transient)** | Rate limit, network failure, 500 errors | Retry button |
   | **Recoverable (re-auth)** | 401 expired token, 403 permissions | Reconnect button |
   | **Non-recoverable** | 404 not found, 422 validation | Informational only |

### Testing Checklist

**Manual Testing Steps**:

**Test 1: Expired Token (401)**
- [ ] Revoke GitHub OAuth authorization at https://github.com/settings/applications
- [ ] In blogo, click "Change Repository"
- [ ] Error: "GitHub Connection Expired"
- [ ] "Reconnect GitHub" button shown
- [ ] Click button → OAuth flow starts
- [ ] After reconnect, operation succeeds

**Test 2: Rate Limit (403)**
- [ ] Mock response or make 5000+ requests to trigger limit
- [ ] Error: "Rate limit exceeded. Try again in 5:00"
- [ ] Countdown decrements every second
- [ ] Retry button disabled during countdown
- [ ] After countdown, retry button enabled

**Test 3: Repository Not Found (404)**
- [ ] Connect to repository
- [ ] Delete repository on GitHub
- [ ] Trigger operation (e.g., fetch branches)
- [ ] Error: "Repository not found"
- [ ] No retry button (non-recoverable)
- [ ] Suggest user to reconnect different repo

**Test 4: Network Failure**
- [ ] Disconnect internet
- [ ] Trigger GitHub API call
- [ ] Error: "Connection failed. Check your internet."
- [ ] Retry button shown
- [ ] Reconnect internet → Click retry → Succeeds

**Test 5: Permission Error (403)**
- [ ] Revoke specific repo permissions (not full OAuth)
- [ ] Try to access that repo
- [ ] Error: "Permission denied. Re-authorize blogo."
- [ ] Reconnect button shown

**Test 6: Uncaught Error (Error Boundary)**
- [ ] Simulate JavaScript error (e.g., undefined.property)
- [ ] Error boundary catches error
- [ ] Fallback UI: "Something went wrong"
- [ ] App doesn't crash

**Test 7: Auto-Clear Invalid Token**
- [ ] Revoke OAuth authorization
- [ ] Trigger GitHub API call
- [ ] Error shown
- [ ] Convex dashboard: `githubConnections` record deleted
- [ ] Status widget: Empty state shown

**Error Logging Tests**:
- [ ] Trigger various errors
- [ ] Check Convex logs for error details
- [ ] Verify userId, timestamp, error message logged

### Common Issues & Troubleshooting

**Issue**: Error message shows "undefined" or technical jargon
- **Cause**: `handleGitHubError` not catching specific error type
- **Solution**: Add fallback case in switch statement, return generic message

**Issue**: Retry button doesn't work
- **Cause**: `onRetry` callback not connected
- **Solution**: Verify callback triggers re-fetch logic, check function is called

**Issue**: Countdown timer doesn't update
- **Cause**: `useEffect` cleanup or dependency issue
- **Solution**: Check `setInterval` cleanup, verify countdown state updates

**Issue**: Auto-clear doesn't remove connection
- **Cause**: `clearInvalidConnection` action not called or mutation failed
- **Solution**: Add console.log to verify action called, check mutation success

**Issue**: Error boundary doesn't catch error
- **Cause**: Error thrown in async code (not during render)
- **Solution**: ErrorBoundary only catches render errors, use try/catch for async

**Issue**: Rate limit error even after waiting
- **Cause**: Countdown based on client time, not server time
- **Solution**: Use GitHub's `x-ratelimit-reset` header (server time), not `Date.now()`

**Issue**: TypeScript error on `error.data`
- **Cause**: ConvexError type not inferred correctly
- **Solution**: Cast error: `(error as ConvexError).data` or check `error.data` existence

### References

- [Architecture: Error Handling Strategy](../architecture.md#Error-Handling)
- [GitHub API: Rate Limiting](https://docs.github.com/en/rest/overview/rate-limits-for-the-rest-api)
- [GitHub API: Error Codes](https://docs.github.com/en/rest/overview/troubleshooting)
- [Convex Error Handling](https://docs.convex.dev/functions/error-handling)
- [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)

### Learnings from Previous Stories

**From Stories 3.2-3.4 (GitHub API Actions)**:

Key patterns to reuse:
- ✅ Try/catch around all Octokit calls
- ✅ Check error.status for specific codes
- ✅ Console.error for debugging

**From Story 3.6 (Disconnect)**:

Key patterns to reuse:
- ✅ `disconnect` mutation for clearing connection
- ✅ Toast notifications for user feedback

**Key Takeaway**: Story 3.7 is **defensive programming**. Assume all GitHub API calls can fail and handle gracefully. User experience depends on clear error messages and recovery paths.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-7-github-connection-error-handling.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 4-6 hours (medium story - touches multiple actions)
- Dependencies: Stories 3.1-3.6 complete (actions to be updated)

**Critical for DEV**:
- Update ALL GitHub actions with error handling
- Test with real GitHub API errors (revoke OAuth, delete repo)
- Implement rate limit countdown timer correctly

### File List

**NEW (Planned)**:
- `convex/actions/github/handleGitHubError.ts`
- `convex/actions/github/clearInvalidConnection.ts`
- `src/components/github/GitHubErrorAlert.tsx`
- `src/components/ErrorBoundary.tsx`

**MODIFIED (Planned)**:
- All GitHub actions in `convex/actions/github/` (add error handling)
- `src/components/github/RepositorySelectionModal.tsx` (show errors)
- `src/routes/dashboard/index.tsx` (wrap in ErrorBoundary)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
