# Story 3.8: Pre-Publish Repository Validation

Status: ready-for-dev

## Story

As a **user**,  
I want **blogo to validate my GitHub connection before publishing**,  
so that **I don't create blogs that fail to publish due to configuration issues**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Validation runs automatically before blog publish (Epic 7) | Publish action calls `validateBeforePublish` |
| AC-2 | Check GitHub connection exists and is valid | Query `githubConnections` by userId |
| AC-3 | Verify access token not expired (test API call) | Simple GitHub API call (e.g., `GET /user`) |
| AC-4 | Verify repository still accessible (not deleted/private) | Octokit `GET /repos/{owner}/{repo}` returns 200 |
| AC-5 | Verify user has write permissions to repository | Check `permissions.push` in repo response |
| AC-6 | Verify selected branch exists | Octokit `GET /repos/{owner}/{repo}/branches/{branch}` |
| AC-7 | Re-validate content-collections configuration (Story 3.4 logic) | Run `validateContentCollections` action |
| AC-8 | Block publish if critical checks fail (connection, permissions) | Throw error with clear message |
| AC-9 | Allow publish with advisory warnings (content-collections missing) | Show warning but don't block |
| AC-10 | Return validation result with specific failure reasons | Object: `{ valid: boolean, errors: string[], warnings: string[] }` |
| AC-11 | Cache validation results for 5 minutes to avoid redundant API calls | Store in-memory or short-lived cache |
| AC-12 | Validation completes in <10 seconds | Performance benchmark with multiple checks |

## Tasks / Subtasks

- [ ] **Task 1: Create Pre-Publish Validation Action** (AC-1 to AC-7)
  - [ ] Create `convex/actions/github/validateBeforePublish.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { Octokit } from "@octokit/rest";
    import { authComponent } from "../../auth";
    import { internal } from "../../_generated/api";
    
    interface ValidationResult {
      valid: boolean;
      errors: string[];
      warnings: string[];
    }
    
    export const validateBeforePublish = action({
      args: {},
      handler: async (ctx): Promise<ValidationResult> => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) {
          return {
            valid: false,
            errors: ["User not authenticated"],
            warnings: [],
          };
        }
        
        const errors: string[] = [];
        const warnings: string[] = [];
        
        // 1. Check GitHub connection exists (AC-2)
        const connection = await ctx.runQuery(
          async (ctx) => {
            return await ctx.db
              .query("githubConnections")
              .withIndex("by_userId", q => q.eq("userId", user._id))
              .first();
          }
        );
        
        if (!connection) {
          errors.push("No GitHub repository connected. Connect via dashboard.");
          return { valid: false, errors, warnings };
        }
        
        // Verify all required fields present
        if (!connection.repoOwner || !connection.repoName) {
          errors.push("GitHub connection incomplete. Select a repository.");
          return { valid: false, errors, warnings };
        }
        
        const octokit = new Octokit({ auth: connection.accessToken });
        
        try {
          // 2. Verify access token valid (AC-3)
          await octokit.users.getAuthenticated();
        } catch (error: any) {
          if (error.status === 401) {
            errors.push("GitHub token expired. Reconnect your account.");
          } else {
            errors.push("GitHub authentication failed. Please reconnect.");
          }
          return { valid: false, errors, warnings };
        }
        
        try {
          // 3. Verify repository accessible (AC-4)
          const { data: repo } = await octokit.repos.get({
            owner: connection.repoOwner,
            repo: connection.repoName,
          });
          
          // 4. Verify write permissions (AC-5)
          if (!repo.permissions?.push) {
            errors.push(
              `Missing write permissions to ${connection.repoOwner}/${connection.repoName}. ` +
              `Re-authorize blogo or contact repository owner.`
            );
          }
        } catch (error: any) {
          if (error.status === 404) {
            errors.push(
              `Repository ${connection.repoOwner}/${connection.repoName} not found. ` +
              `It may have been deleted, renamed, or made private.`
            );
          } else if (error.status === 403) {
            errors.push("Permission denied. Re-authorize blogo to access repository.");
          } else {
            errors.push("Failed to access repository. Check GitHub connection.");
          }
          return { valid: false, errors, warnings };
        }
        
        try {
          // 5. Verify branch exists (AC-6)
          await octokit.repos.getBranch({
            owner: connection.repoOwner,
            repo: connection.repoName,
            branch: connection.branch,
          });
        } catch (error: any) {
          if (error.status === 404) {
            errors.push(
              `Branch "${connection.branch}" not found in repository. ` +
              `Update connection to use existing branch.`
            );
          }
        }
        
        // 6. Re-validate content-collections (AC-7 - advisory only)
        try {
          const ccValidation = await ctx.runAction(
            internal.actions.github.validateContentCollections,
            {
              repoOwner: connection.repoOwner,
              repoName: connection.repoName,
              framework: connection.framework,
            }
          );
          
          if (!ccValidation.valid) {
            warnings.push(
              `Content-collections not configured: ${ccValidation.message}. ` +
              `Blogs may not display correctly.`
            );
          }
        } catch (error: any) {
          // Non-critical - don't fail validation
          warnings.push("Could not validate content-collections setup.");
        }
        
        // Return result
        return {
          valid: errors.length === 0,
          errors,
          warnings,
        };
      },
    });
    ```
  - [ ] Test action with various connection states

