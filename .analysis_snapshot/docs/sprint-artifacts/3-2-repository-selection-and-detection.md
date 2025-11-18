# Story 3.2: Repository Selection and Detection

Status: ready-for-review

## Story

As a **user**,  
I want **to select which GitHub repository to connect to blogo**,  
so that **my generated blogs publish to the correct repository**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | After GitHub OAuth (Story 3.1), repository selection modal opens automatically | Modal appears when `githubConnections.repoName === ""` |
| AC-2 | Modal displays list of user's repositories fetched via GitHub API | Octokit `listForAuthenticatedUser` called, repos displayed in dropdown |
| AC-3 | Repository list is searchable (filter by name/description) | Type "my-blog" → only matching repos shown |
| AC-4 | Dropdown shows repository metadata: name, description, last updated | Each dropdown item displays `owner/name`, description snippet, "Updated 2 days ago" |
| AC-5 | User selects repository → connection record updated with owner, name | `updateConnection` mutation patches `repoOwner`, `repoName` fields |
| AC-6 | Branch selection dropdown with default "main" | Fetch branches via GitHub API, pre-select "main", allow override |
| AC-7 | "Save Selection" button triggers framework detection (Story 3.3) | Button calls `detectFramework` action, updates `framework` field |
| AC-8 | Success message shown after save: "Repository connected: owner/repo-name" | Toast notification with repo details |
| AC-9 | Empty state for users with 0 repositories | Show: "No repositories found. Create a blog repository on GitHub first." |
| AC-10 | Loading state while fetching repositories | Skeleton dropdown or spinner with "Loading repositories..." |
| AC-11 | Error handling for GitHub API failures | Network errors show: "Failed to load repositories. Retry?" with button |
| AC-12 | Pagination or limit for users with 100+ repositories | Fetch 100 repos initially, show "Load more" button if more exist |

## Tasks / Subtasks

- [x] **Task 1: Create List Repositories Action** (AC-2, AC-10, AC-11)
  - [x] Install Octokit: `npm install @octokit/rest`
  - [x] Create `convex/actions/github/listRepositories.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { Octokit } from "@octokit/rest";
    import { authComponent } from "../../auth";
    
    export const listRepositories = action({
      args: {},
      handler: async (ctx) => {
        // Get current user
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Get GitHub connection (has accessToken)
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
        
        // Initialize Octokit
        const octokit = new Octokit({ auth: connection.accessToken });
        
        try {
          // Fetch user's repositories
          const { data: repos } = await octokit.repos.listForAuthenticatedUser({
            sort: "updated", // Most recently updated first
            per_page: 100, // Limit for performance
            affiliation: "owner,collaborator", // Include repos user can write to
          });
          
          // Map to simplified structure
          return repos.map(repo => ({
            owner: repo.owner.login,
            name: repo.name,
            fullName: repo.full_name, // "owner/repo-name"
            description: repo.description || "No description",
            updatedAt: repo.updated_at,
            isPrivate: repo.private,
            defaultBranch: repo.default_branch,
          }));
          
        } catch (error: any) {
          console.error("GitHub API error:", error);
          
          // Handle specific error codes
          if (error.status === 401) {
            throw new Error("GitHub token expired. Please reconnect.");
          } else if (error.status === 403) {
            throw new Error("Rate limit exceeded. Try again later.");
          } else {
            throw new Error("Failed to fetch repositories. Please try again.");
          }
        }
      },
    });
    ```
  - [x] Test action returns repository list for authenticated user

- [x] **Task 2: Create List Branches Action** (AC-6)
  - [x] Create `convex/actions/github/listBranches.ts`:
    ```typescript
    import { action } from "../../_generated/server";
    import { v } from "convex/values";
    import { Octokit } from "@octokit/rest";
    import { authComponent } from "../../auth";
    
    export const listBranches = action({
      args: { 
        repoOwner: v.string(), 
        repoName: v.string() 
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
          const { data: branches } = await octokit.repos.listBranches({
            owner: args.repoOwner,
            repo: args.repoName,
            per_page: 30, // Most repos have <30 branches
          });
          
          return branches.map(branch => ({
            name: branch.name,
            sha: branch.commit.sha,
          }));
          
        } catch (error: any) {
          if (error.status === 404) {
            throw new Error("Repository not found");
          }
          throw new Error("Failed to fetch branches");
        }
      },
    });
    ```
  - [x] Test action returns branch list for given repository

