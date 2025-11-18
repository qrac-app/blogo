# Story 3.3: Framework Auto-Detection

Status: ready-for-dev

## Story

As a **user**,  
I want **blogo to automatically detect my repository's framework (Next.js, Astro, Nuxt, or Tanstack Start)**,  
so that **blogs publish to the correct content directory without manual configuration**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Fetch `package.json` from selected repository via GitHub API | Octokit `getContent` called with path "package.json" |
| AC-2 | Parse dependencies to detect Next.js (check for `next` dependency) | If `dependencies.next` OR `devDependencies.next` exists → framework = "nextjs" |
| AC-3 | Parse dependencies to detect Astro (check for `astro` dependency) | If `dependencies.astro` OR `devDependencies.astro` exists → framework = "astro" |
| AC-4 | Parse dependencies to detect Nuxt (check for `nuxt` dependency) | If `dependencies.nuxt` OR `devDependencies.nuxt` exists → framework = "nuxt" |
| AC-5 | Parse dependencies to detect TanStack Start (check for `@tanstack/start` dependency) | If `dependencies["@tanstack/start"]` exists → framework = "tanstack-start" |
| AC-6 | Display detected framework with confidence indicator | Show: "✓ Next.js detected" with green checkmark |
| AC-7 | Save detected framework to `githubConnections.framework` | Update connection record via mutation |
| AC-8 | Handle "unknown framework" scenario (no matching dependencies) | Framework = null, show: "⚠️ Unknown framework. Manual setup required." |
| AC-9 | Manual override option if detection fails or is incorrect | Dropdown to manually select: Next.js, Astro, Nuxt, TanStack Start |
| AC-10 | Error handling for missing `package.json` | Show: "package.json not found. Is this a valid blog repository?" |
| AC-11 | Error handling for invalid JSON in `package.json` | Show: "Invalid package.json format" |
| AC-12 | Detection completes in <5 seconds | Performance benchmark: GitHub API + parsing |

## Tasks / Subtasks

- [ ] **Task 1: Update Schema to Support TanStack Start** (AC-5)
  - [ ] Update `convex/schema.ts`:
    ```typescript
    framework: v.union(
      v.literal("nextjs"),
      v.literal("astro"),
      v.literal("nuxt"),
      v.literal("tanstack-start") // NEW
    ),
    ```
  - [ ] Run `npx convex dev` to sync schema changes

- [ ] **Task 2: Create Framework Detection Action** (AC-1 to AC-5)
  - [ ] Create `convex/actions/github/detectFramework.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { v } from "convex/values";
    import { Octokit } from "@octokit/rest";
    import { authComponent } from "../../auth";
    
    type Framework = "nextjs" | "astro" | "nuxt" | "tanstack-start";
    
    export const detectFramework = action({
      args: { 
        repoOwner: v.string(), 
        repoName: v.string() 
      },
      handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Get GitHub connection
        const connection = await ctx.runQuery(
          async (ctx) => {
            return await ctx.db
              .query("githubConnections")
              .withIndex("by_userId", q => q.eq("userId", user._id))
              .first();
          }
        );
        
        if (!connection) {
          throw new Error("GitHub not connected");
        }
        
        const octokit = new Octokit({ auth: connection.accessToken });
        
        try {
          // 1. Fetch package.json
          const { data } = await octokit.repos.getContent({
            owner: args.repoOwner,
            repo: args.repoName,
            path: "package.json",
          });
          
          // 2. Decode base64 content
          if (!("content" in data)) {
            return { 
              framework: null, 
              error: "package.json is a directory (unexpected)" 
            };
          }
          
          const packageJsonContent = Buffer.from(
            data.content, 
            "base64"
          ).toString("utf-8");
          
          // 3. Parse JSON
          let packageJson: any;
          try {
            packageJson = JSON.parse(packageJsonContent);
          } catch (parseError) {
            return { 
              framework: null, 
              error: "Invalid package.json format" 
            };
          }
          
          // 4. Detect framework from dependencies
          const deps = { 
            ...packageJson.dependencies, 
            ...packageJson.devDependencies 
          };
          
          let framework: Framework | null = null;
          
          if (deps["@tanstack/start"]) {
            framework = "tanstack-start";
          } else if (deps.next) {
            framework = "nextjs";
          } else if (deps.astro) {
            framework = "astro";
          } else if (deps.nuxt) {
            framework = "nuxt";
          }
          
          // 5. Return result
          if (!framework) {
            return {
              framework: null,
              error: "Unsupported framework. Supported: Next.js, Astro, Nuxt, TanStack Start",
            };
          }
          
          return { framework, error: null };
          
        } catch (error: any) {
          console.error("Framework detection error:", error);
          
          // Handle specific GitHub API errors
          if (error.status === 404) {
            return {
              framework: null,
              error: "package.json not found. Is this a valid blog repository?",
            };
          } else if (error.status === 403) {
            return {
              framework: null,
              error: "Rate limit exceeded. Try again later.",
            };
          } else {
            return {
              framework: null,
              error: "Failed to detect framework. Please select manually.",
            };
          }
        }
      },
    });
    ```
  - [ ] Test action with different repo types (Next.js, Astro, Nuxt, TanStack Start)