- [ ] **Task 2: Create Validation UI Component** (AC-8, AC-9, AC-10)
  - [ ] Create `src/components/github/PrePublishValidation.tsx`:
    ```typescript
    import { useAction } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
    import { AlertCircle, AlertTriangle, Check, Loader2 } from "lucide-react";
    import { useState, useEffect } from "react";
    
    interface PrePublishValidationProps {
      onValidationComplete: (valid: boolean) => void;
    }
    
    export function PrePublishValidation({ 
      onValidationComplete 
    }: PrePublishValidationProps) {
      const [validating, setValidating] = useState(true);
      const [result, setResult] = useState<any>(null);
      
      const validate = useAction(api.actions.github.validateBeforePublish);
      
      useEffect(() => {
        (async () => {
          setValidating(true);
          try {
            const validationResult = await validate({});
            setResult(validationResult);
            onValidationComplete(validationResult.valid);
          } catch (error: any) {
            setResult({
              valid: false,
              errors: [error.message || "Validation failed"],
              warnings: [],
            });
            onValidationComplete(false);
          } finally {
            setValidating(false);
          }
        })();
      }, [validate, onValidationComplete]);
      
      if (validating) {
        return (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertTitle>Validating GitHub Connection</AlertTitle>
            <AlertDescription>
              Checking repository, permissions, and configuration...
            </AlertDescription>
          </Alert>
        );
      }
      
      if (!result) return null;
      
      // Critical errors (blocking)
      if (result.errors.length > 0) {
        return (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Cannot Publish - Configuration Error</AlertTitle>
            <AlertDescription className="space-y-2">
              <ul className="list-disc list-inside space-y-1">
                {result.errors.map((error: string, idx: number) => (
                  <li key={idx} className="text-sm">{error}</li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground mt-2">
                Fix these issues before publishing.
              </p>
            </AlertDescription>
          </Alert>
        );
      }
      
      // Warnings only (non-blocking)
      if (result.warnings.length > 0) {
        return (
          <Alert className="border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertTitle className="text-orange-900">Ready to Publish (with warnings)</AlertTitle>
            <AlertDescription className="space-y-2">
              <ul className="list-disc list-inside space-y-1">
                {result.warnings.map((warning: string, idx: number) => (
                  <li key={idx} className="text-sm text-orange-800">{warning}</li>
                ))}
              </ul>
              <p className="text-xs text-orange-700">
                These are advisory. You can still publish.
              </p>
            </AlertDescription>
          </Alert>
        );
      }
      
      // All checks passed
      return (
        <Alert className="border-green-200 bg-green-50">
          <Check className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-900">Ready to Publish</AlertTitle>
          <AlertDescription className="text-green-800">
            All checks passed. Your repository is configured correctly.
          </AlertDescription>
        </Alert>
      );
    }
    ```
  - [ ] Verify component renders for all 3 states: validating, errors, success

- [ ] **Task 3: Integrate Validation into Publish Flow** (AC-1)
  - [ ] Epic 7 will use this validation, but for testing, add to dashboard:
    ```typescript
    // src/routes/dashboard/index.tsx (test component)
    import { PrePublishValidation } from "~/components/github/PrePublishValidation";
    
    const [canPublish, setCanPublish] = useState(false);
    
    <PrePublishValidation
      onValidationComplete={(valid) => setCanPublish(valid)}
    />
    
    <Button 
      onClick={handlePublish} 
      disabled={!canPublish}
    >
      Publish Blog
    </Button>
    ```
  - [ ] Test: Invalid connection → Button disabled

