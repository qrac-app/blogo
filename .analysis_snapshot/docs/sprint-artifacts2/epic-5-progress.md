# Epic 5 Progress (Dev Notes)

## Completed / Updated
- **Story 5.2 (TipTap Editor)**: Client-only TipTap editor with toolbar, shortcuts, split/preview/full-preview modes; markdown⇆HTML round-trip (marked/turndown) with DOMPurify sanitization. Auto-save (debounced, blur, beforeunload), retry/backoff, localStorage backup, status UI. Save & Export writes to Convex and `content/posts/{slug}.mdx` (frontmatter+body) for Content Collections.
- **Story 5.3 (Images)**: Inline image upload (5MB guard, alt prompt) inserts into editor; hero replace upload and AI regenerate (Gemini) with prompt, progress states, and hero history. R2 upload action added.
- **Story 5.4 (Preview/SEO)**: Live preview wired to editor content; SEO score recalculates with 2s debounce, delta indicator, suggestions when <80.
- **Story 5.5 (Auto-save)**: Auto-save triggers, status UI, retries/backoff, local backup implemented (integrated in editor flow).
- **List View Enhancements**: Bulk select delete/duplicate; soft-delete status; duplication mutation; filters exclude deleted.

## Key Files
- `src/routes/dashboard/blogs.$blogId.tsx` — editor, uploads, hero regenerate, auto-save, preview, SEO, export.
- `src/routes/dashboard/blogs.tsx` — bulk delete/duplicate, select controls.
- `convex/mutations/blogs.ts` — updateContent (with seoScore), deleteBlog (soft), duplicateBlog, hero history.
- `convex/actions/uploads/uploadImage.ts` — R2 upload action.
- `convex/schema.ts` — adds heroHistory, deleted status.
- `content-collections.ts` + `content/posts/` — export target.
- Story docs: 5.2 set to review; 5.3/5.4 in-progress updates; 5.5 pending doc update.

## Next Steps (Epic 5)
1) Finish 5.3 polish: dedicated ImageUploader component, clearer progress/error UI, hero version visibility.  
2) Finish 5.4: add rate-limit guard for SEO, ensure <1s scoring, optional scroll sync.  
3) Finalize 5.5 doc status to review.  
4) Implement 5.6 deletion (R2 cleanup, batch UX, optional soft-delete retention) and 5.7 duplication flow (navigate to new draft, quota handling).  
5) Run sanity checks/lint after changes; update sprint-status and story files to review when each is done.
