Story 5.4 – 5-4-live-preview-and-seo-score-recalculation-fr-029-fr-031.md                                                                                                             
                                                                                                                                                                                        
  # Story 5.4: Live Preview and SEO Score Recalculation (FR-029, FR-031)                                                                                                                
                                                                                                                                                                                        
  Status: in-progress
                                                                                                                                                                                        
  ## Context Summary                                                                                                                                                                    
  - Story target: 5-4 Live Preview and SEO Score Recalculation for blogs edited with TipTap. [Source: docs/epics.md:1761]                                                               
  - Outcome: real-time MDX preview panel and continuously updated SEO score with breakdown and suggestions as content changes. [Source: docs/epics.md:1771] [Source: docs/epics.md:1777]  - Tech dependencies: TipTap editor from Story 5.2, SEO scoring algorithm from Story 4.5, SEOSidebar component, Convex `seo.calculateScore` function and blogs table field `seoScore`. 
  [Source: docs/architecture.md:311] [Source: docs/architecture.md:121]                                                                                                                 
                                                                                                                                                                                        
  ## Story                                                                                                                                                                              
  As a user editing a blog,                                                                                                                                                             
  I want to see live preview and updated SEO score,                                                                                                                                     
  so that I know my changes improve content quality.                                                                                                                                    

  ## Acceptance Criteria                                                                                                                                                                
  1. While editing a blog in TipTap, a preview pane (or toggleable preview mode) renders the blog exactly as it will appear on the user's site using the same MDX renderer as           
  production. [Source: docs/epics.md:1771]                                                                                                                                              
  2. The preview updates in near real-time as I type (or via a short debounce), correctly rendering headings, lists, links, images, and other MDX features. [Source: docs/epics.md:1772]  3. Optionally, preview scroll position tracks roughly with the editor scroll position to keep the current editing area visible (nice-to-have). [Source: docs/epics.md:1775]           
  4. SEO score is displayed in a sidebar widget with a numeric score and category breakdown (e.g., keyword usage, readability, length). [Source: docs/epics.md:1777]                    
  5. After I stop typing, SEO score is recalculated with a 2-second debounce; recalculation completes in under 1 second for typical blog length. [Source: docs/epics.md:1778] [Source:  
  docs/epics.md:1790]                                                                                                                                                                   
  6. The score widget highlights improvements and regressions between previous and current scores using arrows/colors (green up, red down, gray no change). [Source: docs/epics.md:1785]  7. When the score drops below 80, the panel shows targeted suggestions such as "Add more headings," "Use the keyword '{keyword}' more naturally," or "Shorten sentences to improve    
  readability." [Source: docs/epics.md:1792]                                                                                                                                            
  8. Preview-only mode (full-screen preview) is available for distraction-free review of the blog content, and users can switch back to edit/split modes without losing unsaved changes.
  [Source: docs/epics.md:1797]                                                                                                                                                          
                                                                                                                                                                                        
  ## Tasks / Subtasks                                                                                                                                                                   
  - [x] Task 1: Implement preview panel (AC:1,2,3,8)                                                                                                                                
    - [x] Editor renders live preview (sanitized) with Edit / Preview / Split modes and full preview toggle; debounced via state updates.
  - [x] Task 2: Connect SEO scoring (AC:4,5,6,7)
    - [x] Integrated Convex `calculateSeoScore` with 2s debounce; delta indicator, suggestions when <80.
  - [ ] Task 3: Performance and UX guardrails (AC:2,5,7)
    - [ ] Add rate-limit guard and ensure scoring under 1s; improve error fallback messaging.

  ## Dev Notes
  - Shared rendering: Reuse the same MDX renderer components used in the published blog route to avoid divergence between preview and live site. [Source: docs/architecture.md:311]     
  - Convex interactions: Prefer an action or mutation that both returns a new score and persists it to the blog record; avoid computing scores solely on the client to keep data        
  consistent.
  - Debounce design: Use separate debounces for preview rendering and SEO scoring; scoring can be slower and more expensive than visual updates.
  - UI cohesion: Keep SEO sidebar visually connected to the preview mode, so users understand why a score changed after an edit.

  ### Project Structure Notes
  - Implement SEO-related UI under `src/components/editor/SEOSidebar.tsx`, referenced by the blog editor route. [Source: docs/architecture.md:238]
  - Place SEO API integration in a dedicated Convex module (`convex/seo.ts`) with a single exported `calculateScore` function and well-defined return type for breakdown data. [Source: 
  docs/architecture.md:92]

  ### References
  - docs/epics.md:1761-1799 (Epic 5.4 definition and ACs)
  - docs/architecture.md:311 (Epic 5 mapping to SEOSidebar and blogs/seo functions)

  ## Dev Agent Record

  ### Context Reference

  ### Agent Model Used

  ### Debug Log References

  ### Completion Notes List

  ### File List

  ## Change Log
  - 2025-11-16 - Initial draft created for live preview and SEO score recalculation aligned with Epic 5.4 and Story 4.5 (SM).
