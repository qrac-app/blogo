# Epic 3 Completion (GitHub Integration)

## What’s implemented
- **Story 3.1–3.3**: OAuth connect, repo selection, framework detection. Repo picker now uses correct Convex action paths and truncates long names. Framework auto-detects Next/Astro/Nuxt/TanStack Start.
- **Story 3.4**: Content-collections advisory validation per framework; stored on connection and shown in UI.
- **Story 3.5**: Dashboard status widget showing repo, branch, framework badge, content-collections status, connected-at, with quick actions.
- **Story 3.6**: Disconnect/switch flows with confirmation dialog and idempotent delete; change repo reuses picker.
- **Story 3.7**: Central GitHub error mapping (401/403/404/rate limit/network/5xx), better auth token auto-clear on 401, friendly ConvexErrors.
- **Story 3.8**: Pre-publish validator action checks token, repo access, write permission, branch, and content-collections (advisory) with 5m cache; returns structured {valid, errors, warnings}.

## Key files to know
- Actions: `convex/actions/github/{token.ts,errors.ts,validateContentCollections.ts,validateBeforePublish.ts,listRepositories.ts,listBranches.ts,detectFramework.ts}`
- Mutations: `convex/mutations/github.ts` (update + disconnect + content-collections status)
- Schema: `convex/schema.ts` (framework nullable, contentCollectionsStatus/message)
- UI: `src/components/github/{RepositorySelectionModal.tsx,GitHubConnectionStatus.tsx,DisconnectDialog.tsx}`
- Dashboard integration: `src/routes/dashboard/index.tsx`
- UI primitives added: `src/components/ui/badge.tsx`

## Remaining gaps / follow-ups
- Rate-limit countdown UI (AC-12 Story 3.7) and global error alert/error boundary not yet wired on the frontend.
- Pre-publish validator is implemented server-side but not yet invoked in the publish flow (Epic 7 integration needed).
- Optional: persist/refresh validation cache invalidation on connection changes; currently simple in-memory TTL.
- Re-run `npx convex dev` to regenerate types after schema changes before next deploy.

## What to do next
- Wire `validateBeforePublish` into the publish action (Epic 7) and surface errors/warnings in the publish UI.
- Add a lightweight error alert component to show ConvexErrors (title/message/action) in repo picker/status widget; add rate-limit countdown display for 403 limit cases.
- If desired, add content-collections validation persistence to status widget refresh (already stored on connection). 


 Epic 3 is effectively wrapped up. I added docs/epic3complete.md
  summarizing what’s done, key files, and remaining follow-ups.  
                                                                 
  Quick status:                                                  
                                                                 
  - Stories 3.1–3.6 implemented: connect, repo select, framework 
    detect, content-collections advisory, status widget,         
    disconnect/switch, repo picker UI cleanup.                   
  - Story 3.7: backend error mapping + token auto-clear on       
    401; ConvexErrors are user-friendly. Frontend rate-limit     
    countdown/error alerts still to wire.                        
  - Story 3.8: pre-publish validator action exists (token/repo/  
    perm/branch + advisory content-collections, 5m cache); needs 
    integration into publish flow (Epic 7).                      
                                                                 
  Next steps (highlighted in the doc):                           
                                                                 
  - Hook validateBeforePublish into Epic 7 publish UI and display    errors/warnings.                                             
  - Add a small error alert UI + optional rate-limit countdown   
    display.                                                     
  - Run npx convex dev to regenerate types after schema changes  
    before next deploy.                                          
                                                                 
  Key new files:                                                 
                                                                 
  - convex/actions/github/validateBeforePublish.ts, .../         
    errors.ts, token.ts (auto-clear),                            
    validateContentCollections.ts                                
  - convex/mutations/github.ts (disconnect +                     
    contentCollectionsStatus)                                    
  - src/components/github/GitHubConnectionStatus.tsx,            
    DisconnectDialog.tsx, updated RepositorySelectionModal.tsx   
  - docs/epic3complete.md 