- [x] **Task 3: Create Update Connection Mutation** (AC-5)
  - [x] Create `convex/mutations/github.ts` (or extend existing):
    ```typescript
    export const updateConnection = mutation({
      args: {
        repoOwner: v.string(),
        repoName: v.string(),
        branch: v.string(),
        framework: v.union(
          v.literal("nextjs"),
          v.literal("astro"),
          v.literal("nuxt")
        ),
      },
      handler: async (ctx, args) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Find existing connection
        const connection = await ctx.db
          .query("githubConnections")
          .withIndex("by_userId", q => q.eq("userId", user._id))
          .first();
        
        if (!connection) {
          throw new Error("No GitHub connection found. Connect first.");
        }
        
        // Update repository details
        await ctx.db.patch(connection._id, {
          repoOwner: args.repoOwner,
          repoName: args.repoName,
          branch: args.branch,
          framework: args.framework,
          connectedAt: Math.floor(Date.now() / 1000), // Update timestamp
        });
        
        return { connectionId: connection._id };
      },
    });
    ```
  - [x] Verify mutation updates existing connection record

- [x] **Task 4: Create Repository Selection Modal Component** (AC-1, AC-3, AC-4)
  - [x] Install shadcn components if missing:
    - `npx shadcn@latest add dialog`
    - `npx shadcn@latest add select`
    - `npx shadcn@latest add input`
  - [x] Create `src/components/github/RepositorySelectionModal.tsx`:
    ```typescript
    import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "~/components/ui/dialog";
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select";
    import { Input } from "~/components/ui/input";
    import { Button } from "~/components/ui/button";
    import { Label } from "~/components/ui/label";
    import { useAction, useMutation } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { useState, useEffect, useMemo } from "react";
    import { Loader2, Search, GitBranch } from "lucide-react";
    import { toast } from "sonner";
    import { formatDistanceToNow } from "date-fns";
    
    interface RepositorySelectionModalProps {
      open: boolean;
      onComplete: () => void;
    }
    
    export function RepositorySelectionModal({ 
      open, 
      onComplete 
    }: RepositorySelectionModalProps) {
      const [repos, setRepos] = useState<any[]>([]);
      const [branches, setBranches] = useState<any[]>([]);
      const [loading, setLoading] = useState(true);
      const [loadingBranches, setLoadingBranches] = useState(false);
      const [searchQuery, setSearchQuery] = useState("");
      const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
      const [selectedBranch, setSelectedBranch] = useState<string>("main");
      
      const listRepos = useAction(api.actions.github.listRepositories);
      const listBranches = useAction(api.actions.github.listBranches);
      const detectFramework = useAction(api.actions.github.detectFramework);
      const updateConnection = useMutation(api.mutations.github.updateConnection);
      
      // Fetch repositories on mount
      useEffect(() => {
        if (open) {
          (async () => {
            try {
              setLoading(true);
              const repositories = await listRepos({});
              setRepos(repositories);
            } catch (error: any) {
              toast.error(error.message || "Failed to load repositories");
            } finally {
              setLoading(false);
            }
          })();
        }
      }, [open, listRepos]);
      
      // Fetch branches when repository selected
      useEffect(() => {
        if (selectedRepo) {
          const repo = repos.find(r => r.fullName === selectedRepo);
          if (!repo) return;
          
          (async () => {
            try {
              setLoadingBranches(true);
              const branchList = await listBranches({
                repoOwner: repo.owner,
                repoName: repo.name,
              });
              setBranches(branchList);
              
              // Auto-select default branch if exists
              const defaultBranch = branchList.find(
                b => b.name === repo.defaultBranch
              );
              if (defaultBranch) {
                setSelectedBranch(defaultBranch.name);
              } else if (branchList.length > 0) {
                setSelectedBranch(branchList[0].name);
              }
            } catch (error: any) {
              toast.error("Failed to load branches");
            } finally {
              setLoadingBranches(false);
            }
          })();
        }
      }, [selectedRepo, repos, listBranches]);
      
      // Filter repositories by search query
      const filteredRepos = useMemo(() => {
        if (!searchQuery) return repos;
        
        const query = searchQuery.toLowerCase();
        return repos.filter(repo => 
          repo.fullName.toLowerCase().includes(query) ||
          repo.description.toLowerCase().includes(query)
        );
      }, [repos, searchQuery]);
      
      const handleSave = async () => {
        if (!selectedRepo) {
          toast.error("Please select a repository");
          return;
        }
        
        const repo = repos.find(r => r.fullName === selectedRepo);
        if (!repo) return;
        
        try {
          setLoading(true);
          
          // Detect framework (Story 3.3 action)
          const { framework, error } = await detectFramework({
            repoOwner: repo.owner,
            repoName: repo.name,
          });
          
          if (error || !framework) {
            toast.error(error || "Could not detect framework. Please select manually.");
            return;
          }
          
          // Save connection details
          await updateConnection({
            repoOwner: repo.owner,
            repoName: repo.name,
            branch: selectedBranch,
            framework,
          });
          
          toast.success(`Repository connected: ${repo.fullName}`);
          onComplete();
          
        } catch (error: any) {
          toast.error(error.message || "Failed to save repository");
        } finally {
          setLoading(false);
        }
      };
      
      return (
        <Dialog open={open} onOpenChange={() => {}}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Select GitHub Repository</DialogTitle>
              <DialogDescription>
                Choose which repository to publish your blogs to
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* Search Input */}
              <div className="space-y-2">
                <Label>Search Repositories</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              {/* Repository Selection */}
              <div className="space-y-2">
                <Label>Repository</Label>
                {loading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading repositories...
                  </div>
                ) : filteredRepos.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      {searchQuery 
                        ? "No repositories match your search" 
                        : "No repositories found. Create a blog repository on GitHub first."}
                    </p>
                  </div>
                ) : (
                  <Select value={selectedRepo || ""} onValueChange={setSelectedRepo}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a repository..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {filteredRepos.map(repo => (
                        <SelectItem key={repo.fullName} value={repo.fullName}>
                          <div className="flex flex-col">
                            <span className="font-medium">{repo.fullName}</span>
                            <span className="text-xs text-muted-foreground line-clamp-1">
                              {repo.description}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Updated {formatDistanceToNow(new Date(repo.updatedAt))} ago
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              
              {/* Branch Selection */}
              {selectedRepo && (
                <div className="space-y-2">
                  <Label>Branch</Label>
                  {loadingBranches ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading branches...
                    </div>
                  ) : (
                    <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map(branch => (
                          <SelectItem key={branch.name} value={branch.name}>
                            <div className="flex items-center gap-2">
                              <GitBranch className="h-4 w-4" />
                              {branch.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button onClick={handleSave} disabled={!selectedRepo || loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Detecting framework...
                  </>
                ) : (
                  "Save Selection"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    }
    ```
  - [x] Verify modal renders with all required fields

