# Story 3.5: GitHub Connection Status Display

Status: ready-for-dev

## Story

As a **user**,  
I want **a clear status widget showing my GitHub connection details**,  
so that **I can quickly see which repository, framework, and branch are connected**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Status widget visible on dashboard when GitHub connected | Component renders when `githubConnections` query returns data |
| AC-2 | Display connected repository (owner/repo-name format) | Show: "user123/my-blog-repo" |
| AC-3 | Display detected framework with icon/badge | Show: "Next.js" with framework badge |
| AC-4 | Display selected branch | Show: "Branch: main" |
| AC-5 | Display connection timestamp ("Connected 2 days ago") | Use `formatDistanceToNow` from `date-fns` |
| AC-6 | Display content-collections validation status (if available) | Show: ✓ Configured OR ⚠️ Not configured |
| AC-7 | Quick action: "Disconnect" button | Opens confirmation dialog (Story 3.6) |
| AC-8 | Quick action: "Change Repository" button | Opens repository selection modal (Story 3.2) |
| AC-9 | Widget responsive on mobile (stacks vertically) | CSS: `flex-col` on small screens |
| AC-10 | Widget updates in real-time when connection changes | Convex query subscription handles updates |
| AC-11 | Empty state when no connection | Show: "No GitHub repository connected" + "Connect GitHub" button |
| AC-12 | Link to GitHub repository (open in new tab) | Clickable repository name → `https://github.com/owner/repo` |

## Tasks / Subtasks

- [ ] **Task 1: Create Connection Status Query** (AC-1, AC-10)
  - [ ] Already exists from Story 3.1: `convex/queries/github.ts` → `getConnection`
  - [ ] Verify query returns all needed fields: `repoOwner`, `repoName`, `framework`, `branch`, `connectedAt`
  - [ ] Test query subscribes to real-time updates

- [ ] **Task 2: Create Status Widget Component** (AC-1 to AC-6, AC-9)
  - [ ] Create `src/components/github/GitHubConnectionStatus.tsx`:
    ```typescript
    import { useQuery } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "~/components/ui/card";
    import { Badge } from "~/components/ui/badge";
    import { Button } from "~/components/ui/button";
    import { Github, GitBranch, Check, AlertTriangle, ExternalLink } from "lucide-react";
    import { formatDistanceToNow } from "date-fns";
    
    const FRAMEWORK_LABELS = {
      "nextjs": "Next.js",
      "astro": "Astro",
      "nuxt": "Nuxt",
      "tanstack-start": "TanStack Start",
    };
    
    const FRAMEWORK_COLORS = {
      "nextjs": "bg-black text-white",
      "astro": "bg-purple-600 text-white",
      "nuxt": "bg-green-600 text-white",
      "tanstack-start": "bg-teal-600 text-white",
    };
    
    export function GitHubConnectionStatus({ 
      onDisconnect, 
      onChangeRepo 
    }: { 
      onDisconnect?: () => void;
      onChangeRepo?: () => void;
    }) {
      const connection = useQuery(api.queries.github.getConnection);
      
      // Loading state
      if (connection === undefined) {
        return (
          <Card>
            <CardContent className="pt-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        );
      }
      
      // Empty state (no connection)
      if (!connection || !connection.repoName) {
        return (
          <Card className="border-dashed">
            <CardContent className="pt-6 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Github className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">No GitHub Repository Connected</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Connect your repository to start publishing blogs
                </p>
              </div>
              <Button onClick={onChangeRepo}>
                <Github className="mr-2 h-4 w-4" />
                Connect GitHub
              </Button>
            </CardContent>
          </Card>
        );
      }
      
      // Connected state
      const repoFullName = `${connection.repoOwner}/${connection.repoName}`;
      const repoUrl = `https://github.com/${repoFullName}`;
      const frameworkLabel = FRAMEWORK_LABELS[connection.framework] || "Unknown";
      const frameworkColor = FRAMEWORK_COLORS[connection.framework] || "bg-gray-600 text-white";
      const connectedAgo = formatDistanceToNow(
        new Date(connection.connectedAt * 1000),
        { addSuffix: true }
      );
      
      return (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Github className="h-5 w-5" />
                  GitHub Connected
                </CardTitle>
                <CardDescription>
                  Connected {connectedAgo}
                </CardDescription>
              </div>
              <Check className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Repository */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase">
                Repository
              </label>
              <div className="flex items-center gap-2">
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-mono hover:underline flex items-center gap-1"
                >
                  {repoFullName}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
            
            {/* Framework */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase">
                Framework
              </label>
              <Badge className={frameworkColor}>
                {frameworkLabel}
              </Badge>
            </div>
            
            {/* Branch */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase">
                Branch
              </label>
              <div className="flex items-center gap-2 text-sm">
                <GitBranch className="h-4 w-4" />
                {connection.branch}
              </div>
            </div>
            
            {/* Content-Collections Status (optional) */}
            {connection.contentCollectionsValid !== undefined && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase">
                  Content-Collections
                </label>
                {connection.contentCollectionsValid ? (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <Check className="h-4 w-4" />
                    Configured
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-orange-600">
                    <AlertTriangle className="h-4 w-4" />
                    Not configured (advisory)
                  </div>
                )}
              </div>
            )}
          </CardContent>
          
          <CardFooter className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={onChangeRepo} className="w-full sm:w-auto">
              Change Repository
            </Button>
            <Button variant="destructive" onClick={onDisconnect} className="w-full sm:w-auto">
              Disconnect
            </Button>
          </CardFooter>
        </Card>
      );
    }
    ```
  - [ ] Verify component renders in all 3 states: loading, empty, connected

- [ ] **Task 3: Integrate Status Widget into Dashboard** (AC-1, AC-11)
  - [ ] Update `src/routes/dashboard/index.tsx`:
    ```typescript
    import { GitHubConnectionStatus } from "~/components/github/GitHubConnectionStatus";
    
    function DashboardPage() {
      const [showRepoModal, setShowRepoModal] = useState(false);
      const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
      
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* GitHub Connection Status - Sidebar */}
            <div className="lg:col-span-1">
              <GitHubConnectionStatus
                onChangeRepo={() => setShowRepoModal(true)}
                onDisconnect={() => setShowDisconnectDialog(true)}
              />
            </div>
            
            {/* Main content */}
            <div className="lg:col-span-2">
              {/* Blog generation, calendar, etc. */}
            </div>
          </div>
          
          {/* Modals */}
          <RepositorySelectionModal
            open={showRepoModal}
            onComplete={() => setShowRepoModal(false)}
          />
          
          <DisconnectDialog
            open={showDisconnectDialog}
            onConfirm={() => {
              // Story 3.6 disconnect logic
              setShowDisconnectDialog(false);
            }}
            onCancel={() => setShowDisconnectDialog(false)}
          />
        </div>
      );
    }
    ```
  - [ ] Test widget visibility in dashboard layout

- [ ] **Task 4: Add Repository Link** (AC-12)
  - [ ] Already implemented in Task 2 (anchor tag with `target="_blank"`)
  - [ ] Test: Click repository name → opens GitHub in new tab
  - [ ] Verify URL format: `https://github.com/owner/repo`