- [ ] **Task 3: Create Manual Override Mutation** (AC-9)
  - [ ] Update `convex/mutations/github.ts`:
    ```typescript
    export const setFrameworkManually = mutation({
      args: {
        framework: v.union(
          v.literal("nextjs"),
          v.literal("astro"),
          v.literal("nuxt"),
          v.literal("tanstack-start")
        ),
      },
      handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        const connection = await ctx.db
          .query("githubConnections")
          .withIndex("by_userId", q => q.eq("userId", user._id))
          .first();
        
        if (!connection) {
          throw new Error("No GitHub connection found");
        }
        
        await ctx.db.patch(connection._id, {
          framework: args.framework,
        });
        
        return { success: true };
      },
    });
    ```
  - [ ] Verify mutation updates framework field

- [ ] **Task 4: Create Framework Display Component** (AC-6, AC-8, AC-9)
  - [ ] Create `src/components/github/FrameworkDetector.tsx`:
    ```typescript
    import { useState, useEffect } from "react";
    import { useAction, useMutation } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
    import { Button } from "~/components/ui/button";
    import { Badge } from "~/components/ui/badge";
    import { Loader2, Check, AlertTriangle } from "lucide-react";
    import { toast } from "sonner";
    
    interface FrameworkDetectorProps {
      repoOwner: string;
      repoName: string;
      onDetected?: (framework: string) => void;
    }
    
    const FRAMEWORK_LABELS = {
      "nextjs": "Next.js",
      "astro": "Astro",
      "nuxt": "Nuxt",
      "tanstack-start": "TanStack Start",
    };
    
    export function FrameworkDetector({ 
      repoOwner, 
      repoName, 
      onDetected 
    }: FrameworkDetectorProps) {
      const [detecting, setDetecting] = useState(false);
      const [detectedFramework, setDetectedFramework] = useState<string | null>(null);
      const [error, setError] = useState<string | null>(null);
      const [manualOverride, setManualOverride] = useState(false);
      const [selectedFramework, setSelectedFramework] = useState<string>("");
      
      const detectFramework = useAction(api.actions.github.detectFramework);
      const setFrameworkManually = useMutation(api.mutations.github.setFrameworkManually);
      
      useEffect(() => {
        // Auto-detect framework on mount
        (async () => {
          if (!repoOwner || !repoName) return;
          
          setDetecting(true);
          try {
            const result = await detectFramework({ repoOwner, repoName });
            
            if (result.framework) {
              setDetectedFramework(result.framework);
              setError(null);
              onDetected?.(result.framework);
            } else {
              setError(result.error || "Unknown framework");
              setDetectedFramework(null);
            }
          } catch (err: any) {
            setError(err.message || "Detection failed");
          } finally {
            setDetecting(false);
          }
        })();
      }, [repoOwner, repoName, detectFramework, onDetected]);
      
      const handleManualSave = async () => {
        if (!selectedFramework) {
          toast.error("Please select a framework");
          return;
        }
        
        try {
          await setFrameworkManually({ 
            framework: selectedFramework as any 
          });
          setDetectedFramework(selectedFramework);
          setManualOverride(false);
          setError(null);
          toast.success(`Framework set to ${FRAMEWORK_LABELS[selectedFramework]}`);
          onDetected?.(selectedFramework);
        } catch (err: any) {
          toast.error(err.message || "Failed to save framework");
        }
      };
      
      // Loading state
      if (detecting) {
        return (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertTitle>Detecting Framework</AlertTitle>
            <AlertDescription>
              Analyzing package.json dependencies...
            </AlertDescription>
          </Alert>
        );
      }
      
      // Success state (framework detected)
      if (detectedFramework && !manualOverride) {
        return (
          <Alert className="border-green-200 bg-green-50">
            <Check className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-900">Framework Detected</AlertTitle>
            <AlertDescription className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-white">
                  {FRAMEWORK_LABELS[detectedFramework]}
                </Badge>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setManualOverride(true)}
              >
                Change Framework
              </Button>
            </AlertDescription>
          </Alert>
        );
      }
      
      // Error state (detection failed) or manual override
      return (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-900">Framework Selection Required</AlertTitle>
          <AlertDescription className="space-y-3">
            {error && <p className="text-sm text-orange-800">{error}</p>}
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Framework:</label>
              <Select value={selectedFramework} onValueChange={setSelectedFramework}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Choose framework..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nextjs">Next.js</SelectItem>
                  <SelectItem value="astro">Astro</SelectItem>
                  <SelectItem value="nuxt">Nuxt</SelectItem>
                  <SelectItem value="tanstack-start">TanStack Start</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={handleManualSave} size="sm">
              Save Framework
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
    ```
  - [ ] Verify component renders in all 3 states: loading, success, error

