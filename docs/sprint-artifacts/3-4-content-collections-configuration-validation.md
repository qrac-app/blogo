# Story 3.4: Content-Collections Configuration Validation

Status: ready-for-dev

## Story

As a **user**,  
I want **blogo to check if my repository has content-collections configured correctly**,  
so that **I receive advisory warnings if setup is missing (without blocking publish)**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | For Next.js: Check for `contentlayer.config.ts` OR `content-collections.ts` | Octokit checks file existence via `getContent` |
| AC-2 | For Astro: Check for `src/content/config.ts` | Octokit checks file existence |
| AC-3 | For Nuxt: Check `nuxt.config.ts` contains `@nuxt/content` module | Fetch file, parse text for substring |
| AC-4 | For TanStack Start: Check for `content-collections.ts` OR content config | Similar pattern to Next.js |
| AC-5 | Display validation result: ✓ Configured, ⚠️ Not found, or ⚠️ Partially configured | Color-coded badge with icon |
| AC-6 | Advisory warnings are non-blocking (user can still proceed) | Warning shown but "Continue" button remains enabled |
| AC-7 | Link to framework-specific setup guides if validation fails | Show: "Learn how to set up content-collections" with external link |
| AC-8 | Validation runs after framework detection (Story 3.3) | Triggered automatically when framework saved |
| AC-9 | Error handling for file fetch failures (network, permissions) | Show: "Could not validate. Check repository permissions." |
| AC-10 | Skip validation if framework is unknown | If `framework === null`, skip validation step |
| AC-11 | Validation results saved for future reference | Optional: Store in `githubConnections.contentCollectionsValid` boolean |
| AC-12 | Performance: Validation completes in <10 seconds | Multiple file checks may take 3-8 seconds |

## Tasks / Subtasks

- [ ] **Task 1: Create File Existence Helper Action** (AC-1, AC-2, AC-4)
  - [ ] Create `convex/actions/github/checkFileExists.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { v } from "convex/values";
    import { Octokit } from "@octokit/rest";
    import { authComponent } from "../../auth";
    
    export const checkFileExists = action({
      args: {
        repoOwner: v.string(),
        repoName: v.string(),
        filePath: v.string(),
      },
      handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        const connection = await ctx.runQuery(
          async (ctx) => {
            return await ctx.db
              .query("githubConnections")
              .withIndex("by_userId", q => q.eq("userId", user._id))
              .first();
          }
        );
        
        if (!connection) throw new Error("GitHub not connected");
        
        const octokit = new Octokit({ auth: connection.accessToken });
        
        try {
          await octokit.repos.getContent({
            owner: args.repoOwner,
            repo: args.repoName,
            path: args.filePath,
          });
          return { exists: true };
        } catch (error: any) {
          if (error.status === 404) {
            return { exists: false };
          }
          throw new Error(`Failed to check file: ${error.message}`);
        }
      },
    });
    ```
  - [ ] Test helper with existing and non-existing files

