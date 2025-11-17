# Story 7.3: Live Site URL and Deployment Confirmation

Status: in-progress

## Story
As a user who published a blog,
I want a link to the live blog post,
so that I can verify it's published correctly and share it.

## Acceptance Criteria
1. On successful deployment, surface live URL constructed from configured domain and blog slug (default from GitHub Pages/Netlify/Vercel) with prominent "View Live Blog" action. [Source: docs/epics.md:2509] [Source: docs/PRD.md:489-493]
2. Blog card shows green Published badge, published timestamp, live URL link, and share actions (Twitter, LinkedIn, Copy Link). [Source: docs/epics.md:2521]
3. Published list includes thumbnail, title, SEO score, published date, live URL, and actions (View Live, Duplicate, Archive). [Source: docs/epics.md:2527]
4. Validate URL availability (HTTP 200) and warn if unreachable: "Blog committed but not yet live. Framework may need rebuild." [Source: docs/epics.md:2532]
5. Settings allow overriding domain; default is detected from deployment provider; validation and link generation respect override. [Source: docs/epics.md:2537] [Source: docs/architecture.md:1161]

## Tasks / Subtasks
- [x] AC1,5: Detect deployment domain from GitHub Pages or Netlify/Vercel and store override in `githubConnections.customDomain`; default to detected domain. [Source: docs/architecture.md:1161]
- [x] AC1,3: Build live URL `${domain}/blog/${slug}` via publish slug generator; surface in success state and published list. [Source: docs/PRD.md:489-493]
- [x] AC1,2: Update success UI with Published badge, timestamp, View Live button (new tab), and share buttons (Twitter, LinkedIn, Copy Link).
- [x] AC3: Extend published list to show thumbnail, SEO score, published date, live URL, and actions (View, Duplicate, Archive).
- [x] AC4: Add optional URL validation (HTTP 200) after deploy; show warning and troubleshooting link on 404/unreachable.
- [ ] Testing: URL builder with custom/auto domains, share actions, published list fields, and warning state on failed validation.

## Dev Notes
- Learnings from Previous Story: None (no prior Epic 7 story completed).
- Domain detection should read provider metadata; default Netlify domain but allow override in settings for other hosts. [Source: docs/architecture.md:1161]
- Reuse deployment progress outputs to detect completion, then run non-blocking URL validation; surface warning if unreachable. [Source: docs/architecture.md:1205]
- Store live URL and published timestamp on `blogs`; enforce HTTPS and sanitize to prevent injection. [Source: docs/architecture.md:820]
- Share buttons should reuse existing UI components and avoid exposing tokens; use secure clipboard API for copy action.
- Testing: cover URL builder, validation warning, share links, and published list renders with SEO score/thumbnail.

### Project Structure Notes
- Domain settings under `src/routes/dashboard/settings.tsx`; persist to `githubConnections` via Convex mutations. [Source: docs/architecture.md:185]
- Publish success UI component adjacent to deployment status UI; share utilities in `src/components/publish/ShareButtons.tsx`.
- Keep URL validation in backend action for consistency and rate limiting; surface result via publish workflow event/log.

### References
- [Source: docs/epics.md#story-7-3-live-site-url-and-deployment-confirmation-fr-048]
- [Source: docs/PRD.md:489]
- [Source: docs/architecture.md:1161]
- [Source: docs/architecture.md:1205]

## Dev Agent Record

### Context Reference
- Story Context: docs/sprint-artifacts/7-3-live-site-url-and-deployment-confirmation-fr-048.context.xml

### Agent Model Used
GPT-5 (Codex CLI)

### Debug Log References
- Implemented live URL generation from provider/custom domain and stored on blogs; commitBlog validates reachability and logs warnings when unreachable.
- Added Domain settings override, publish success dialog live link + share buttons, and published list live URL + share/Archive/View actions.
- Unit tests added for domain/URL helper; Vitest still failing at startup (TanStack Start plugin client undefined) – tests pending rerun.

### Completion Notes List
- Live URL now produced per publish, stored on blogs, and surfaced in publish dialog and published list with share actions.
- Domain override added to settings (persists to GitHub connection); default falls back to deployment origin.
- Reachability check added post-publish to log warning if URL not yet live; non-blocking for success state.
- Tests blocked by TanStack Start plugin startup error; rerun required after fixing toolchain.

### File List
- convex/schema.ts
- convex/actions/github/commitBlog.ts
- convex/mutations/blogs.ts
- convex/mutations/github.ts
- convex/queries/progress.ts
- convex/lib/publish.ts
- convex/lib/publish.test.ts
- src/components/publish/DeploymentStatus.tsx
- src/components/publish/ShareButtons.tsx
- src/components/settings/DomainSettings.tsx
- src/routes/dashboard/blogs.tsx
- src/routes/dashboard/settings.tsx
- docs/sprint-artifacts/7-3-live-site-url-and-deployment-confirmation-fr-048.context.xml

## Change Log
- Added live URL computation/storage and reachability warning in publish flow; Domain override persisted.
- Publish dialog and published list now display live links, share buttons, and archive/view actions.
- Added domain URL helper tests; Vitest still failing to start due to TanStack Start plugin configuration.
