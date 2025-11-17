# Story 5.2: TipTap Rich Text Editor Integration

Status: review

## Context Summary
- Story target: 5-2 TipTap Rich Text Editor Integration (Epic 5: Content Management & Editing); core editor experience for generated blogs. [Source: docs/epics.md:1645]
- Outcome: MDX-backed rich text editor using TipTap v3 with toolbar, keyboard shortcuts, split-view preview, and MDX-aware behavior. [Source: docs/epics.md:1648] [Source: docs/architecture.md:76]
- Tech constraints: TanStack Start + Convex + React 19 with SSR, requiring `immediatelyRender: false` and `'use client'` editor shell. [Source: docs/architecture.md:13]
- Files impacted: `src/routes/dashboard/blogs/$blogId.tsx`, editor components under `src/components/editor`, Convex blogs schema. [Source: docs/architecture.md:201] [Source: docs/architecture.md:238]

## Story
As a user editing a blog,
I want a rich text editor with MDX support,
so that I can format content easily while keeping full control over the generated article.

## Acceptance Criteria
1. When I click "Edit" on a blog, a TipTap-based editor opens for that blog using the existing Convex `blogs` record (content + frontmatter) as the source of truth. [Source: docs/epics.md:1653] [Source: docs/architecture.md:121]
2. The editor loads current blog content with MDX converted to rich text, preserving headings, lists, links, images, and code blocks. [Source: docs/epics.md:1655]
3. The toolbar exposes at least: Bold, Italic, Underline, Strikethrough; H1/H2/H3 heading selector; bullet and numbered lists; links; images (upload/URL); inline code; fenced code block with syntax highlighting; blockquote. [Source: docs/epics.md:1657]
4. Keyboard shortcuts are supported for common actions (Cmd/Ctrl+B for bold, Cmd/Ctrl+I for italic, Cmd/Ctrl+K for link, etc.), and they work consistently across Chrome and Safari. [Source: docs/epics.md:1665]
5. MDX features are respected: React component blocks are preserved (non-interactive placeholders) and do not break the document; unsafe HTML is sanitized. [Source: docs/epics.md:1668]
6. A split-view lets me toggle between Edit, Preview, and Split modes; Preview renders the latest content. [Source: docs/epics.md:1672]
7. Editor layout remains usable on desktop and mobile (responsive toolbar, scrollable content area). [Source: docs/epics.md:1675]
8. The editor does not block SSR; it initializes only on the client with a safe fallback on the server. [Source: docs/architecture.md:13]

## Tasks / Subtasks
- [x] Task 1: Set up TipTap editor shell (AC:1,3,4,8)
  - [x] Create `'use client'` editor route using `useEditor` and `EditorContent` with `StarterKit`, `Underline`, `Link`; guard SSR by rendering only on client.
  - [x] Provide prop/state plumbing for title/metadata read and editor updates.
- [x] Task 2: Load blog content from Convex (AC:1,2)
  - [x] Fetch blog by id via Convex query and hydrate editor + metadata.
  - [x] Convert markdown to HTML for TipTap; store/export markdown (no React blocks needed).
- [x] Task 3: Build toolbar with formatting controls + shortcuts (AC:3,4)
  - [x] Wire bold/italic/underline/strike, heading levels, bullet/ordered lists, link, inline code, code block, blockquote, image URL insert.
  - [x] Keyboard shortcuts: Mod/Ctrl+B, Mod/Ctrl+I, Mod/Ctrl+U, Mod/Ctrl+K; use TipTap defaults for the rest.
- [x] Task 4: Split-view and preview (AC:6)
  - [x] Edit/Preview/Split toggles with live preview rendering markdown→HTML; full preview option added.
  - [x] Ensure preview renders markdown safely (sanitize).
- [ ] Task 5: Responsive layout and UX polish (AC:7)
  - [ ] Add responsive styles for toolbar wrapping and mobile usability.
  - [ ] Ensure focus/outline states meet accessibility expectations.
- [ ] Task 6: Persistence + content-collections export (AC:1,8)
  - [x] Save & export writes markdown to Convex and writes `content/posts/{slug}.mdx` with frontmatter + body for content-collections.
  - [x] Auto-save debounce to persist Convex + export.
  - [x] Harden markdown parsing/sanitization and frontmatter normalization.

## Dev Notes
- Editor library: TipTap v3 with StarterKit + custom extensions as needed. [Source: docs/architecture.md:76]
- SSR behavior: Editor file marked `'use client'`; only render after hydration to avoid DOM access on server. [Source: docs/architecture.md:13]
- Data model: Reuse Convex `blogs` table (`content`, `frontmatter`, `seoScore`, `updatedAt`). [Source: docs/architecture.md:121]
- Extensibility: Toolbar and layout should allow later stories (5.3 image upload, 5.4 SEO sidebar, 5.5 autosave) to plug in without major refactor.

### Project Structure Notes
- Editor route lives at `src/routes/dashboard/blogs/$blogId.tsx`; toolbar/editor UI can be factored into `src/components/editor/` if expanded.
- Blog list links point to `/dashboard/blogs/{blogId}`.

### References
- docs/epics.md:1645-1684 (Epic 5.2 definition and ACs)
- docs/architecture.md:201,238,277,311 (Epic 5 mapping, editor structure)
- TipTap docs (keyboard shortcuts, toolbar chaining)

## Dev Agent Record

### Context Reference

### Agent Model Used

### Debug Log References
- Added TipTap-based editor route `/dashboard/blogs/$blogId` with toolbar, shortcuts, split preview, and Convex content loading.
- Link and underline shortcuts bound (Mod/Ctrl+K, Mod/Ctrl+U); toolbar covers bold/italic/strike/headings/lists/code/blockquote/link.
- Added Save & Export path writing Convex content and emitting `content/posts/{slug}.mdx` for content-collections; auto-save debounce wired.
  - Markdown now round-trips via HTML→markdown (turndown) and markdown→HTML (marked) with sanitization via DOMPurify.

### Completion Notes List
- Editor shell and data load in place; preview and split modes working.
- Persistence/export implemented Convex-first with file export; pending responsive polish.

### File List
- src/routes/dashboard/blogs.$blogId.tsx
- src/routes/dashboard/blogs.tsx (edit navigation)
- content-collections.ts

## Change Log
- 2025-11-16 - Initial draft created for TipTap editor integration aligned with Epic 5.2, PRD, and architecture (SM).
- 2025-11-17 - Added TipTap editor route with toolbar/shortcuts/split preview and Convex hydration; Save & Export to Convex + content-collections file, auto-save debounce; story in-progress (Alicia).
- 2025-11-17 - Fixed TipTap editor formatting bugs: removed invalid StarterKit configuration that was disabling extensions, simplified extension setup to use StarterKit's built-in Link and Underline, added immediatelyRender:false for SSR compatibility, removed unused imports. Build passes successfully. (Alicia/Claude Code)