- [ ] **Task 2: Create Content-Collections Validation Action** (AC-1 to AC-4, AC-10)
  - [ ] Create `convex/actions/github/validateContentCollections.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { v } from "convex/values";
    import { Octokit } from "@octokit/rest";
    import { internal } from "../_generated/api";
    import { authComponent } from "../../auth";
    
    type Framework = "nextjs" | "astro" | "nuxt" | "tanstack-start";
    
    interface ValidationResult {
      valid: boolean;
      message: string;
      details: string;
      setupGuideUrl: string;
    }
    
    export const validateContentCollections = action({
      args: {
        repoOwner: v.string(),
        repoName: v.string(),
        framework: v.union(
          v.literal("nextjs"),
          v.literal("astro"),
          v.literal("nuxt"),
          v.literal("tanstack-start")
        ),
      },
      handler: async (ctx, args): Promise<ValidationResult> => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        const connection = await ctx.runQuery(
          async (ctx) => {
            return await ctx.db
              .query("githubConnections")
              .withIndex("by_userId", q => q.eq("userId", user._id))
              .first();
          }
        );
        
        if (!connection) throw new Error("GitHub not connected");
        
        const octokit = new Octokit({ auth: connection.accessToken });
        
        try {
          switch (args.framework) {
            case "nextjs":
              return await validateNextJS(octokit, args.repoOwner, args.repoName);
            
            case "astro":
              return await validateAstro(octokit, args.repoOwner, args.repoName);
            
            case "nuxt":
              return await validateNuxt(octokit, args.repoOwner, args.repoName);
            
            case "tanstack-start":
              return await validateTanStackStart(octokit, args.repoOwner, args.repoName);
            
            default:
              return {
                valid: false,
                message: "Unknown framework",
                details: "Cannot validate content-collections for unknown framework",
                setupGuideUrl: "",
              };
          }
        } catch (error: any) {
          return {
            valid: false,
            message: "Validation failed",
            details: error.message || "Could not validate. Check repository permissions.",
            setupGuideUrl: "",
          };
        }
      },
    });
    
    // Next.js validation: Check for contentlayer.config.ts OR content-collections.ts
    async function validateNextJS(
      octokit: Octokit,
      owner: string,
      repo: string
    ): Promise<ValidationResult> {
      const hasContentlayer = await fileExists(octokit, owner, repo, "contentlayer.config.ts");
      const hasCC = await fileExists(octokit, owner, repo, "content-collections.ts");
      
      if (hasContentlayer || hasCC) {
        return {
          valid: true,
          message: "✓ Content-collections configured",
          details: hasContentlayer ? "Using Contentlayer" : "Using content-collections",
          setupGuideUrl: "",
        };
      } else {
        return {
          valid: false,
          message: "⚠️ Content-collections not found",
          details: "Neither contentlayer.config.ts nor content-collections.ts found",
          setupGuideUrl: "https://contentlayer.dev/docs/getting-started",
        };
      }
    }
    
    // Astro validation: Check for src/content/config.ts
    async function validateAstro(
      octokit: Octokit,
      owner: string,
      repo: string
    ): Promise<ValidationResult> {
      const hasConfig = await fileExists(octokit, owner, repo, "src/content/config.ts");
      
      if (hasConfig) {
        return {
          valid: true,
          message: "✓ Content Collections configured",
          details: "src/content/config.ts found",
          setupGuideUrl: "",
        };
      } else {
        return {
          valid: false,
          message: "⚠️ Content Collections not found",
          details: "src/content/config.ts is missing",
          setupGuideUrl: "https://docs.astro.build/en/guides/content-collections/",
        };
      }
    }
    
    // Nuxt validation: Check nuxt.config.ts has @nuxt/content
    async function validateNuxt(
      octokit: Octokit,
      owner: string,
      repo: string
    ): Promise<ValidationResult> {
      try {
        const { data } = await octokit.repos.getContent({
          owner,
          repo,
          path: "nuxt.config.ts",
        });
        
        if (!("content" in data)) {
          throw new Error("nuxt.config.ts is a directory");
        }
        
        const configContent = Buffer.from(data.content, "base64").toString("utf-8");
        const hasContentModule = configContent.includes("@nuxt/content");
        
        if (hasContentModule) {
          return {
            valid: true,
            message: "✓ Nuxt Content configured",
            details: "@nuxt/content found in nuxt.config.ts",
            setupGuideUrl: "",
          };
        } else {
          return {
            valid: false,
            message: "⚠️ Nuxt Content not configured",
            details: "@nuxt/content not found in nuxt.config.ts modules",
            setupGuideUrl: "https://content.nuxt.com/get-started/installation",
          };
        }
      } catch (error: any) {
        if (error.status === 404) {
          return {
            valid: false,
            message: "⚠️ nuxt.config.ts not found",
            details: "Configuration file missing",
            setupGuideUrl: "https://nuxt.com/docs/getting-started/configuration",
          };
        }
        throw error;
      }
    }
    
    // TanStack Start validation: Similar to Next.js
    async function validateTanStackStart(
      octokit: Octokit,
      owner: string,
      repo: string
    ): Promise<ValidationResult> {
      const hasCC = await fileExists(octokit, owner, repo, "content-collections.ts");
      
      if (hasCC) {
        return {
          valid: true,
          message: "✓ Content-collections configured",
          details: "content-collections.ts found",
          setupGuideUrl: "",
        };
      } else {
        return {
          valid: false,
          message: "⚠️ Content-collections not found",
          details: "content-collections.ts is missing (optional)",
          setupGuideUrl: "https://www.content-collections.dev/",
        };
      }
    }
    
    // Helper: Check if file exists
    async function fileExists(
      octokit: Octokit,
      owner: string,
      repo: string,
      path: string
    ): Promise<boolean> {
      try {
        await octokit.repos.getContent({ owner, repo, path });
        return true;
      } catch (error: any) {
        if (error.status === 404) return false;
        throw error;
      }
    }
    ```
  - [ ] Test validation with all 4 frameworks