- [ ] **Task 5: Style Framework Badges** (AC-3)
  - [ ] Already implemented with framework-specific colors:
    - Next.js: Black badge
    - Astro: Purple badge
    - Nuxt: Green badge
    - TanStack Start: Teal badge
  - [ ] Optional: Add framework icons (from CDN or local assets)

- [ ] **Task 6: Test Real-Time Updates** (AC-10)
  - [ ] Open dashboard in browser
  - [ ] In Convex dashboard, manually update connection (change branch)
  - [ ] Verify widget updates without page reload
  - [ ] Test: Complete Story 3.2 (select new repo) → widget updates instantly

- [ ] **Task 7: Test Responsive Design** (AC-9)
  - [ ] Desktop (>1024px): Widget in left sidebar, 1/3 width
  - [ ] Tablet (768-1024px): Widget stacks above content
  - [ ] Mobile (<768px): Full-width widget, buttons stack vertically
  - [ ] Test: Resize browser → layout adapts smoothly

- [ ] **Task 8: Add Loading Skeleton** (AC-1)
  - [ ] Already implemented in Task 2 (pulse animation)
  - [ ] Test: Slow network → skeleton shown during query load
  - [ ] Skeleton matches final layout (same height, spacing)

- [ ] **Task 9: Test Empty State** (AC-11)
  - [ ] New user (no connection) → Empty state shown
  - [ ] Empty state has "Connect GitHub" button
  - [ ] Click button → opens Story 3.1 OAuth flow

- [ ] **Task 10: Test Quick Actions** (AC-7, AC-8)
  - [ ] Click "Change Repository" → Opens Story 3.2 modal
  - [ ] Click "Disconnect" → Opens Story 3.6 confirmation dialog
  - [ ] Both buttons accessible on mobile (not cut off)

## Dev Notes

### Architecture Context