- [ ] **Task 5: Integrate Detector into Repository Selection** (AC-7)
  - [ ] Update `src/components/github/RepositorySelectionModal.tsx`:
    ```typescript
    import { FrameworkDetector } from "./FrameworkDetector";
    
    // Add state for detected framework
    const [detectedFramework, setDetectedFramework] = useState<string | null>(null);
    
    // Add after branch selection in modal:
    {selectedRepo && (
      <div className="space-y-2">
        <Label>Framework Detection</Label>
        <FrameworkDetector
          repoOwner={repos.find(r => r.fullName === selectedRepo)?.owner || ""}
          repoName={repos.find(r => r.fullName === selectedRepo)?.name || ""}
          onDetected={(framework) => setDetectedFramework(framework)}
        />
      </div>
    )}
    
    // Update handleSave to use detected framework:
    await updateConnection({
      repoOwner: repo.owner,
      repoName: repo.name,
      branch: selectedBranch,
      framework: detectedFramework, // Use detected value
    });
    ```
  - [ ] Test: Select repo → framework auto-detected → connection saved

- [ ] **Task 6: Test Framework Detection** (AC-2 to AC-5)
  - [ ] Test Next.js repo: `package.json` has `"next": "^14.0.0"` → detects "nextjs"
  - [ ] Test Astro repo: `package.json` has `"astro": "^4.0.0"` → detects "astro"
  - [ ] Test Nuxt repo: `package.json` has `"nuxt": "^3.0.0"` → detects "nuxt"
  - [ ] Test TanStack Start repo: `package.json` has `"@tanstack/start": "^1.0.0"` → detects "tanstack-start"
  - [ ] Test unknown framework: `package.json` has only `"react": "^18.0.0"` → shows manual selector

- [ ] **Task 7: Test Error Scenarios** (AC-10, AC-11)
  - [ ] Test missing `package.json`: Delete file from repo → error: "package.json not found"
  - [ ] Test invalid JSON: Corrupt `package.json` → error: "Invalid package.json format"
  - [ ] Test empty `package.json`: `{}` → error: "Unsupported framework"

- [ ] **Task 8: Test Manual Override** (AC-9)
  - [ ] Detection fails → manual selector shown
  - [ ] Select "Next.js" → click "Save Framework"
  - [ ] Framework saved to connection
  - [ ] Success state shown: "✓ Next.js"
  - [ ] Click "Change Framework" → manual selector shown again
  - [ ] Change to "Astro" → saved successfully

- [ ] **Task 9: Performance Testing** (AC-12)
  - [ ] Measure time from detection start to result
  - [ ] Target: <5 seconds (GitHub API latency ~1-2s + parsing ~10ms)
  - [ ] If slow: Add timeout + fallback to manual selection

