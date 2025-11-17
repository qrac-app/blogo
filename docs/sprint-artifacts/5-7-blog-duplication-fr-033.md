# Story 5.7: Blog Duplication (FR-033)                                                                                                                                                
                                                                                                                                                                                        
  Status: drafted                                                                                                                                                                       
                                                                                                                                                                                        
  ## Context Summary                                                                                                                                                                    
  - Story target: 5-7 Blog Duplication (FR-033) for quickly creating variations or templates from existing blogs. [Source: docs/epics.md:1915]                                          
  - Outcome: users can duplicate any blog into a new draft with copied content, metadata, and hero image, ready for independent editing. [Source: docs/epics.md:1923]                   
  - Tech dependencies: Convex `blogs.duplicate` mutation, blog editor route (`src/routes/blog/$blogId.tsx`), TipTap editor from Story 5.2, image handling from Story 5.3, usage/quota   
  logic from Epic 9 (for "does not count against quota"). [Source: docs/epics.md:1944] [Source: docs/architecture.md:311]                                                               
                                                                                                                                                                                        
  ## Story                                                                                                                                                                              
  As a user,                                                                                                                                                                            
  I want to duplicate existing blogs,                                                                                                                                                   
  so that I can create variations or templates quickly.                                                                                                                                 
                                                                                                                                                                                        
  ## Acceptance Criteria                                                                                                                                                                
  1. From list or editor view, when I click "Duplicate" on a blog in any status, a new blog record is created that copies title, content (MDX), frontmatter, and hero image URL from the
  original. [Source: docs/epics.md:1923] [Source: docs/epics.md:1926]                                                                                                                   
  2. The new blog has status "draft", a new blogId, and a new createdAt timestamp; title is suffixed with " (Copy)" to avoid confusion. [Source: docs/epics.md:1928] [Source: docs/     
  epics.md:1929]                                                                                                                                                                        
  3. Immediately after duplication, I am navigated to the editor for the new blog and can edit title, content, and images independently without affecting the original. [Source: docs/  
  epics.md:1933] [Source: docs/epics.md:1935]                                                                                                                                           
  4. Duplication completes in under 3 seconds end-to-end and shows a small toast confirming creation. [Source: docs/epics.md:1937]                                                      
  5. Use cases supported include: creating blog series with similar structure, preparing templates for future content, and A/B testing variants (future). [Source: docs/epics.md:1939]  
  6. Duplicating blogs does not count as additional "generated" content for usage quota purposes; only AI generation affects quotas. [Source: docs/epics.md:1944]                       
                                                                                                                                                                                        
  ## Tasks / Subtasks                                                                                                                                                                   
  - [ ] Task 1: Implement Convex duplication mutation (AC:1,2,6)
    - [ ] Add `blogs.duplicate` mutation that takes `blogId` and `userId`, validates access, and creates a new blog record with copied content, frontmatter, hero image URL, and        
  normalized status ("draft").                                                                                                                                                          
    - [ ] Suffix copied title with " (Copy)" and set fresh `createdAt` and `updatedAt` timestamps; reset any generation or publication-specific fields as appropriate.                  
    - [ ] Ensure this operation does not increment any "blogs generated" quota fields (usage metrics remain unchanged).                                                                 
  - [ ] Task 2: Wire UI actions and navigation (AC:1,3,4)                                                                                                                               
    - [ ] Add "Duplicate" action to blog list rows and blog editor header, available for all statuses.                                                                                  
    - [ ] After successful duplication, redirect to the new blog editor route (`/blog/:newId`) and highlight that this is a copy.                                                       
    - [ ] Display success toast with a link back to the original blog for quick comparison.                                                                                             
  - [ ] Task 3: Image and metadata handling (AC:1,5)                                                                                                                                    
    - [ ] Ensure hero image is reused safely (same URL) or, if needed, allow future enhancement to duplicate files in R2.                                                               
    - [ ] Copy relevant SEO metadata and tags but avoid copying scheduling/publishing metadata that could inadvertently schedule the duplicate.                                         
                                                                                                                                                                                        
  ## Dev Notes                                                                                                                                                                          
  - Consistency: Ensure the duplicated blog behaves identically to a newly generated blog in terms of editing, scheduling, and publishing flows.                                        
  - Safety: Guard against repeated rapid clicks on Duplicate creating many copies; disable while mutation is in flight.                                                                 
  - Future: For A/B testing, we may later tag duplicates with a link to the original for analytics; this story does not require analytics wiring yet.                                   
                                                                                                                                                                                        
  ### Project Structure Notes                                                                                                                                                           
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.                                      
  - Consistency: Ensure the duplicated blog behaves identically to a newly generated blog in terms of editing, scheduling, and publishing flows.
  - Safety: Guard against repeated rapid clicks on Duplicate creating many copies; disable while mutation is in flight.
  - Future: For A/B testing, we may later tag duplicates with a link to the original for analytics; this story does not require analytics wiring yet.

  ### Project Structure Notes
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  ### References
  - docs/epics.md:1915-1947 (Epic 5.7 definition and ACs)
  - docs/architecture.md:311 (Epic 5 mapping)

  - Safety: Guard against repeated rapid clicks on Duplicate creating many copies; disable while mutation is in flight.
  - Future: For A/B testing, we may later tag duplicates with a link to the original for analytics; this story does not require analytics wiring yet.

  ### Project Structure Notes
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  - Future: For A/B testing, we may later tag duplicates with a link to the original for analytics; this story does not require analytics wiring yet.

  ### Project Structure Notes
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.


  ### Project Structure Notes
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  ### Project Structure Notes
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  ### References
  - Keep duplication logic in `convex/blogs.ts` and export through the generated Convex client for easy consumption in list and editor components.
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  ### References
  - docs/epics.md:1915-1947 (Epic 5.7 definition and ACs)
  - Place Duplicate actions within the same action group as Delete/Edit to keep UI consistent with stories 5.1 and 5.6.

  ### References
  - docs/epics.md:1915-1947 (Epic 5.7 definition and ACs)
  - docs/architecture.md:311 (Epic 5 mapping)
  ### References
  - docs/epics.md:1915-1947 (Epic 5.7 definition and ACs)
  - docs/architecture.md:311 (Epic 5 mapping)
  - docs/epics.md:1915-1947 (Epic 5.7 definition and ACs)
  - docs/architecture.md:311 (Epic 5 mapping)
  - docs/architecture.md:311 (Epic 5 mapping)
  ## Dev Agent Record

  ### Context Reference

  ### Agent Model Used

  ### Debug Log References

  ### Completion Notes List

  ### File List

  ## Change Log
  - 2025-11-16 - Initial draft created for blog duplication aligned with Epic 5.7 and quota requirements (SM).