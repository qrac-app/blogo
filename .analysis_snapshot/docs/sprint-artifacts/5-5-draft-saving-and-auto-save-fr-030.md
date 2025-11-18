# Story 5.5: Draft Saving and Auto-Save (FR-030)
                                                                                                                                                                                        
  Status: drafted                                                                                                                                                                       
                                                                                                                                                                                        
  ## Context Summary                                                                                                                                                                    
  - Story target: 5-5 Draft Saving and Auto-Save (FR-030) for blogs edited via TipTap. [Source: docs/epics.md:1811]                                                                     
  - Outcome: draft content is saved automatically on a schedule and key events, with clear status indicators and robust failure handling to prevent data loss. [Source: docs/           
  epics.md:1821]                                                                                                                                                                        
  - Tech dependencies: TipTap editor events, Convex `blogs.updateDraft` mutation, `blogs` table fields (`content`, `frontmatter`, `seoScore`, `updatedAt`), localStorage for backup,    
  Convex subscriptions for multi-tab sync. [Source: docs/architecture.md:121]
                                                                                                                                                                                        
  ## Story                                                                                                                                                                              
  As a user editing a blog,                                                                                                                                                             
  I want my changes saved automatically,                                                                                                                                                
  so that I never lose work due to browser crash or accidental close.                                                                                                                   
                                                                                                                                                                                        
  ## Acceptance Criteria                                                                                                                                                                
  1. While editing a blog, auto-save triggers in the following cases: every 10 seconds after the last keystroke (debounced), when the editor loses focus (blur event), when navigating  
  away from the page (beforeunload), and when clicking an explicit "Save Draft" button. [Source: docs/epics.md:1821]                                                                    
  2. An auto-save indicator near the editor shows status states: "Saving..." with spinner, "Saved" with green check, "Save failed" with red warning, and displays the last saved time   
  ("Saved 2 minutes ago"). [Source: docs/epics.md:1827]                                                                                                                                 
  3. Each successful save updates Convex `blogs` record: `content` (MDX), `frontmatter` (metadata), `seoScore` (from Story 5.4), and `updatedAt` (timestamp). [Source: docs/            
  epics.md:1833]
  4. Typical saves complete in under 500ms and do not block typing or cursor movement. [Source: docs/epics.md:1839]                                                                     
  5. If a save fails (e.g., network error), the system retries automatically up to 3 times with exponential backoff and shows a persistent error banner if all retries fail. [Source:   
  docs/epics.md:1841]                                                                                                                                                                   
  6. When saves fail, the current editor content is also stored to browser localStorage as a backup so that reloading can restore the latest changes. [Source: docs/epics.md:1844]      
  7. Drafts are preserved across browser sessions and multiple tabs: reloading restores content to last saved state, and concurrent tabs sync via Convex real-time updates. [Source:    
  docs/epics.md:1846]                                                                                                                                                                   
                                                                                                                                                                                        
  ## Tasks / Subtasks                                                                                                                                                                   
  - [ ] Task 1: Implement auto-save triggers and lifecycle (AC:1,4,7)                                                                                                                   
    - [ ] Extend blog editor route to subscribe to TipTap update events and aggregate changes into a debounced `pendingDraft` state.                                                    
    - [ ] Implement auto-save timer (10s after last keystroke) and event listeners for blur, navigation, and manual "Save Draft" button.                                                
    - [ ] Ensure auto-save does not fire if there are no content changes since last successful save.                                                                                    
  - [ ] Task 2: Implement Convex draft save mutation (AC:3,4)                                                                                                                           
    - [ ] Add `blogs.updateDraft` mutation that validates ownership, then updates `content`, `frontmatter`, `seoScore`, and `updatedAt`.                                                
    - [ ] Return a minimal payload with server timestamps and updated `seoScore` (if recalculated server-side).                                                                         
    - [ ] Guarantee idempotency for repeated save requests with identical content.                                                                                                      
  - [ ] Task 3: Auto-save indicator and error handling (AC:2,5,6)                                                                                                                       
    - [ ] Implement auto-save status state machine: idle, saving, success, failed.                                                                                                      
    - [ ] On failure, automatically retry up to 3 times with exponential backoff; show persistent banner when retries exhausted.                                                        
    - [ ] Store current editor state in localStorage when a save fails and/or when leaving the page; on load, prompt user to restore from backup if local backup is newer than server   
  state.                                                                                                                                                                                
  - [ ] Task 4: Real-time sync across tabs (AC:7)                                                                                                                                       
    - [ ] Use Convex subscriptions on `blogs` record to receive updates in other tabs, merging with unsaved local edits carefully.                                                      
    - [ ] Show subtle notification if another tab has updated the draft; avoid silent overwrites.                                                                                       
                                                                                                                                                                                        
  ## Dev Notes                                                                                                                                                                          
  - Separation of concerns: Story 5.2 focuses on editor UX; this story focuses on durability and correctness of draft persistence; do not add new formatting features here.             
  - Network resilience: Treat Convex failures and offline mode similarly—queue changes while offline and flush when connectivity returns where feasible.                                
  - Performance: Use small payloads and debouncing to keep bandwidth usage reasonable for long editing sessions.                                                                        
                                                                                                                                                                                        
  ### Project Structure Notes                                                                                                                                                           
  - Place auto-save hooks in a dedicated editor hook (e.g., `useDraftAutosave`) under `src/components/editor/` or `src/hooks/`, wired into the blog editor route.                       
  - Keep Convex mutations for blogs grouped in `convex/blogs.ts` or similar, and share types via generated Convex API bindings. [Source: docs/architecture.md:92]                       
                                                                                                                                                                                        
  ### References                                                                                                                                                                        
  - docs/epics.md:1811-1849 (Epic 5.5 definition and ACs)                                                                                                                               
  - docs/architecture.md:121 (blogs schema fields)                                                                                                                                      
                                                                                                                                                                                        
  ## Dev Agent Record                                                                                                                                                                   
                                                                                                                                                                                        
  ### Context Reference                                                                                                                                                                 
                                                                                                                                                                                        
  ### Agent Model Used                                                                                                                                                                  
                                                                                                                                                                                        
  ### Debug Log References                                                                                                                                                              
                                                                                                                                                                                        
  ### Completion Notes List                                                                                                                                                             
                                                                                                                                                                                        
  ### File List                                                                                                                                                                         
                                                                                                                                                                                        
  ## Change Log                                                                                                                                                                         
  - 2025-11-16 - Initial draft created for draft saving and auto-save aligned with Epic 5.5 and Convex data model (SM)