- [ ] **Task 10: Add Framework-Specific Icons/Badges** (AC-6)
  - [ ] Install framework logos or use text badges
  - [ ] Show framework icon next to name in success state
  - [ ] Optional: Add framework colors (Next.js black, Astro purple, Nuxt green, TanStack teal)

## Dev Notes

### Architecture Context

**Story 3.3 implements framework detection**, a critical step for multi-framework support. This story:

- **Fetches `package.json`** from GitHub via Octokit
- **Parses dependencies** to identify framework (Next.js, Astro, Nuxt, TanStack Start)
- **Saves framework** to `githubConnections` for publishing logic
- **Provides manual override** when auto-detection fails

**Key Pattern: Dependency-Based Detection**

Framework detection relies on checking `package.json` dependencies:

```javascript
dependencies || devDependencies contains:
- "@tanstack/start" → TanStack Start (priority 1 - most specific)
- "next" → Next.js
- "astro" → Astro
- "nuxt" → Nuxt
```

**Priority order** (most specific first):
1. TanStack Start (check `@tanstack/start`)
2. Next.js (check `next`)
3. Astro (check `astro`)
4. Nuxt (check `nuxt`)

**Detection Flow**:
```
Story 3.2: User selects repository
Story 3.3: Fetch package.json → Parse → Detect framework → Save
Story 3.4: Validate content-collections based on framework
Story 3.5: Display framework + repo in connection status
```