- [ ] **Task 3: Create Validation UI Component** (AC-5, AC-6, AC-7)
  - [ ] Create `src/components/github/ContentCollectionsValidator.tsx`:
    ```typescript
    import { useState, useEffect } from "react";
    import { useAction } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
    import { Button } from "~/components/ui/button";
    import { Badge } from "~/components/ui/badge";
    import { Loader2, Check, AlertTriangle, ExternalLink } from "lucide-react";
    
    interface ContentCollectionsValidatorProps {
      repoOwner: string;
      repoName: string;
      framework: string;
    }
    
    export function ContentCollectionsValidator({
      repoOwner,
      repoName,
      framework,
    }: ContentCollectionsValidatorProps) {
      const [validating, setValidating] = useState(false);
      const [result, setResult] = useState<any>(null);
      
      const validateCC = useAction(api.actions.github.validateContentCollections);
      
      useEffect(() => {
        if (!repoOwner || !repoName || !framework) return;
        
        (async () => {
          setValidating(true);
          try {
            const validationResult = await validateCC({
              repoOwner,
              repoName,
              framework: framework as any,
            });
            setResult(validationResult);
          } catch (error: any) {
            setResult({
              valid: false,
              message: "⚠️ Validation failed",
              details: error.message || "Could not validate",
              setupGuideUrl: "",
            });
          } finally {
            setValidating(false);
          }
        })();
      }, [repoOwner, repoName, framework, validateCC]);
      
      if (validating) {
        return (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertTitle>Validating Content-Collections Setup</AlertTitle>
            <AlertDescription>
              Checking repository configuration...
            </AlertDescription>
          </Alert>
        );
      }
      
      if (!result) return null;
      
      const isValid = result.valid;
      const variant = isValid ? "default" : "warning";
      const bgColor = isValid ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200";
      const textColor = isValid ? "text-green-900" : "text-orange-900";
      
      return (
        <Alert className={bgColor}>
          {isValid ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          )}
          <AlertTitle className={textColor}>{result.message}</AlertTitle>
          <AlertDescription className="space-y-2">
            <p className="text-sm">{result.details}</p>
            
            {!isValid && result.setupGuideUrl && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="gap-2"
              >
                <a href={result.setupGuideUrl} target="_blank" rel="noopener noreferrer">
                  Setup Guide
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            )}
            
            {!isValid && (
              <p className="text-xs text-muted-foreground">
                Note: This is advisory only. You can still publish blogs.
              </p>
            )}
          </AlertDescription>
        </Alert>
      );
    }
    ```
  - [ ] Verify component renders in both valid/invalid states

- [ ] **Task 4: Integrate Validator into Repository Selection** (AC-8)
  - [ ] Update `src/components/github/RepositorySelectionModal.tsx`:
    ```typescript
    import { ContentCollectionsValidator } from "./ContentCollectionsValidator";
    
    // Add after FrameworkDetector:
    {detectedFramework && (
      <div className="space-y-2">
        <Label>Content-Collections Validation</Label>
        <ContentCollectionsValidator
          repoOwner={repos.find(r => r.fullName === selectedRepo)?.owner || ""}
          repoName={repos.find(r => r.fullName === selectedRepo)?.name || ""}
          framework={detectedFramework}
        />
      </div>
    )}
    ```
  - [ ] Test: Framework detected → validation runs automatically

