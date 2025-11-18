# Story 3.6: Repository Disconnection and Switching

Status: ready-for-dev

## Story

As a **user**,  
I want **to disconnect my GitHub repository or switch to a different one**,  
so that **I can change my publishing destination or remove the connection entirely**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | "Disconnect" button in status widget (Story 3.5) triggers confirmation dialog | Click button → Dialog opens |
| AC-2 | Confirmation dialog shows warning: "Are you sure? Scheduled blogs will not publish." | Dialog displays consequences clearly |
| AC-3 | Dialog has two actions: "Cancel" and "Disconnect" | Both buttons functional |
| AC-4 | "Cancel" closes dialog without changes | Connection remains intact |
| AC-5 | "Disconnect" deletes `githubConnections` record | Record removed from Convex database |
| AC-6 | After disconnect, dashboard shows empty state (no connection) | Status widget switches to empty state |
| AC-7 | Success toast shown: "GitHub disconnected successfully" | Toast notification appears |
| AC-8 | Scheduled blogs with no connection are prevented from publishing (Epic 6 logic) | Story affects Epic 6, no changes here |
| AC-9 | "Change Repository" button reopens repository selection modal (Story 3.2) | Modal opens with searchable repo list |
| AC-10 | Changing repository updates existing connection (no new record created) | Update mutation patches existing record |
| AC-11 | After changing repository, framework re-detection runs automatically | Story 3.3 `detectFramework` called |
| AC-12 | Disconnect action logs event for debugging (optional) | Convex action logs disconnect with userId, timestamp |

## Tasks / Subtasks

- [ ] **Task 1: Create Disconnect Mutation** (AC-5)
  - [ ] Create `convex/mutations/github.ts` (or extend existing):
    ```typescript
    export const disconnect = mutation({
      args: {},
      handler: async (ctx) => {
        const user = await authComponent.getAuthUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        // Find existing connection
        const connection = await ctx.db
          .query("githubConnections")
          .withIndex("by_userId", q => q.eq("userId", user._id))
          .first();
        
        if (!connection) {
          // No connection to disconnect (idempotent)
          return { success: true, message: "No connection found" };
        }
        
        // Delete connection record
        await ctx.db.delete(connection._id);
        
        // Optional: Log disconnect event
        console.log(`User ${user._id} disconnected GitHub at ${Date.now()}`);
        
        return { success: true, message: "Disconnected successfully" };
      },
    });
    ```
  - [ ] Test mutation deletes connection record

- [ ] **Task 2: Create Disconnect Confirmation Dialog** (AC-1, AC-2, AC-3, AC-4)
  - [ ] Install shadcn dialog if not already: `npx shadcn@latest add alert-dialog`
  - [ ] Create `src/components/github/DisconnectDialog.tsx`:
    ```typescript
    import {
      AlertDialog,
      AlertDialogAction,
      AlertDialogCancel,
      AlertDialogContent,
      AlertDialogDescription,
      AlertDialogFooter,
      AlertDialogHeader,
      AlertDialogTitle,
    } from "~/components/ui/alert-dialog";
    import { useMutation } from "convex/react";
    import { api } from "~/convex/_generated/api";
    import { toast } from "sonner";
    import { useState } from "react";
    import { Loader2 } from "lucide-react";
    
    interface DisconnectDialogProps {
      open: boolean;
      onConfirm: () => void;
      onCancel: () => void;
    }
    
    export function DisconnectDialog({ 
      open, 
      onConfirm, 
      onCancel 
    }: DisconnectDialogProps) {
      const [disconnecting, setDisconnecting] = useState(false);
      const disconnect = useMutation(api.mutations.github.disconnect);
      
      const handleDisconnect = async () => {
        setDisconnecting(true);
        try {
          await disconnect({});
          toast.success("GitHub disconnected successfully");
          onConfirm();
        } catch (error: any) {
          toast.error(error.message || "Failed to disconnect");
        } finally {
          setDisconnecting(false);
        }
      };
      
      return (
        <AlertDialog open={open} onOpenChange={onCancel}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Disconnect GitHub Repository?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove your GitHub connection. Any scheduled blogs will not publish until you reconnect.
              </AlertDialogDescription>
            </AlertDialogHeader>
            
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
              <p className="text-sm text-orange-800">
                ⚠️ <strong>Warning:</strong> Scheduled blogs require an active GitHub connection to publish.
              </p>
            </div>
            
            <AlertDialogFooter>
              <AlertDialogCancel disabled={disconnecting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {disconnecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Disconnecting...
                  </>
                ) : (
                  "Disconnect"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    }
    ```
  - [ ] Verify dialog renders with all elements

