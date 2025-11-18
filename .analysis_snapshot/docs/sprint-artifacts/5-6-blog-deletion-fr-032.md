# Story 5.6: Blog Deletion (FR-032)                                                                                                                                                   
                                                                                                                                                                                        
  Status: drafted                                                                                                                                                                       
                                                                                                                                                                                        
  ## Context Summary                                                                                                                                                                    
  - Story target: 5-6 Blog Deletion (FR-032) for managing unwanted drafts and scheduled blogs. [Source: docs/epics.md:1867]                                                             
  - Outcome: users can safely delete drafts, scheduled, and failed blogs with clear confirmation, storage cleanup, and optional soft-delete/trash behavior. [Source: docs/epics.md:1873]  - Tech dependencies: Convex `blogs.delete` mutation, R2 image deletion helpers, shadcn/ui `AlertDialog`, Convex scheduled function for permanent deletion after retention window.     
  [Source: docs/epics.md:1905] [Source: docs/architecture.md:92]                                                                                                                        
                                                                                                                                                                                        
  ## Story                                                                                                                                                                              
  As a user,                                                                                                                                                                            
  I want to delete unwanted blogs,
  so that my blog list stays organized.                                                                                                                                                 
                                                                                                                                                                                        
  ## Acceptance Criteria                                                                                                                                                                
  1. From list or editor views, when I click a "Delete" action for a blog in Draft, Scheduled, or Failed status, a confirmation modal appears showing the blog title and clear warnings 
  ("Delete this blog?", "This action cannot be undone") with Cancel and destructive Delete buttons. [Source: docs/epics.md:1875] [Source: docs/epics.md:1881]                           
  2. Confirming Delete removes the blog from Convex `blogs` table (or marks as soft-deleted), removes associated images from R2 (hero + inline images where tracked), removes it from   
  the UI list immediately, and shows a "Blog deleted" toast. [Source: docs/epics.md:1883]                                                                                               
  3. Normal deletion completes in under 2 seconds end-to-end. [Source: docs/epics.md:1889]                                                                                              
  4. Published blogs cannot be hard-deleted; they may be archived in the future but are not in scope for this story. [Source: docs/epics.md:1892]                                       
  5. Failed blogs can be deleted like drafts. [Source: docs/epics.md:1893]                                                                                                              
  6. Batch deletion from the list view is supported: I can select multiple blogs (via checkboxes or similar) and delete them in one operation, with a single confirmation modal         
  summarizing the count. [Source: docs/epics.md:1894]                                                                                                                                   
  7. Soft-delete (optional but recommended): deleted blogs are marked with status "deleted" and hidden from normal queries but stored in a trash view for 30 days; a Convex scheduled   
  function permanently deletes them afterward. [Source: docs/epics.md:1896]                                                                                                             
  8. If a blog is scheduled, deletion first cancels any scheduled publish operations to avoid dangling jobs. [Source: docs/epics.md:1901]                                               
                                                                                                                                                                                        
  ## Tasks / Subtasks                                                                                                                                                                   
  - [ ] Task 1: Implement single-blog deletion flow (AC:1,2,3,4,5)                                                                                                                      
    - [ ] Add delete actions to blog list items and blog editor header; ensure they are only enabled for allowed statuses (Draft, Scheduled, Failed).                                   
    - [ ] Use shadcn/ui `AlertDialog` to display confirmation modal with blog title and warnings.                                                                                       
    - [ ] Implement `blogs.delete` mutation (or `blogs.softDelete`) that validates ownership, deletes or marks the blog as deleted, and returns success/failure.                        
    - [ ] On success, optimistically remove blog from UI list and show "Blog deleted" toast.                                                                                            
  - [ ] Task 2: Implement batch deletion (AC:6,7)                                                                                                                                       
    - [ ] Add multi-select support in the blog list (checkboxes + bulk actions bar).                                                                                                    
    - [ ] Accept an array of blogIds in a Convex mutation and perform deletion/soft-deletion in a loop with proper error handling.                                                      
    - [ ] Show summary in confirmation modal and a success toast indicating how many blogs were deleted.                                                                                
  - [ ] Task 3: R2 image cleanup and scheduled publish cancellation (AC:2,7,8)                                                                                                          
    - [ ] Track image keys for hero and inline images and delete them from R2 as part of deletion flow using existing R2 utilities.                                                     
    - [ ] If blog has scheduled publish, call appropriate Convex workflow/cron cancellation function before marking as deleted.                                                         
    - [ ] Implement soft-delete behavior with a `deleted` status and `deletedAt` timestamp, with a Convex scheduled job that permanently deletes after 30 days.                         
                                                                                                                                                                                        
  ## Dev Notes                                                                                                                                                                          
  - Safety first: Ensure we never delete published blogs in this story; any UI for published blog deletion should be disabled or point to a future archive feature.                     
  - Audit trail: Consider logging deletion events with userId and blogId for potential audit/debug purposes.                                                                            
  - Idempotency: Batch deletion should handle partially deleted sets gracefully (e.g., if one blog fails to delete, others still succeed with clear feedback).                          
                                                                                                                                                                                        
  ### Project Structure Notes                                                                                                                                                           
  - Keep deletion-related Convex logic in `convex/blogs.ts` or a deletion-focused module, and share types via generated Convex bindings.                                                
  - Place list-level batch actions in the same component tree as the blog list from Story 5.1 to ensure UX consistency.                                                                 
                                                                                                                                                                                        
  ### References                                                                                                                                                                        
  - docs/epics.md:1867-1903 (Epic 5.6 definition and ACs)                                                                                                                               
  - docs/architecture.md:92 (Convex functions organization)                                                                                                                             
                                                                                                                                                                                        
  ## Dev Agent Record                                                                                                                                                                   
                                                                                                                                                                                        
  ### Context Reference                                                                                                                                                                 

  ### Agent Model Used                                                                                                                                                                  

  ### Debug Log References                                                                                                                                                              
                                                                                                                                                                                        
  ### Completion Notes List                                                                                                                                                             
                                                                                                                                                                                        
  ### File List                                                                                                                                                                         
                                                                                                                                                                                        
  ## Change Log                                                                                                                                                                         
  - 2025-11-16 - Initial draft created for blog deletion aligned with Epic 5.6 and Convex + R2 cleanup patterns (SM).