- [ ] **Task 4: Test Validation Checks** (AC-2 to AC-7)
  - [ ] **Test: No connection**:
    - [ ] Disconnect GitHub
    - [ ] Trigger validation
    - [ ] Error: "No GitHub repository connected"
  - [ ] **Test: Expired token**:
    - [ ] Revoke GitHub OAuth
    - [ ] Trigger validation
    - [ ] Error: "GitHub token expired"
  - [ ] **Test: Repository deleted**:
    - [ ] Connect to repo, then delete on GitHub
    - [ ] Trigger validation
    - [ ] Error: "Repository not found"
  - [ ] **Test: No write permissions**:
    - [ ] Connect to read-only repo
    - [ ] Trigger validation
    - [ ] Error: "Missing write permissions"
  - [ ] **Test: Branch deleted**:
    - [ ] Select branch, then delete on GitHub
    - [ ] Trigger validation
    - [ ] Error: "Branch not found"
  - [ ] **Test: Content-collections missing**:
    - [ ] Repository without content-collections setup
    - [ ] Trigger validation
    - [ ] Warning: "Content-collections not configured"
    - [ ] Publish button remains enabled (non-blocking)

- [ ] **Task 5: Add Validation Caching (Optional)** (AC-11)
  - [ ] Store last validation result in-memory:
    ```typescript
    const validationCache = new Map<string, {
      result: ValidationResult;
      timestamp: number;
    }>();
    
    const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
    
    // In validateBeforePublish action:
    const cacheKey = user._id;
    const cached = validationCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.result;
    }
    
    const result = await performValidation();
    validationCache.set(cacheKey, { result, timestamp: Date.now() });
    return result;
    ```
  - [ ] Test: Multiple validations within 5 minutes → Only 1 API call

- [ ] **Task 6: Performance Testing** (AC-12)
  - [ ] Measure validation time:
    - Token check: ~500ms
    - Repo access: ~500ms
    - Branch check: ~500ms
    - Content-collections: ~2-3s
    - Total: ~4-5s
  - [ ] Target: <10 seconds
  - [ ] Optimize: Parallel checks using `Promise.all()`

- [ ] **Task 7: Add Validation to Publish Button (Epic 7 Integration Point)**
  - [ ] Document integration pattern for Epic 7:
    ```typescript
    // Epic 7: convex/actions/blogs/publish.ts (future)
    export const publishBlog = action({
      args: { blogId: v.string() },
      handler: async (ctx, args) => {
        // 1. Pre-publish validation
        const validation = await ctx.runAction(
          internal.actions.github.validateBeforePublish,
          {}
        );
        
        if (!validation.valid) {
          throw new Error(
            `Cannot publish: ${validation.errors.join(", ")}`
          );
        }
        
        // Log warnings (don't block)
        if (validation.warnings.length > 0) {
          console.warn("Publish warnings:", validation.warnings);
        }
        
        // 2. Proceed with publish (Epic 7 logic)
        // ...
      },
    });
    ```
  - [ ] Add comment in validation action for Epic 7 reference

- [ ] **Task 8: Test Complete Validation Flow**
  - [ ] Start with no GitHub connection
  - [ ] Validation fails: "No connection"
  - [ ] Connect GitHub (Story 3.1)
  - [ ] Select repository (Story 3.2)
  - [ ] Framework detected (Story 3.3)
  - [ ] Content-collections validated (Story 3.4)
  - [ ] Run pre-publish validation
  - [ ] All checks pass (or warnings only)
  - [ ] Publish button enabled

- [ ] **Task 9: Handle Edge Cases**
  - [ ] **Validation during publish in progress**:
    - [ ] Disable validation while publishing
    - [ ] Show: "Publishing... validation not required"
  - [ ] **Multiple rapid validations**:
    - [ ] Debounce validation calls (max 1 per 5 seconds)
  - [ ] **Connection changes during validation**:
    - [ ] Validation uses snapshot of connection at start
    - [ ] If connection changes mid-validation, ignore stale result

- [ ] **Task 10: Documentation**
  - [ ] Add comment in action explaining validation purpose
  - [ ] Document integration with Epic 7 publish flow
  - [ ] List all checked conditions + failure messages

## Dev Notes

### Architecture Context

**Story 3.8 implements pre-publish validation**, the final safeguard before blogs are sent to GitHub. This story:

- **Comprehensive checks**: Connection, token, repository, permissions, branch
- **Blocking vs advisory**: Critical errors block, warnings inform
- **Epic 7 preparation**: Provides validation API for publish action
- **User confidence**: "Ready to Publish" badge after successful validation

**Key Pattern: Fail-Fast Validation**

Check in order of criticality:
1. **Connection exists** → If not, fail immediately (no API calls needed)
2. **Token valid** → Test with simple `/user` call
3. **Repository accessible** → Check repo exists and permissions
4. **Branch exists** → Verify target branch present
5. **Content-collections** → Advisory check, don't block