- [ ] **Task 3: Integrate Disconnect Dialog into Dashboard** (AC-1, AC-6, AC-7)
  - [ ] Update `src/routes/dashboard/index.tsx`:
    ```typescript
    import { DisconnectDialog } from "~/components/github/DisconnectDialog";
    
    function DashboardPage() {
      const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
      
      const handleDisconnectConfirm = () => {
        setShowDisconnectDialog(false);
        // Status widget automatically updates via Convex subscription
      };
      
      return (
        <div>
          <GitHubConnectionStatus
            onDisconnect={() => setShowDisconnectDialog(true)}
          />
          
          <DisconnectDialog
            open={showDisconnectDialog}
            onConfirm={handleDisconnectConfirm}
            onCancel={() => setShowDisconnectDialog(false)}
          />
        </div>
      );
    }
    ```
  - [ ] Test: Click "Disconnect" → Dialog opens → Click "Disconnect" → Connection removed

- [ ] **Task 4: Test Disconnect Flow** (AC-1 to AC-7)
  - [ ] Open dashboard with GitHub connected
  - [ ] Click "Disconnect" button in status widget
  - [ ] Confirmation dialog appears
  - [ ] Dialog shows warning about scheduled blogs
  - [ ] Click "Cancel" → Dialog closes, connection remains
  - [ ] Click "Disconnect" again → Click "Disconnect" in dialog
  - [ ] Loading state shown ("Disconnecting...")
  - [ ] Success toast: "GitHub disconnected successfully"
  - [ ] Dialog closes
  - [ ] Status widget switches to empty state
  - [ ] Convex dashboard: `githubConnections` record deleted

- [ ] **Task 5: Handle "Change Repository" Flow** (AC-9, AC-10)
  - [ ] Already implemented in Story 3.5 status widget
  - [ ] "Change Repository" button opens Story 3.2 modal
  - [ ] User selects new repository
  - [ ] Story 3.2's `updateConnection` mutation patches existing record:
    ```typescript
    // From Story 3.2 mutation (already handles update):
    const connection = await ctx.db
      .query("githubConnections")
      .withIndex("by_userId", q => q.eq("userId", user._id))
      .first();
    
    await ctx.db.patch(connection._id, {
      repoOwner: args.repoOwner,
      repoName: args.repoName,
      branch: args.branch,
      framework: args.framework,
      connectedAt: Math.floor(Date.now() / 1000),
    });
    ```
  - [ ] Verify no duplicate records created

- [ ] **Task 6: Test Repository Switching** (AC-9, AC-10, AC-11)
  - [ ] Open dashboard with GitHub connected to "repo-a"
  - [ ] Click "Change Repository" button
  - [ ] Repository selection modal opens (Story 3.2)
  - [ ] Select different repository "repo-b"
  - [ ] Framework detection runs automatically (Story 3.3)
  - [ ] Content-collections validation runs (Story 3.4)
  - [ ] Modal closes
  - [ ] Status widget updates to show "repo-b"
  - [ ] Convex dashboard: Same connection record, fields updated (not new record)
  - [ ] Check `_id` remains same, `repoName` changed, `connectedAt` updated