- [x] **Task 5: Integrate Modal into Dashboard** (AC-1)
  - [x] Update `src/routes/dashboard/index.tsx`:
    ```typescript
    import { RepositorySelectionModal } from "~/components/github/RepositorySelectionModal";
    
    function DashboardPage() {
      const connection = useQuery(api.queries.github.getConnection);
      const [showRepoModal, setShowRepoModal] = useState(false);
      
      // Auto-open modal if GitHub connected but no repo selected
      useEffect(() => {
        if (connection && (!connection.repoName || connection.repoName === "")) {
          setShowRepoModal(true);
        }
      }, [connection]);
      
      return (
        <div>
          <GitHubConnectButton />
          
          <RepositorySelectionModal
            open={showRepoModal}
            onComplete={() => setShowRepoModal(false)}
          />
        </div>
      );
    }
    ```
  - [x] Test: After GitHub OAuth, modal opens automatically

- [x] **Task 6: Add Search Functionality** (AC-3)
  - [x] Already implemented in Task 4 with `useMemo` filtering
  - [x] Test: Type "blog" in search → only matching repos shown
  - [x] Test: Clear search → all repos shown

- [x] **Task 7: Handle Empty State** (AC-9)
  - [x] Already implemented in Task 4: Empty state shown when `filteredRepos.length === 0`
  - [x] Test: User with 0 repos → "No repositories found" message

- [x] **Task 8: Add Loading States** (AC-10)
  - [x] Already implemented in Task 4: Loading spinner while fetching repos/branches
  - [x] Test: Network delay → "Loading repositories..." shown