**Validation Timing**:
```
Epic 4: Generate blog → No validation (blog in draft)
Epic 6: Schedule blog → No validation (scheduled, not published yet)
Epic 7: Publish blog → Run validateBeforePublish (this story)
          ↓
      If valid → Commit to GitHub
      If invalid → Show error, prevent publish
```

[Source: docs/architecture.md#Epic-7-Publishing-Blogs]

### Prerequisites & Dependencies

**Story Dependencies**:
- Stories 3.1-3.6: GitHub connection infrastructure
- Story 3.4: Content-collections validation (reused)

**Package Dependencies**:
- `@octokit/rest` (installed in Story 3.2)
- `shadcn/ui`: `alert`

**External Dependencies**:
- GitHub API access

**Epic Dependencies**:
- Epic 7: Publishing action will call this validation

### Project Structure Alignment

**New Files Created**:
```
convex/
└── actions/
    └── github/
        └── validateBeforePublish.ts        # Pre-publish validation

src/
└── components/
    └── github/
        └── PrePublishValidation.tsx        # Validation UI
```

**Modified Files**:
- None (Epic 7 will integrate this validation)

### Technical Implementation Notes

1. **Validation Order (Fail-Fast)**
   
   ```typescript
   // Check cheapest/fastest first:
   1. Connection exists? (DB query - 10ms)
   2. Token valid? (GitHub API - 500ms)
   3. Repository accessible? (GitHub API - 500ms)
   4. Branch exists? (GitHub API - 500ms)
   5. Content-collections? (GitHub API - 2-3s, advisory)
   
   // Total: ~4-5 seconds worst case
   ```

2. **Parallel vs Sequential Checks**
   
   ```typescript
   // Sequential (current): 4-5s
   await checkToken();
   await checkRepo();
   await checkBranch();
   
   // Parallel (optimization): 2-3s
   await Promise.all([
     checkToken(),
     checkRepo(),
     checkBranch(),
   ]);
   ```
   
   Trade-off: Parallel is faster but uses more GitHub API quota.

3. **Blocking vs Advisory**
   
   ```typescript
   // Blocking errors (throw exception):
   - No connection
   - Expired token
   - Repository deleted
   - No write permissions
   - Branch not found
   
   // Advisory warnings (return in array):
   - Content-collections missing
   - Unusual repository structure
   - Large repository (slow publish)
   ```

4. **Validation Result Structure**
   
   ```typescript
   {
     valid: false,
     errors: [
       "GitHub token expired. Reconnect your account.",
       "Branch 'main' not found in repository.",
     ],
     warnings: [
       "Content-collections not configured. Blogs may not display correctly.",
     ],
   }
   ```

5. **GitHub API Endpoints Used**
   
   | Check | Endpoint | Success | Failure |
   |-------|----------|---------|---------|
   | Token | `GET /user` | 200 | 401 (expired) |
   | Repository | `GET /repos/{owner}/{repo}` | 200 + permissions | 404 (not found) |
   | Branch | `GET /repos/{owner}/{repo}/branches/{branch}` | 200 | 404 (missing) |

6. **Caching Strategy**
   
   ```typescript
   // Cache key: userId
   // Cache TTL: 5 minutes
   // Invalidate on: Connection change, token refresh
   
   // Why cache?
   - User may trigger validation multiple times before publish
   - Avoid redundant GitHub API calls (quota preservation)
   - Faster UX (instant validation if cached)
   ```

7. **Epic 7 Integration**
   
   ```typescript
   // Epic 7 publish action (future):
   const validation = await validateBeforePublish({});
   
   if (!validation.valid) {
     throw new Error(`Publish failed: ${validation.errors.join(", ")}`);
   }
   
   // Proceed with GitHub commit...
   ```

### Testing Checklist

**Manual Testing Steps**:

**Test 1: No Connection**
- [ ] Disconnect GitHub
- [ ] Trigger validation
- [ ] Error: "No GitHub repository connected"
- [ ] Publish button disabled

**Test 2: Expired Token**
- [ ] Revoke GitHub OAuth
- [ ] Trigger validation
- [ ] Error: "GitHub token expired"
- [ ] "Reconnect GitHub" suggested

**Test 3: Repository Deleted**
- [ ] Connect to repo
- [ ] Delete repo on GitHub
- [ ] Trigger validation
- [ ] Error: "Repository not found"

**Test 4: No Write Permissions**
- [ ] Fork a repository (read-only)
- [ ] Connect to forked repo
- [ ] Trigger validation
- [ ] Error: "Missing write permissions"

**Test 5: Branch Deleted**
- [ ] Connect to repo, select branch "feature"
- [ ] Delete "feature" branch on GitHub
- [ ] Trigger validation
- [ ] Error: "Branch 'feature' not found"

**Test 6: Content-Collections Missing (Non-Blocking)**
- [ ] Connect to repo without content-collections
- [ ] Trigger validation
- [ ] Warning: "Content-collections not configured"
- [ ] Publish button remains enabled (warning, not error)

**Test 7: All Checks Pass**
- [ ] Connect to valid repo
- [ ] Repo has content-collections configured
- [ ] Trigger validation
- [ ] Success: "Ready to Publish"
- [ ] Publish button enabled

**Test 8: Performance**
- [ ] Measure validation time
- [ ] Should complete in <10 seconds
- [ ] Typical: 4-5 seconds

**Test 9: Caching (Optional)**
- [ ] Run validation twice within 5 minutes
- [ ] Second validation instant (cached)
- [ ] Check network tab: Only 1 set of GitHub API calls

**Epic 7 Integration Test**:
- [ ] Epic 7 publish action calls `validateBeforePublish`
- [ ] Invalid connection → Publish fails with clear error
- [ ] Valid connection → Publish proceeds

### Common Issues & Troubleshooting

**Issue**: Validation takes >15 seconds
- **Cause**: Sequential API calls, network latency
- **Solution**: Use `Promise.all()` for parallel checks

**Issue**: "Ready to Publish" shown but publish fails
- **Cause**: Validation cached, connection changed after validation
- **Solution**: Invalidate cache on connection changes, run fresh validation before publish

**Issue**: Content-collections warning blocks publish
- **Cause**: Warning treated as error
- **Solution**: Check `errors.length === 0`, not `warnings.length === 0`

**Issue**: Validation fails with "Unauthorized" despite valid token
- **Cause**: GitHub API rate limit or temporary issue
- **Solution**: Add retry logic for transient errors (Story 3.7 patterns)

**Issue**: Branch validation always fails
- **Cause**: Branch name case-sensitive (e.g., "Main" vs "main")
- **Solution**: Use exact branch name from connection record

**Issue**: Validation component re-runs on every render
- **Cause**: Missing `useEffect` dependencies or memo
- **Solution**: Wrap validation call in `useEffect` with stable dependencies

**Issue**: TypeScript error on `repo.permissions`
- **Cause**: GitHub API type definitions incomplete
- **Solution**: Use optional chaining: `repo.permissions?.push`

### References

- [Architecture: Epic 7 - Publishing Blogs](../architecture.md#Epic-7)
- [Story 3.4: Content-Collections Configuration Validation](./3-4-content-collections-configuration-validation.md) (reused)
- [Story 3.7: GitHub Connection Error Handling](./3-7-github-connection-error-handling.md) (error patterns)
- [GitHub API: Get Repository](https://docs.github.com/en/rest/repos/repos#get-a-repository)
- [GitHub API: Get Branch](https://docs.github.com/en/rest/branches/branches#get-a-branch)
- [GitHub API: Get Authenticated User](https://docs.github.com/en/rest/users/users#get-the-authenticated-user)

### Learnings from Previous Stories

**From Story 3.4 (Content-Collections Validation)**:

Key patterns to reuse:
- ✅ `validateContentCollections` action for framework-specific checks
- ✅ Advisory warnings don't block actions
- ✅ Clear success/warning/error states

**From Story 3.7 (GitHub Connection Error Handling)**:

Key patterns to reuse:
- ✅ User-friendly error messages
- ✅ Specific error handling for 401, 403, 404
- ✅ Retry mechanisms for transient failures

**From Stories 3.2-3.3 (Repository Selection & Framework Detection)**:

Key patterns to reuse:
- ✅ Octokit API call patterns
- ✅ Connection record queries
- ✅ Authentication checks

**Key Takeaway**: Story 3.8 is the **gatekeeper for publishing**. It ensures every blog has a valid, accessible destination before Epic 7 attempts to commit to GitHub. This prevents silent failures and user frustration.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-8-pre-publish-repository-validation.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 4-6 hours (medium story)
- Dependencies: Stories 3.1-3.7 complete

**Critical for DEV**:
- Test all failure scenarios (expired token, deleted repo, etc.)
- Ensure advisory warnings don't block publish
- Optimize validation performance (<10 seconds)
- Document Epic 7 integration pattern clearly

### File List

**NEW (Planned)**:
- `convex/actions/github/validateBeforePublish.ts`
- `src/components/github/PrePublishValidation.tsx`

**MODIFIED (Planned)**:
- None (Epic 7 will integrate this validation)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