- [ ] **Task 7: Add Disconnect Logging (Optional)** (AC-12)
  - [ ] Update `disconnect` mutation to log event:
    ```typescript
    // Optional: Store disconnect events for debugging
    await ctx.db.insert("auditLog", {
      userId: user._id,
      action: "github_disconnect",
      timestamp: Math.floor(Date.now() / 1000),
      metadata: {
        repoOwner: connection.repoOwner,
        repoName: connection.repoName,
      },
    });
    ```
  - [ ] Only if `auditLog` table exists, otherwise skip

- [ ] **Task 8: Handle Edge Cases**
  - [ ] **Disconnect when no connection exists**:
    - [ ] Mutation returns success (idempotent)
    - [ ] Toast: "No connection to disconnect" or similar
  - [ ] **Disconnect during blog generation**:
    - [ ] Disconnect succeeds
    - [ ] Blog generation continues (uses snapshot of connection at start)
    - [ ] Publishing fails gracefully if scheduled after disconnect
  - [ ] **Disconnect with scheduled blogs**:
    - [ ] Warning shown in dialog
    - [ ] Disconnect succeeds
    - [ ] Scheduled blogs marked as "failed" when cron tries to publish (Epic 6)

- [ ] **Task 9: Test Reconnect After Disconnect**
  - [ ] Disconnect GitHub
  - [ ] Click "Connect GitHub" button (Story 3.1)
  - [ ] Complete OAuth flow
  - [ ] New `githubConnections` record created
  - [ ] Select repository (Story 3.2)
  - [ ] Status widget shows new connection

- [ ] **Task 10: Accessibility & UX Polish**
  - [ ] Dialog has clear focus management (first focusable element)
  - [ ] Keyboard navigation: Tab, Enter, Escape
  - [ ] Destructive action uses red color
  - [ ] Warning icon/text makes consequences clear
  - [ ] Loading state disables buttons (prevent double-click)

## Dev Notes

### Architecture Context

**Story 3.6 enables users to disconnect or switch repositories**, providing flexibility and control over publishing destination. This story:

- **Disconnect flow**: Confirmation → Delete connection → Update UI
- **Repository switching**: Reopen modal → Select new repo → Update existing record
- **Safety warnings**: Inform users about scheduled blogs impact
- **Idempotent operations**: Handle edge cases gracefully

**Key Pattern: Confirmation Before Destructive Actions**