[Source: docs/architecture.md#Pattern-3-Multi-Framework-Validation]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 3.1: GitHub OAuth (access token available)
- Story 3.2: Repository Selection (repo owner/name known)

**Package Dependencies**:
- `@octokit/rest` (installed in Story 3.2)
- `shadcn/ui` components: `alert`, `select`, `badge`

**External Dependencies**:
- GitHub API access (valid token required)
- Repository must have `package.json` at root

### Project Structure Alignment

**New Files Created**:
```
convex/
└── actions/
    └── github/
        └── detectFramework.ts       # Framework detection logic

src/
└── components/
    └── github/
        └── FrameworkDetector.tsx    # UI for detection + manual override
```

**Modified Files**:
- `convex/schema.ts` - Added "tanstack-start" to framework union
- `convex/mutations/github.ts` - Added `setFrameworkManually` mutation
- `src/components/github/RepositorySelectionModal.tsx` - Integrated detector

### Technical Implementation Notes

1. **Why TanStack Start Gets Priority?**
   
   TanStack Start is built on React/Vite, so repos might have both:
   ```json
   {
     "dependencies": {
       "@tanstack/start": "^1.0.0",
       "react": "^18.0.0"
     }
   }
   ```
   
   Check `@tanstack/start` first before falling back to generic React detection.

2. **Base64 Decoding**
   
   GitHub API returns file content as base64-encoded string:
   ```typescript
   const content = Buffer.from(data.content, "base64").toString("utf-8");
   ```
   
   This is necessary for all file fetches via Octokit.

3. **Error Handling Strategy**
   
   | Error | Cause | User Action |
   |-------|-------|-------------|
   | 404 | No `package.json` | Show manual selector + help text |
   | Parse error | Invalid JSON | Show error + manual selector |
   | No framework | Unsupported | Show manual selector with 4 options |
   | 403 | Rate limit | Retry button with countdown |

4. **Manual Override vs Auto-Detection**
   
   - **Auto-detection runs first** (fast path for 95% of cases)
   - **Manual override** if:
     - Detection fails (no package.json)
     - Unsupported framework
     - User wants to change detected framework
   - **Manual selection persists** (saved to `githubConnections.framework`)

5. **Performance Optimization**
   
   - Detection happens **once per repo selection**
   - Result cached in `githubConnections` table
   - No re-detection on page reload (unless user changes repo)

6. **Future Framework Support**
   
   To add new framework (e.g., SvelteKit):
   1. Update schema: Add `v.literal("sveltekit")` to union
   2. Update detection logic: `if (deps["@sveltejs/kit"]) framework = "sveltekit"`
   3. Update `FRAMEWORK_LABELS` in component
   4. Update Story 3.4 validation logic for SvelteKit content-collections

### Testing Checklist

**Manual Testing Steps**:
- [ ] Complete Story 3.2 (repository selected)
- [ ] Framework detector appears automatically
- [ ] "Detecting Framework..." loading state shown
- [ ] For Next.js repo: "✓ Next.js detected" with green badge
- [ ] For Astro repo: "✓ Astro detected" with green badge
- [ ] For Nuxt repo: "✓ Nuxt detected" with green badge
- [ ] For TanStack Start repo: "✓ TanStack Start detected" with green badge
- [ ] For unknown framework: Manual selector shown
- [ ] Select "Next.js" manually → "Save Framework" → Success toast
- [ ] Framework saved to Convex `githubConnections.framework`
- [ ] Click "Change Framework" → Manual selector appears
- [ ] Change to different framework → Saved successfully

**Edge Cases**:
- [ ] Repo without `package.json` → Error + manual selector
- [ ] Repo with empty `package.json` → Manual selector
- [ ] Repo with invalid JSON → Error message shown
- [ ] Repo with multiple frameworks (e.g., Next.js + Astro monorepo) → Detects first match
- [ ] Network error during detection → Retry button

**Performance Testing**:
- [ ] Detection completes in <5 seconds
- [ ] Network latency simulated → Timeout after 10 seconds
- [ ] Large `package.json` (1000+ dependencies) → Still fast (<5s)

### Common Issues & Troubleshooting

**Issue**: "package.json is a directory (unexpected)" error
- **Cause**: GitHub API returned directory object instead of file
- **Solution**: Repository might have nested structure, update detection to check `content/package.json` or similar

**Issue**: Detection always returns "Unknown framework"
- **Cause**: Framework dependency in `devDependencies` not being checked
- **Solution**: Verify spread operator includes both: `{ ...deps, ...devDeps }`

**Issue**: TypeScript error on framework union type
- **Cause**: Schema not synced after adding "tanstack-start"
- **Solution**: Run `npx convex dev` to regenerate types

**Issue**: Manual override doesn't persist
- **Cause**: `setFrameworkManually` mutation not updating connection
- **Solution**: Check mutation has `ctx.db.patch()` call, verify connection exists

**Issue**: Detection fails with 403 error
- **Cause**: GitHub rate limit exceeded
- **Solution**: Show countdown timer, implement client-side caching to reduce API calls

**Issue**: Framework detector doesn't appear in modal
- **Cause**: Component not imported or conditional rendering issue
- **Solution**: Check import statement, verify `selectedRepo` state triggers detector render

### References

- [Architecture: Pattern 3 - Multi-Framework Validation](../architecture.md#Pattern-3)
- [Story 3.2: Repository Selection and Detection](./3-2-repository-selection-and-detection.md)
- [Story 3.4: Content-Collections Configuration Validation](./3-4-content-collections-configuration-validation.md) (uses framework field)
- [Octokit: Get Repository Content](https://octokit.github.io/rest.js/v19#repos-get-content)
- [GitHub API: Repository Contents](https://docs.github.com/en/rest/repos/contents#get-repository-content)

### Learnings from Previous Stories

**From Story 3.2 (Repository Selection)**:

Key patterns to reuse:
- ✅ Octokit initialization: `new Octokit({ auth: connection.accessToken })`
- ✅ Error handling: Map GitHub API errors to user messages
- ✅ Action structure: `authComponent.getAuthUser()` → fetch connection → call Octokit

**From Story 1.4 (Database Schema)**:

Key patterns to reuse:
- ✅ Framework field: Union type with specific literals
- ✅ Progressive enhancement: Each story adds more fields to connection record

**Key Takeaway**: Story 3.3 establishes the framework detection pattern used by Stories 3.4, 3.5, and Epic 7 (publishing). Accuracy here is critical for correct blog placement in repositories.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-3-framework-auto-detection.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 4-6 hours (medium story)
- Dependencies: Stories 3.1, 3.2 complete

**Critical for DEV**:
- Schema update must be synced before testing
- Test with real repos (Next.js, Astro, Nuxt, TanStack Start)
- Manual override is critical fallback (don't skip)

### File List

**NEW (Planned)**:
- `convex/actions/github/detectFramework.ts`
- `src/components/github/FrameworkDetector.tsx`

**MODIFIED (Planned)**:
- `convex/schema.ts` (add "tanstack-start" to union)
- `convex/mutations/github.ts` (add `setFrameworkManually`)
- `src/components/github/RepositorySelectionModal.tsx` (integrate detector)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