- [ ] **Task 5: Test All Framework Validation Patterns** (AC-1 to AC-4)
  - [ ] **Next.js repos**:
    - [ ] Has `contentlayer.config.ts` → ✓ Configured
    - [ ] Has `content-collections.ts` → ✓ Configured
    - [ ] Has neither → ⚠️ Not found + setup link
  - [ ] **Astro repos**:
    - [ ] Has `src/content/config.ts` → ✓ Configured
    - [ ] Missing config → ⚠️ Not found + setup link
  - [ ] **Nuxt repos**:
    - [ ] `nuxt.config.ts` has `@nuxt/content` → ✓ Configured
    - [ ] Missing module → ⚠️ Not configured + setup link
    - [ ] No `nuxt.config.ts` → ⚠️ Config missing
  - [ ] **TanStack Start repos**:
    - [ ] Has `content-collections.ts` → ✓ Configured
    - [ ] Missing → ⚠️ Not found + setup link

- [ ] **Task 6: Test Non-Blocking Behavior** (AC-6)
  - [ ] Validation fails (⚠️ Not found)
  - [ ] "Save Selection" button remains enabled
  - [ ] User can proceed to save connection
  - [ ] Advisory message visible but dismissable

- [ ] **Task 7: Test Setup Guide Links** (AC-7)
  - [ ] Click "Setup Guide" button
  - [ ] Opens external documentation in new tab
  - [ ] Links correct for each framework:
    - Next.js → contentlayer.dev
    - Astro → docs.astro.build/content-collections
    - Nuxt → content.nuxt.com
    - TanStack Start → content-collections.dev

- [ ] **Task 8: Test Error Scenarios** (AC-9)
  - [ ] Network failure during validation → Error message shown
  - [ ] Rate limit exceeded → Error + retry suggestion
  - [ ] Invalid token → "Check repository permissions"
  - [ ] Private repo without access → 404 error handled

- [ ] **Task 9: Optional - Save Validation Results** (AC-11)
  - [ ] Add field to schema (optional):
    ```typescript
    contentCollectionsValid: v.optional(v.boolean()),
    ```
  - [ ] Update `updateConnection` mutation to save validation result
  - [ ] Use for quick checks in Story 3.8 (pre-publish validation)

- [ ] **Task 10: Performance Testing** (AC-12)
  - [ ] Measure validation time for each framework
  - [ ] Target: <10 seconds (multiple file checks)
  - [ ] Optimize: Parallel file checks using `Promise.all()`

## Dev Notes

### Architecture Context

**Story 3.4 validates content-collections setup**, providing advisory feedback without blocking users. This story:

- **Framework-specific validation**: Different checks for Next.js, Astro, Nuxt, TanStack Start
- **Non-blocking warnings**: Users can proceed even if validation fails
- **Setup guidance**: Links to official docs for configuration help
- **Publishing preparation**: Ensures blogs land in correct directories (Epic 7)

**Key Pattern: Advisory Validation**

Unlike critical errors (e.g., no GitHub token), content-collections validation is **advisory only**:
- ✓ Configured → Green badge, user confidence increased
- ⚠️ Not found → Orange warning, show setup guide, allow continuation
- ❌ Critical errors (token expired, no permissions) → Block and require fix

**Validation Flow**:
```
Story 3.3: Framework detected (e.g., "nextjs")
Story 3.4: Validate content-collections for Next.js
         → Check contentlayer.config.ts OR content-collections.ts
         → Show ✓ or ⚠️ result
Story 3.5: Display validation badge in connection status
Story 3.8: Re-validate before publish (ensure still valid)
```