Disconnect is a **destructive action** (deletes data), so:
1. **Confirmation dialog** required (prevent accidental clicks)
2. **Clear consequences** explained (scheduled blogs won't publish)
3. **Easy recovery** available (reconnect via OAuth)

**Connection Lifecycle**:
```
Story 3.1: Connect → OAuth → Save token
Story 3.2: Select repo → Update connection
Story 3.6: Disconnect → Delete connection OR Switch → Update connection
(Repeat cycle)
```

[Source: docs/architecture.md#Epic-3-GitHub-Integration]

### Prerequisites & Dependencies

**Story Dependencies**:
- Story 3.1: GitHub OAuth (reconnect after disconnect)
- Story 3.2: Repository selection (switch repository)
- Story 3.5: Connection status widget (disconnect button)

**Package Dependencies**:
- `shadcn/ui`: `alert-dialog`
- `sonner` for toast notifications

**External Dependencies**:
- None (operates on Convex data only)

**Epic Dependencies**:
- Epic 6: Scheduled blogs check for connection before publishing

### Project Structure Alignment

**New Files Created**:
```
src/
└── components/
    └── github/
        └── DisconnectDialog.tsx    # Confirmation dialog
```

**Modified Files**:
- `convex/mutations/github.ts` - Added `disconnect` mutation
- `src/routes/dashboard/index.tsx` - Integrated disconnect dialog

### Technical Implementation Notes

1. **Idempotent Disconnect**
   
   ```typescript
   // If no connection exists, return success (not error)
   if (!connection) {
     return { success: true, message: "No connection found" };
   }
   ```
   
   Prevents error if user clicks disconnect multiple times.

2. **Soft Delete vs Hard Delete**
   
   **Current approach**: Hard delete (remove record)
   
   **Alternative (future)**: Soft delete (add `deletedAt` timestamp)
   ```typescript
   await ctx.db.patch(connection._id, {
     disconnectedAt: Math.floor(Date.now() / 1000),
     active: false,
   });
   ```
   
   Pros: Audit trail, can restore connection
   Cons: More complex queries, requires schema change

3. **Repository Switching Logic**
   
   "Change Repository" reuses Story 3.2 modal:
   - Same modal component
   - Same `updateConnection` mutation
   - Automatically re-detects framework (Story 3.3)
   - Patches existing record (no new record)

4. **Scheduled Blogs Impact**
   
   This story doesn't modify scheduled blogs, but Epic 6 will:
   ```typescript
   // Epic 6 cron job (pseudo-code):
   const connection = await getConnection(blog.userId);
   if (!connection) {
     // Mark blog as failed
     await updateBlog({ status: "failed", error: "No GitHub connection" });
     return;
   }
   ```

5. **Cascade Deletion (Future Consideration)**
   
   When user disconnects, should we:
   - **Keep scheduled blogs** (current approach) → Let Epic 6 handle failures
   - **Cancel scheduled blogs** (future option) → Auto-update status to "draft"
   - **Ask user preference** (best UX) → "Also cancel 3 scheduled blogs?"

6. **Error Scenarios**
   
   | Error | Cause | User Message | Recovery |
   |-------|-------|--------------|----------|
   | No connection | Already disconnected | "No connection to disconnect" | Informational toast |
   | Unauthorized | User logged out | "Please log in again" | Redirect to login |
   | Mutation fails | Convex error | "Failed to disconnect. Try again." | Retry button |

### Testing Checklist

**Manual Testing Steps**:
- [ ] Dashboard with GitHub connected
- [ ] Click "Disconnect" button
- [ ] Dialog opens with title, description, warning
- [ ] Warning mentions scheduled blogs impact
- [ ] "Cancel" button visible and clickable
- [ ] "Disconnect" button visible (red color)
- [ ] Click "Cancel" → Dialog closes, connection remains
- [ ] Click "Disconnect" again
- [ ] Click "Disconnect" in dialog
- [ ] Loading state: "Disconnecting..." with spinner
- [ ] Success toast: "GitHub disconnected successfully"
- [ ] Dialog closes automatically
- [ ] Status widget switches to empty state
- [ ] Empty state shows "Connect GitHub" button
- [ ] Convex dashboard: `githubConnections` record deleted

**Repository Switching Tests**:
- [ ] Dashboard with GitHub connected to "repo-a"
- [ ] Click "Change Repository" button
- [ ] Repository selection modal opens
- [ ] Repository list loads (Story 3.2)
- [ ] Select "repo-b" (different repo)
- [ ] Framework detection runs
- [ ] Content-collections validation runs
- [ ] Success toast: "Repository connected: user/repo-b"
- [ ] Status widget updates to show "repo-b"
- [ ] Convex dashboard: Connection record updated (same `_id`)
- [ ] Old `repoName` replaced with new one
- [ ] `connectedAt` timestamp updated

**Edge Cases**:
- [ ] Disconnect when no connection → "No connection found" message
- [ ] Disconnect twice quickly → Idempotent, no error
- [ ] Switch repo while blog generating → Generation continues
- [ ] Reconnect after disconnect → New connection created
- [ ] Keyboard navigation in dialog: Tab, Enter, Escape

**Accessibility**:
- [ ] Dialog has focus trap (can't tab outside)
- [ ] Escape key closes dialog (same as Cancel)
- [ ] Enter key triggers default action (Disconnect)
- [ ] Screen reader announces dialog title and description
- [ ] Destructive button clearly marked (color + text)

### Common Issues & Troubleshooting

**Issue**: "Disconnect" button doesn't open dialog
- **Cause**: `onDisconnect` callback not connected to state
- **Solution**: Verify `onClick={() => setShowDisconnectDialog(true)}` in widget

**Issue**: Dialog closes but connection still exists
- **Cause**: `disconnect` mutation not called or failed silently
- **Solution**: Check browser console for errors, verify mutation in Convex dashboard

**Issue**: Status widget doesn't update after disconnect
- **Cause**: Query not subscribing to updates
- **Solution**: Use `useQuery` (not `fetchQuery`), ensure Convex subscription active

**Issue**: "Change Repository" creates duplicate connection
- **Cause**: `updateConnection` mutation using `insert` instead of `patch`
- **Solution**: Verify Story 3.2 mutation finds existing record and uses `ctx.db.patch()`

**Issue**: Dialog shows briefly then disappears
- **Cause**: `open` state not controlled properly
- **Solution**: Check `open={showDisconnectDialog}` prop, ensure state management correct

**Issue**: Can't close dialog with Escape key
- **Cause**: `onOpenChange` not connected to cancel handler
- **Solution**: Set `onOpenChange={onCancel}` in AlertDialog component

**Issue**: TypeScript error "disconnect is not a function"
- **Cause**: Mutation not exported or named incorrectly
- **Solution**: Verify export in `convex/mutations/github.ts`, check import in component

### References

- [Architecture: Epic 3 - GitHub Integration](../architecture.md#Epic-3)
- [Story 3.1: GitHub OAuth Connection UI](./3-1-github-oauth-connection-ui.md) (reconnect after disconnect)
- [Story 3.2: Repository Selection](./3-2-repository-selection-and-detection.md) (switch repository)
- [Story 3.5: GitHub Connection Status Display](./3-5-github-connection-status-display.md) (disconnect button)
- [shadcn/ui Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog)
- [Epic 6: Blog Scheduling](../epics.md#Epic-6) (scheduled blogs impact)

### Learnings from Previous Stories

**From Story 3.1 (GitHub OAuth Connection UI)**:

Key patterns to reuse:
- ✅ Toast notifications for user feedback
- ✅ Success messages after actions
- ✅ OAuth flow can be reused for reconnection

**From Story 3.2 (Repository Selection)**:

Key patterns to reuse:
- ✅ `updateConnection` mutation patches existing record
- ✅ Modal reuse for repository switching
- ✅ No duplicate connections created

**From Story 3.5 (Connection Status Display)**:

Key patterns to reuse:
- ✅ Real-time updates via Convex subscription
- ✅ Status widget shows empty state after disconnect

**Key Takeaway**: Story 3.6 is about **user control and safety**. Disconnect is destructive, so confirmation is mandatory. Repository switching is non-destructive (updates existing record), so no confirmation needed.

## Dev Agent Record

### Context Reference

- docs/sprint-artifacts/3-6-repository-disconnection-and-switching.context.xml

### Agent Model Used

Claude Sonnet 4.5 (Bob - Scrum Master Agent)

### Debug Log References

Story drafted 2025-11-14 by SM agent. Awaiting DEV agent implementation.

### Completion Notes List

**Story Status**: DRAFTED (not started)

**Implementation Notes**:
- Pending DEV agent assignment
- Estimated time: 2-3 hours (small story)
- Dependencies: Stories 3.1, 3.2, 3.5 complete

**Critical for DEV**:
- Confirmation dialog is mandatory (prevent accidental disconnect)
- Test idempotent operations (disconnect twice)
- Verify repository switching doesn't create duplicates

### File List

**NEW (Planned)**:
- `src/components/github/DisconnectDialog.tsx`

**MODIFIED (Planned)**:
- `convex/mutations/github.ts` (add `disconnect` mutation)
- `src/routes/dashboard/index.tsx` (integrate dialog)

**DELETED**: None

---

**Change Log**:
- 2025-11-14: Story drafted by Bob (SM agent)