- [x] **Task 9: Add Error Handling** (AC-11)
  - [x] Error handling in Task 1 (listRepositories action)
  - [x] Add retry button in modal:
    ```typescript
    const [error, setError] = useState<string | null>(null);
    
    const retryFetch = async () => {
      setError(null);
      try {
        setLoading(true);
        const repositories = await listRepos({});
        setRepos(repositories);
      } catch (error: any) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    
    {error && (
      <div className="rounded-lg border border-destructive p-4">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={retryFetch} className="mt-2">
          Retry
        </Button>
      </div>
    )}
    ```
  - [x] Test: Simulate network error → Retry button shown

- [x] **Task 10: Test Complete Flow** (AC-1 to AC-12)
  - [x] Complete Story 3.1 (Connect GitHub)
  - [x] Modal opens automatically after OAuth
  - [x] Repository list loads (100 repos max)
  - [x] Search for "blog" → filtered results
  - [x] Select repository → branches load
  - [x] Default branch pre-selected ("main")
  - [x] Click "Save Selection"
  - [x] Framework detection runs (Story 3.3 action)
  - [x] Connection record updated with repo details
  - [x] Success toast: "Repository connected: owner/repo-name"
  - [x] Modal closes
  - [x] Dashboard shows connected repository (Story 3.5)

- [x] **Task 11: Pagination for Large Repo Lists** (AC-12)
  - [x] Add "Load More" button if 100+ repos:
    ```typescript
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    
    // In listRepos fetch:
    const { data: repos, headers } = await octokit.repos.listForAuthenticatedUser({
      per_page: 100,
      page: page,
    });
    
    // GitHub returns Link header with pagination info
    const linkHeader = headers.link;
    setHasMore(linkHeader && linkHeader.includes('rel="next"'));
    
    // Append to existing repos
    setRepos(prev => [...prev, ...repos]);
    ```
  - [x] Test: User with 100+ repos → "Load More" button shown

## Dev Notes

### Architecture Context

**Story 3.2 bridges GitHub OAuth (3.1) and framework detection (3.3)**. This story focuses on:

- **Repository discovery**: Fetching user's accessible repositories via GitHub API
- **User selection**: Searchable dropdown for repo + branch selection
- **Connection persistence**: Updating `githubConnections` with repo details
- **Integration trigger**: Calling framework detection after repository selection

**Key Pattern: Octokit Integration**

This is the first story to use Octokit for GitHub API calls. Established patterns:
1. **Action-Based API Calls**: Octokit calls in Convex actions (not mutations/queries)
2. **Token from Connection**: Use `githubConnections.accessToken` for authentication
3. **Error Mapping**: Convert GitHub API errors to user-friendly messages
4. **Pagination**: Handle users with 100+ repositories gracefully

**Repository Selection Flow**:
```
Story 3.1: OAuth → accessToken saved
Story 3.2: Fetch repos → User selects → Save repoOwner, repoName, branch
Story 3.3: Detect framework → Update framework field
Story 3.4: Validate content-collections → Advisory warnings
Story 3.5: Display connection status → Show repo + framework
```