[Source: docs/architecture.md#Pattern-3-Multi-Framework-Validation]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 3.1: GitHub OAuth (access token)
- Story 3.2: Repository selection (repo details)
- Story 3.3: Framework detection (framework field populated)

**Package Dependencies**:
- `@octokit/rest` (installed in Story 3.2)
- `shadcn/ui`: `alert`, `badge`, `button`

**External Dependencies**:
- GitHub API access
- Repository must be accessible (public or user has permission)

### Project Structure Alignment

**New Files Created**:
```
convex/
└── actions/
    └── github/
        ├── checkFileExists.ts                  # Generic file existence checker
        └── validateContentCollections.ts      # Framework-specific validation

src/
└── components/
    └── github/
        └── ContentCollectionsValidator.tsx    # Validation UI
```

**Modified Files**:
- `convex/schema.ts` (optional: add `contentCollectionsValid` field)
- `src/components/github/RepositorySelectionModal.tsx` (add validator component)

### Technical Implementation Notes

1. **Framework-Specific Validation Rules**

   | Framework | Configuration Check | File Path | Required? |
   |-----------|-------------------|-----------|-----------|
   | Next.js | Contentlayer OR content-collections | `contentlayer.config.ts` OR `content-collections.ts` | Advisory |
   | Astro | Content Collections config | `src/content/config.ts` | Advisory |
   | Nuxt | @nuxt/content module | `@nuxt/content` in `nuxt.config.ts` | Advisory |
   | TanStack Start | content-collections | `content-collections.ts` | Advisory |

2. **Parallel File Checks (Performance Optimization)**

   For frameworks with multiple valid configs (Next.js):
   ```typescript
   const [hasContentlayer, hasCC] = await Promise.all([
     fileExists(octokit, owner, repo, "contentlayer.config.ts"),
     fileExists(octokit, owner, repo, "content-collections.ts"),
   ]);
   ```
   
   Reduces validation time from 4s → 2s.

3. **Advisory vs Blocking Errors**

   ```typescript
   // Advisory (show warning, allow continue):
   - Content-collections not found
   - Partial configuration
   - Unknown setup pattern
   
   // Blocking (prevent continue):
   - Invalid GitHub token (Story 3.7)
   - No repository access
   - Network completely offline
   ```

4. **Setup Guide URLs**

   Always link to official, stable documentation:
   - **Next.js**: https://contentlayer.dev/docs/getting-started
   - **Astro**: https://docs.astro.build/en/guides/content-collections/
   - **Nuxt**: https://content.nuxt.com/get-started/installation
   - **TanStack Start**: https://www.content-collections.dev/

5. **Future Enhancement: Path Detection**

   Epic 7 (publishing) will need to know where to place blogs:
   ```typescript
   // Story 3.4 could optionally detect:
   - Next.js: content/blog/*.mdx OR posts/*.mdx
   - Astro: src/content/blog/*.mdx
   - Nuxt: content/blog/*.md
   - TanStack Start: content/blog/*.mdx
   
   // Store in githubConnections.contentPath (future field)
   ```

6. **Error Handling Strategy**

   | Error | User Message | Action |
   |-------|--------------|--------|
   | File not found (404) | "⚠️ Not found" | Show setup guide |
   | Network error | "Could not validate" | Retry button |
   | Invalid token (401) | "Check permissions" | Reconnect GitHub |
   | Rate limit (403) | "Try again later" | Show countdown |

### Testing Checklist

**Manual Testing Steps**:
- [ ] Complete Story 3.3 (framework detected)
- [ ] Validation runs automatically after framework detection
- [ ] "Validating..." loading state shown
- [ ] For configured repos: "✓ Configured" green badge
- [ ] For unconfigured repos: "⚠️ Not found" orange warning
- [ ] Setup guide link visible for unconfigured repos
- [ ] Click "Setup Guide" → Opens correct documentation
- [ ] "Save Selection" button remains enabled (non-blocking)
- [ ] User can complete repository selection despite warning

**Framework-Specific Tests**:
- [ ] **Next.js**:
  - Repo with `contentlayer.config.ts` → Valid
  - Repo with `content-collections.ts` → Valid
  - Repo with neither → Invalid + guide link
- [ ] **Astro**:
  - Repo with `src/content/config.ts` → Valid
  - Repo without → Invalid + guide link
- [ ] **Nuxt**:
  - `nuxt.config.ts` has `@nuxt/content` → Valid
  - Missing module → Invalid + guide link
  - No config file → Invalid + guide link
- [ ] **TanStack Start**:
  - Repo with `content-collections.ts` → Valid
  - Repo without → Invalid + guide link

**Error Scenarios**:
- [ ] Network failure → "Could not validate" message
- [ ] Invalid GitHub token → Permission error
- [ ] Rate limit exceeded → Retry suggestion
- [ ] Private repo without access → Handled gracefully

**Performance**:
- [ ] Validation completes in <10 seconds
- [ ] Multiple file checks parallelized (Next.js)
- [ ] No UI blocking during validation

### Common Issues & Troubleshooting

**Issue**: Validation always shows "⚠️ Not found" despite correct setup
- **Cause**: File path incorrect (case sensitivity, wrong directory)
- **Solution**: Log GitHub API response, verify exact path in repo

**Issue**: "Validation failed" error for all frameworks
- **Cause**: Invalid access token or expired token
- **Solution**: Clear connection, reconnect via Story 3.1

**Issue**: Setup guide links don't open
- **Cause**: `asChild` prop missing on Button component
- **Solution**: Use `<Button asChild><a href="..." /></Button>` pattern

**Issue**: Validation takes >20 seconds
- **Cause**: Sequential file checks instead of parallel
- **Solution**: Use `Promise.all()` for multiple checks

**Issue**: User confused why they can proceed despite warning
- **Cause**: Advisory vs blocking error unclear
- **Solution**: Add explanatory text: "This is advisory only. You can still publish."

**Issue**: Nuxt validation fails for valid setup
- **Cause**: `@nuxt/content` check too strict (checks exact string match)
- **Solution**: Use regex: `/['"]@nuxt\/content['"]/` to handle quotes

### References

- [Architecture: Pattern 3 - Multi-Framework Validation](../architecture.md#Pattern-3)
- [Story 3.3: Framework Auto-Detection](./3-3-framework-auto-detection.md)
- [Story 3.8: Pre-Publish Repository Validation](./3-8-pre-publish-repository-validation.md) (reuses validation)
- [Contentlayer Docs](https://contentlayer.dev/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Nuxt Content](https://content.nuxt.com/)
- [content-collections Library](https://www.content-collections.dev/)

### Learnings from Previous Stories

**From Story 3.3 (Framework Detection)**:

Key patterns to reuse:
- ✅ Octokit `getContent` for file fetching
- ✅ Base64 decoding: `Buffer.from(data.content, "base64").toString()`
- ✅ Error handling: Map 404 → "Not found", 403 → "Rate limit"

**From Story 3.2 (Repository Selection)**:

Key patterns to reuse:
- ✅ Auto-trigger validation after framework detection
- ✅ Non-blocking UI: Show warnings but allow continuation

**Key Takeaway**: Story 3.4 establishes validation patterns reused in Story 3.8 (pre-publish checks). Advisory warnings improve user confidence without being gatekeepers.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-4-content-collections-configuration-validation.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 6-8 hours (large story - multiple framework validations)
- Dependencies: Stories 3.1, 3.2, 3.3 complete

**Critical for DEV**:
- Test with real repos for all 4 frameworks
- Parallel file checks for performance (Promise.all)
- Ensure non-blocking (warnings don't prevent save)

### File List

**NEW (Planned)**:
- `convex/actions/github/checkFileExists.ts`
- `convex/actions/github/validateContentCollections.ts`
- `src/components/github/ContentCollectionsValidator.tsx`

**MODIFIED (Planned)**:
- `convex/schema.ts` (optional: add `contentCollectionsValid` boolean)
- `src/components/github/RepositorySelectionModal.tsx` (integrate validator)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
