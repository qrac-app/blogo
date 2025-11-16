# Token Status Action Fix (Story 3.2)

## Issue
- Convex logs in production showed: `Could not find public function for 'actions/github:tokenStatus'`.
- Frontend referenced actions via `api["actions/github"].tokenStatus` (and similar for listRepositories/listBranches/detectFramework).
- The generated Convex API exports modules by file path (`"actions/github/tokenStatus"`, etc.), so the namespaced `actions/github:*` identifiers did not exist, causing lookups to fail.

## Fix
- Updated GitHub UI components to call the actual generated module paths:
  - `GitHubConnectButton.tsx` now uses `api["actions/github/tokenStatus"].tokenStatus`.
  - `RepositorySelectionModal.tsx` uses:
    - `api["actions/github/listRepositories"].listRepositories`
    - `api["actions/github/listBranches"].listBranches`
    - `api["actions/github/detectFramework"].detectFramework`
    - `api["actions/github/tokenStatus"].tokenStatus`
- No backend changes were needed; the action was already deployed and public.

## Files changed
- `src/components/github/GitHubConnectButton.tsx`
- `src/components/github/RepositorySelectionModal.tsx`

## How to verify
1) Rebuild/redeploy the app (Netlify + Convex prod already pointed).  
2) Log in and open Dashboard.  
3) Click “Connect GitHub” → after redirect back, the token check should succeed (no Convex missing-function errors).  
4) Open repo selector; repo list/branches/framework detection should load without Convex errors.  
5) Confirm Convex logs no longer show the `actions/github:tokenStatus` not found message.