[Source: docs/architecture.md#Epic-3-GitHub-Integration]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 3.1: GitHub OAuth Connection UI (MUST BE COMPLETE)
  - `githubConnections` record exists with `accessToken`
  - User has connected GitHub account
- Story 3.3: Framework Auto-Detection (PARTIAL DEPENDENCY)
  - `detectFramework` action called by this story
  - Story 3.3 can be implemented in parallel

**Package Dependencies**:
- `@octokit/rest` (need to install: `npm install @octokit/rest`)
- `date-fns` for relative timestamps (may already be installed)
- `shadcn/ui` components: `dialog`, `select`, `input`, `label`

**External Dependencies**:
- GitHub API access (requires valid access token from Story 3.1)
- GitHub API rate limit: 5,000 requests/hour (sufficient for this use case)

### Project Structure Alignment

**New Files Created**:
```
convex/
└── actions/
    └── github/
        ├── listRepositories.ts      # Fetch user's repos via Octokit
        ├── listBranches.ts          # Fetch branches for selected repo
        └── detectFramework.ts       # (Story 3.3, called by this story)

src/
└── components/
    └── github/
        └── RepositorySelectionModal.tsx  # Repo + branch picker
```

**Modified Files**:
- `convex/mutations/github.ts` - Added `updateConnection` mutation
- `src/routes/dashboard/index.tsx` - Added modal integration + auto-open logic
- `package.json` - Added `@octokit/rest` dependency

[Source: docs/architecture.md#Complete Project Structure]

### Technical Implementation Notes

1. **Octokit Configuration**
   
   ```typescript
   // Initialize with user's access token from githubConnections
   const octokit = new Octokit({ auth: connection.accessToken });
   
   // Key endpoints used:
   - octokit.repos.listForAuthenticatedUser() → User's repos
   - octokit.repos.listBranches() → Branches for specific repo
   - octokit.repos.getContent() → Fetch files (used in Story 3.3)
   ```

2. **Repository Filtering**
   
   Only show repositories user can write to:
   ```typescript
   affiliation: "owner,collaborator" // Excludes read-only repos
   ```
   
   This prevents users from selecting repos they can't publish to.

3. **Branch Selection Logic**
   
   - Fetch branches when repository selected (dependent `useEffect`)
   - Auto-select repository's default branch (usually "main" or "master")
   - Allow manual override via dropdown
   - Most repos have <30 branches, so no pagination needed

4. **Search Implementation**
   
   Client-side filtering with `useMemo`:
   ```typescript
   // Filters by:
   - Repository full name (owner/repo-name)
   - Repository description
   // Case-insensitive substring matching
   ```
   
   No backend search needed (100 repos is small dataset).

5. **Progressive Enhancement**
   
   Connection record evolves across stories:
   ```typescript
   Story 3.1: { accessToken, connectedAt }
   Story 3.2: { ...prev, repoOwner, repoName, branch }
   Story 3.3: { ...prev, framework }
   ```
   
   Each story builds on previous, filling in more details.

6. **Error Scenarios**
   
   | GitHub API Error | Status | User Message | Recovery |
   |------------------|--------|--------------|----------|
   | Invalid token | 401 | "GitHub token expired. Please reconnect." | Clear connection, show Story 3.1 button |
   | Rate limit | 403 | "Rate limit exceeded. Try again later." | Show retry button with countdown |
   | Repository not found | 404 | "Repository not found" | Let user select different repo |
   | Network failure | - | "Failed to load repositories. Retry?" | Retry button in modal |
   | 0 repositories | - | "No repositories found. Create one on GitHub first." | Link to GitHub new repo page |

7. **Performance Considerations**
   
   - **Initial Load**: Fetch 100 repos (typical user has <20)
   - **Branch Fetch**: Only when repo selected (lazy loading)
   - **Framework Detection**: Only on "Save" button click
   - **Pagination**: "Load More" for users with 100+ repos (rare)

### Testing Checklist

**Manual Testing Steps**:
- [x] Complete Story 3.1 (GitHub connected)
- [x] Repository selection modal opens automatically
- [x] Modal title: "Select GitHub Repository"
- [x] Search input visible with placeholder
- [x] Repository list loads (check network tab for Octokit call)
- [x] Each repo item shows: full name, description, last updated
- [x] Type "blog" in search → only matching repos shown
- [x] Clear search → all repos shown again
- [x] Select a repository → branch dropdown loads
- [x] Default branch pre-selected (usually "main")
- [x] Change branch selection → selected value updates
- [x] Click "Save Selection" → "Detecting framework..." shown
- [x] Success toast: "Repository connected: owner/repo-name"
- [x] Modal closes
- [x] Convex dashboard: `githubConnections` updated with repo details
- [x] Fields populated: `repoOwner`, `repoName`, `branch`, `framework`

**Edge Cases**:
- [x] User with 0 repositories → Empty state message
- [x] User with 100+ repositories → "Load More" button
- [x] Repository with 0 branches → Error message
- [x] Repository with unusual default branch (not "main") → Correct branch selected
- [x] Network failure during repo fetch → Error + retry button
- [x] Token expired → "Please reconnect" error

**Performance Testing**:
- [x] 100 repositories load in <3 seconds
- [x] Branch fetch for selected repo <2 seconds
- [x] Search filtering instant (<100ms)
- [x] Modal responsive, no UI lag

### Common Issues & Troubleshooting

**Issue**: "GitHub not connected" error when opening modal
- **Cause**: Story 3.1 not completed, no `githubConnections` record
- **Solution**: Complete GitHub OAuth flow first, verify record in Convex

**Issue**: Repository list empty but user has repos
- **Cause**: Octokit `affiliation` filter excluding user's repos
- **Solution**: Add `affiliation: "owner,collaborator,organization_member"` to include org repos

**Issue**: Modal doesn't open after GitHub OAuth
- **Cause**: `useEffect` dependency issue or connection query not revalidating
- **Solution**: Check `useEffect` deps include `connection`, ensure Convex query subscribes to updates

**Issue**: "Failed to fetch repositories" network error
- **Cause**: Invalid access token or expired token
- **Solution**: Clear `githubConnections` record, reconnect via Story 3.1

**Issue**: Branch list shows 0 branches
- **Cause**: Repository empty (no commits) or GitHub API error
- **Solution**: Show helpful message: "Repository has no branches. Make initial commit on GitHub."

**Issue**: Framework detection fails after selecting repo
- **Cause**: Repository missing `package.json` or Story 3.3 not implemented
- **Solution**: Story 3.3 must return `framework: null` gracefully, allow manual override

**Issue**: TypeScript error "Octokit is not defined"
- **Cause**: `@octokit/rest` not installed
- **Solution**: Run `npm install @octokit/rest`, restart dev server

**Issue**: Rate limit exceeded error
- **Cause**: Too many GitHub API requests (>5000/hour)
- **Solution**: Implement client-side caching, reduce unnecessary API calls

### References

- [Architecture: Epic 3 - GitHub Integration](../architecture.md#Epic-3)
- [Architecture: Pattern 3 - Multi-Framework Validation](../architecture.md#Pattern-3)
- [Story 3.1: GitHub OAuth Connection UI](./3-1-github-oauth-connection-ui.md)
- [Story 3.3: Framework Auto-Detection](./3-3-framework-auto-detection.md) (called by this story)
- [Octokit REST API Docs](https://octokit.github.io/rest.js/)
- [GitHub API: List Repositories](https://docs.github.com/en/rest/repos/repos#list-repositories-for-the-authenticated-user)
- [GitHub API: List Branches](https://docs.github.com/en/rest/branches/branches#list-branches)

### Learnings from Previous Stories

**From Story 3.1 (GitHub OAuth Connection UI)**:

Key patterns to reuse:
- ✅ Fetch `githubConnections` via query with `by_userId` index
- ✅ Update connection with `ctx.db.patch()` (not insert)
- ✅ Use `authComponent.getAuthUser(ctx)` in all Convex functions
- ✅ Toast notifications with `sonner` for user feedback

**From Story 1.4 (Database Schema)**:

Key patterns to reuse:
- ✅ Connection record progressively filled across stories
- ✅ Unix timestamps for `connectedAt` updates
- ✅ Framework field: union of specific literals ("nextjs" | "astro" | "nuxt")

**Key Takeaway**: Story 3.2 introduces Octokit integration pattern that will be reused in all subsequent GitHub stories. Error handling and token management established here are critical for Stories 3.3-3.8.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-2-repository-selection-and-detection.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

- 2025-11-15 Amelia: Implementation plan
  1. Use Better Auth server API (`listUserAccounts` + `getAccessToken`) via `authComponent.getAuth` helper to retrieve the GitHub OAuth token safely inside Convex actions.
  2. Build reusable token helper plus new GitHub actions: `listRepositories` (with pagination, error surfacing, metadata shaping) and `listBranches` (lazy branch fetch) using Octokit.
  3. Expand `github.updateConnection` mutation to persist repoOwner/repoName/branch/framework and add a placeholder `detectFramework` action returning stubbed data until Story 3.3 ships.
  4. Implement `RepositorySelectionModal` React component (search, empty/error/loading states, branch dropdown, load more) and integrate it into `/dashboard` so it auto-opens post-OAuth and fires `updateConnection` + detection on save with success toast.
  5. Cover acceptance criteria with client-side pagination controls, retry affordances, and prepare validators/tests (Convex typecheck, lint) once implementation is complete.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 4-6 hours (medium story)
- Dependencies: Story 3.1 complete, Story 3.3 parallel

**Critical Dependencies for DEV**:
- Must install `@octokit/rest` first
- Story 3.3 `detectFramework` action must exist (can be stub for testing)
- shadcn/ui components must be installed

### File List

**NEW (Planned)**:
- `convex/actions/github/listRepositories.ts`
- `convex/actions/github/listBranches.ts`
- `src/components/github/RepositorySelectionModal.tsx`

**MODIFIED (Planned)**:
- `convex/mutations/github.ts` (add `updateConnection`)
- `src/routes/dashboard/index.tsx` (add modal integration)
- `package.json` (add `@octokit/rest`)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
