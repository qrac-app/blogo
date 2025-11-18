Story 5.3 – 5-3-image-upload-and-ai-regeneration-fr-028.md                                                                                                                            
                                                                                                                                                                                        
  # Story 5.3: Image Upload and AI Regeneration (FR-028)                                                                                                                                
                                                                                                                                                                                        
  Status: in-progress
                                                                                                                                                                                        
  ## Context Summary                                                                                                                                                                    
  - Story target: 5-3 Image Upload and AI Regeneration (FR-028) for blogs edited via TipTap. [Source: docs/epics.md:1701]                                                               
  - Outcome: users can upload custom images, replace the hero image, regenerate hero images via Gemini 2.5 Flash Image, and insert inline images in the editor. [Source: docs/          
  epics.md:1713] [Source: docs/epics.md:1728]                                                                                                                                           
  - Tech dependencies: Convex `blogs` table, Cloudflare R2 storage, Gemini image generation action from Story 4.4, TipTap image extension, SEOSidebar and ImageUploader components.     
  [Source: docs/architecture.md:121] [Source: docs/architecture.md:238] [Source: docs/sprint-artifacts/4-4-gemini-hero-image-generation.md]                                             
                                                                                                                                                                                        
  ## Story                                                                                                                                                                              
  As a user editing a blog,                                                                                                                                                             
  I want to upload custom images or regenerate AI images,                                                                                                                               
  so that visuals match my brand and content perfectly.                                                                                                                                 
                                                                                                                                                                                        
  ## Acceptance Criteria                                                                                                                                                                
  1. When I click "Upload Image" in the editor, a file picker opens allowing `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif` up to 5MB, and the selected file uploads to Cloudflare R2 with a  
  visible progress indicator. [Source: docs/epics.md:1713]                                                                                                                              
  2. Once upload completes, the image is inserted at the cursor position in the TipTap editor as a responsive inline image with alt text prompt shown immediately. [Source: docs/       
  epics.md:1719]                                                                                                                                                                        
  3. From the sidebar, "Replace Hero Image" uses the same upload flow but updates `blogs.heroImageUrl` and updates the hero image in the live preview. [Source: docs/epics.md:1722]     
  4. From the sidebar, "Regenerate Hero Image" opens a modal that lets me optionally describe the desired image; if left blank, the blog title and category are used as prompt. [Source:
  docs/epics.md:1728]                                                                                                                                                                   
  5. Regenerating hero image calls the existing Gemini 2.5 Flash Image pipeline, shows a loading state ("Generating new image..."), uploads the new image to R2, updates                
  `blogs.heroImageUrl`, and preserves the old image in version history (for rollback) while swapping the visible hero image. [Source: docs/epics.md:1731] [Source: docs/sprint-         
  artifacts/4-4-gemini-hero-image-generation.md]                                                                                                                                        
  6. Inline image insertion supports both uploaded files and external URLs; images are rendered responsive in editor and preview and can be resized and aligned (left, center, right)   
  via TipTap image node controls. [Source: docs/epics.md:1736]                                                                                                                          
  7. All image operations complete within reasonable time: uploads and regenerations show progress and never leave the UI in an ambiguous state; errors (upload failure, Gemini error)  
  show clear, actionable messages and do not break the editor.                                                                                                                          
                                                                                                                                                                                        
  ## Tasks / Subtasks                                                                                                                                                                   
  - [x] Task 1: Implement ImageUploader component and R2 integration (AC:1,2,6,7)                                                                                                       
    - [x] Inline/hero uploads via Convex R2 action with 5MB guard; progress shown via button spinners.                                                                                  
    - [x] Alt prompt and TipTap insertion after upload.                                                                                                                                 
    - [x] Hero uploads update `blogs.heroImageUrl` and preview.                                                                                                                         
  - [x] Task 2: Add TipTap image controls (AC:2,6)                                                                                                                                      
    - [x] Toolbar button inserts uploaded image or URL; images render responsive in preview.                                                                                            
  - [x] Task 3: Implement hero image replace and regenerate flows (AC:3,4,5,7)                                                                                                          
    - [x] Hero replace uses upload flow; regenerate calls Gemini pipeline with prompt, updates hero, records history.                                                                   
  - [x] Task 4: Error handling and UX polish (AC:7)                                                                                                                                     
    - [x] Toasts and button states for upload/regenerate errors; disable while running.                                                                                                 
                                                                                                                                                                                        
  ## Dev Notes                                                                                                                                                                          
  - Reuse: The Gemini integration and R2 configuration from Story 4.4 should not be reimplemented; instead, call existing Convex actions and helpers.                                   
  - Storage strategy: Store hero image URLs in `blogs.heroImageUrl` and inline images as standard image URLs within MDX content; avoid storing base64 blobs client-side.                
  - Accessibility: Always prompt for alt text when inserting images; enforce alt text for hero images and warn when empty.                                                              
  - Cost awareness: Call out that each regeneration costs ~$0.039; guard against accidental spamming (e.g., disable button while running, optional confirmation).                       
  - Future extension: Version history could later support full revert UI; for now, keep data model simple (e.g., `previousHeroImageUrl`).                                               
                                                                                                                                                                                        
  ### Project Structure Notes                                                                                                                                                           
  - Place image-specific components in `src/components/editor/` to keep the editor feature cohesive. [Source: docs/architecture.md:238]
  - Add Convex helpers in `convex/images.ts` or similar, keeping upload and cleanup logic shared between generation and editing flows. [Source: docs/architecture.md:92]                
                                                                                                                                                                                        
  ### References                                                                                                                                                                        
  - docs/epics.md:1701-1740 (Epic 5.3 definition and ACs)                                                                                                                               
  - docs/sprint-artifacts/4-4-gemini-hero-image-generation.md (Gemini + R2 pipeline)                                                                                                    
  - docs/architecture.md:238,311 (editor components and epic mapping)                                                                                                                   
                                                                                                                                                                                        
  ## Dev Agent Record                                                                                                                                                                   
                                                                                                                                                                                        
  ### Context Reference                                                                                                                                                                 
                                                                                                                                                                                        
  ### Agent Model Used                                                                                                                                                                  
                                                                                                                                                                                        
### Debug Log References                                                                                                                                                              
- Inline image upload with alt prompt and TipTap insertion; hero replace upload and AI regenerate with spinners and history.                                                            
- R2 upload action added; hero mutations track regeneration counts/history.                                                                                                            

### Completion Notes List                                                                                                                                                             
- Inline/hero image workflows functional with Convex + R2; prompt-based AI regeneration wired to Gemini action.                                                                        
- Upload size/type guarded; user feedback via spinners/toasts.                                                                                                                         

### File List                                                                                                                                                                         
- convex/actions/uploads/uploadImage.ts
- convex/mutations/blogs.ts
- convex/schema.ts
- src/routes/dashboard/blogs.$blogId.tsx

## Change Log                                                                                                                                                                         
- 2025-11-16 - Initial draft created for image upload and hero regeneration aligned with Epic 5.3 and Story 4.4 pipeline (SM).
- 2025-11-17 - Implemented inline/hero uploads, AI regenerate flow, and hero history; marked in-progress (Alicia).