**Story 3.5 provides the primary GitHub status display**, consolidating all connection details in one widget. This story:

- **Centralized status**: Single source of truth for connection state
- **Quick actions**: Easy access to disconnect/switch repo
- **Real-time updates**: Convex subscriptions keep data fresh
- **User confidence**: Clear visibility of configuration

**Key Pattern: Status Dashboard Widget**

The connection status widget serves as:
1. **Information display**: What's connected, when, where
2. **Action hub**: Quick access to change/disconnect
3. **Validation feedback**: Content-collections status
4. **Navigation**: Link to GitHub repository

**Widget Evolution Across Stories**:
```
Story 3.1: "Connect GitHub" button
Story 3.2: Repository selected → widget shows repo name
Story 3.3: Framework detected → widget shows framework badge
Story 3.4: Validation done → widget shows config status
Story 3.5: Complete widget with all details + actions
Story 3.6: Disconnect action triggered from widget
```

[Source: docs/architecture.md#Epic-3-GitHub-Integration]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 3.1: GitHub OAuth (connection exists)
- Story 3.2: Repository selection (repo details available)
- Story 3.3: Framework detection (framework field populated)
- Story 3.4: Content-collections validation (optional status field)
- Story 3.6: Disconnect dialog (called by widget button)

**Package Dependencies**:
- `date-fns` for relative timestamps (may need installation)
- `shadcn/ui`: `card`, `badge`, `button`
- `lucide-react` for icons

**External Dependencies**:
- None (reads from Convex only)

### Project Structure Alignment

**New Files Created**:
```
src/
└── components/
    └── github/
        └── GitHubConnectionStatus.tsx    # Main status widget
```

**Modified Files**:
- `src/routes/dashboard/index.tsx` - Added widget to layout

[Source: docs/architecture.md#Complete Project Structure]

### Technical Implementation Notes

1. **Real-Time Subscription**
   
   Widget uses Convex `useQuery`, which automatically subscribes to updates:
   ```typescript
   const connection = useQuery(api.queries.github.getConnection);
   // Auto-updates when connection changes (no polling needed)
   ```

2. **Three States Pattern**
   
   ```typescript
   connection === undefined → Loading (skeleton)
   connection === null OR repoName === "" → Empty (call-to-action)
   connection.repoName !== "" → Connected (full status)
   ```

3. **Framework Colors (Brand Alignment)**
   
   ```typescript
   Next.js: Black (#000000) - Official brand color
   Astro: Purple (#7C3AED) - Official brand color
   Nuxt: Green (#00DC82) - Official brand color
   TanStack Start: Teal (#0EA5E9) - TanStack brand color
   ```

4. **Responsive Layout**
   
   ```typescript
   Desktop: Sidebar (1/3 width) via lg:col-span-1
   Mobile: Full-width stack via flex-col
   Buttons: flex-col sm:flex-row (vertical on mobile)
   ```

5. **GitHub Repository Link**
   
   ```typescript
   URL Format: https://github.com/{owner}/{repo}
   Opens in new tab: target="_blank"
   Security: rel="noopener noreferrer" (prevent window.opener access)
   ```

6. **Content-Collections Status (Optional)**
   
   If `contentCollectionsValid` field exists (from Story 3.4):
   - `true` → ✓ Configured (green)
   - `false` → ⚠️ Not configured (orange, advisory)
   - `undefined` → Hidden (field not implemented)

7. **Accessibility**
   
   - **Links**: Descriptive text + icons for clarity
   - **Buttons**: Clear labels ("Change Repository", not just "Change")
   - **Colors**: Sufficient contrast ratios (AA compliant)
   - **Icons**: Paired with text (not icon-only)

### Testing Checklist

**Manual Testing Steps**:
- [ ] Dashboard loads without errors
- [ ] No connection: Empty state with "Connect GitHub" button
- [ ] Connect GitHub (Story 3.1) → Widget shows "Connected"
- [ ] Select repository (Story 3.2) → Repository name displayed
- [ ] Repository name clickable → Opens GitHub in new tab
- [ ] Framework badge visible with correct color
- [ ] Branch name displayed correctly
- [ ] "Connected X days ago" timestamp accurate
- [ ] Content-collections status shown (if field exists)
- [ ] "Change Repository" button → Opens Story 3.2 modal
- [ ] "Disconnect" button → Opens Story 3.6 dialog

**Real-Time Update Tests**:
- [ ] Open dashboard
- [ ] In Convex dashboard, update `githubConnections` record (change branch to "dev")
- [ ] Widget updates immediately without page reload
- [ ] Change framework → Badge updates
- [ ] Change repo → Repository name updates

**Responsive Tests**:
- [ ] Desktop (1920x1080): Widget in left sidebar, 1/3 width
- [ ] Laptop (1440x900): Widget visible, buttons accessible
- [ ] Tablet (768x1024): Widget full-width at top
- [ ] Mobile (375x667): Widget full-width, buttons stacked vertically
- [ ] Mobile landscape (667x375): Layout adapts, no overflow

**Loading States**:
- [ ] Initial page load: Skeleton animation shown
- [ ] Network delay: Skeleton remains until data loaded
- [ ] Error state: (Query error) - Graceful fallback message

**Empty States**:
- [ ] New user: Empty state card shown
- [ ] Empty state has icon, title, description, CTA button
- [ ] Click "Connect GitHub" → OAuth flow starts

### Common Issues & Troubleshooting

**Issue**: Widget shows "Connected X seconds ago" (incorrect timestamp)
- **Cause**: `connectedAt` stored in milliseconds instead of seconds
- **Solution**: Verify schema stores Unix seconds: `Math.floor(Date.now() / 1000)`

**Issue**: Repository link doesn't open
- **Cause**: Missing `href` attribute or incorrect URL format
- **Solution**: Verify URL: `https://github.com/${owner}/${repo}`, check anchor tag props

**Issue**: Framework badge shows "Unknown" for valid framework
- **Cause**: `FRAMEWORK_LABELS` object doesn't include framework value
- **Solution**: Add missing framework to `FRAMEWORK_LABELS` and `FRAMEWORK_COLORS`

**Issue**: Widget doesn't update when connection changes
- **Cause**: Query not subscribing to updates (using fetch instead of useQuery)
- **Solution**: Use `useQuery` (not `fetchQuery`), verify Convex subscription working

**Issue**: "Change Repository" button doesn't work
- **Cause**: `onChangeRepo` callback not connected to modal state
- **Solution**: Verify `setShowRepoModal(true)` called, check modal `open` prop

**Issue**: Widget overflows on mobile
- **Cause**: Fixed widths or missing responsive classes
- **Solution**: Use `w-full sm:w-auto` on buttons, `flex-col sm:flex-row` on footer

**Issue**: TypeScript error on `connection.contentCollectionsValid`
- **Cause**: Optional field not in schema yet (Story 3.4)
- **Solution**: Use optional chaining: `connection.contentCollectionsValid !== undefined && ...`

### References

- [Architecture: Epic 3 - GitHub Integration](../architecture.md#Epic-3)
- [Story 3.1: GitHub OAuth Connection UI](./3-1-github-oauth-connection-ui.md)
- [Story 3.2: Repository Selection](./3-2-repository-selection-and-detection.md)
- [Story 3.3: Framework Detection](./3-3-framework-auto-detection.md)
- [Story 3.4: Content-Collections Validation](./3-4-content-collections-configuration-validation.md)
- [Story 3.6: Repository Disconnection](./3-6-repository-disconnection-and-switching.md) (disconnect action)
- [date-fns formatDistanceToNow](https://date-fns.org/v2.30.0/docs/formatDistanceToNow)

### Learnings from Previous Stories

**From Story 3.1 (GitHub OAuth Connection UI)**:

Key patterns to reuse:
- ✅ Three-state component: loading, empty, connected
- ✅ Toast notifications for user feedback
- ✅ Button states and loading indicators

**From Story 3.2 (Repository Selection)**:

Key patterns to reuse:
- ✅ Repository full name format: `owner/repo-name`
- ✅ External links: `target="_blank"` with `rel="noopener noreferrer"`

**From Story 3.3 (Framework Detection)**:

Key patterns to reuse:
- ✅ Framework labels mapping
- ✅ Badge styling for frameworks

**Key Takeaway**: Story 3.5 is a **display-only component** (no mutations). It aggregates data from Stories 3.1-3.4 and provides navigation to Stories 3.2 and 3.6. Focus on clear information hierarchy and responsive design.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-5-github-connection-status-display.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 2-3 hours (small story - mostly UI)
- Dependencies: Stories 3.1-3.4 complete (data sources)

**Critical for DEV**:
- Test responsive design thoroughly (mobile/tablet/desktop)
- Verify real-time updates working (Convex subscription)
- Ensure accessibility (links, contrast, labels)

### File List

**NEW (Planned)**:
- `src/components/github/GitHubConnectionStatus.tsx`

**MODIFIED (Planned)**:
- `src/routes/dashboard/index.tsx` (add widget to layout)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
