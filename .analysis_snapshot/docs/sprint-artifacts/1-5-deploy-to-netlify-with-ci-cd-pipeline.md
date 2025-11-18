# Story 1.5: Deploy to Netlify with CI/CD Pipeline

Status: drafted

## Story

As a **developer**,  
I want **the application deployed to Netlify with automated deployments**,  
so that **changes are live immediately and the app is demo-ready**.

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|-------------------|
| AC-1 | Application deployed and accessible at public Netlify URL | Browse to deployed URL, verify homepage loads |
| AC-2 | GitHub repository connected for automatic deployments | Push to main triggers new deployment |
| AC-3 | Environment variables configured in Netlify dashboard | All required env vars present |
| AC-4 | Production GitHub OAuth app created with Netlify callback URL | OAuth flow works in production |
| AC-5 | Homepage loads in <2 seconds | Test with Lighthouse/WebPageTest |
| AC-6 | No console errors or build warnings | Check browser console and build logs |

## Tasks / Subtasks

- [ ] **Task 1: Prepare for Production Build**
  - [ ] Verify local build works: `npm run build`
  - [ ] Fix any TypeScript errors
  - [ ] Ensure all environment variables documented in .env.example
  - [ ] Create `netlify.toml` configuration file:
    ```toml
    [build]
      command = "npm run build"
      publish = ".output/public"
    
    [[redirects]]
      from = "/*"
      to = "/index.html"
      status = 200
    ```

- [ ] **Task 2: Deploy to Netlify**
  - [ ] Option A: Netlify CLI: `npm i -g netlify-cli && netlify deploy`
  - [ ] Option B: Connect via Netlify dashboard (app.netlify.com/start)
  - [ ] Select GitHub repository
  - [ ] Configure build settings:
    - Build command: `npm run build`
    - Publish directory: `.output/public`
    - Node version: 20

- [ ] **Task 3: Configure Production Environment Variables**
  - [ ] Add to Netlify dashboard (Site Settings → Environment Variables):
    ```
    CONVEX_DEPLOYMENT=[production deployment ID from Convex]
    VITE_CONVEX_URL=[production Convex URL]
    GITHUB_CLIENT_ID=[production OAuth app]
    GITHUB_CLIENT_SECRET=[production secret]
    BETTER_AUTH_SECRET=[same as dev or new]
    BETTER_AUTH_URL=[Netlify deployment URL]
    ```

- [ ] **Task 4: Create Production GitHub OAuth App**
  - [ ] GitHub → Settings → Developer Settings → OAuth Apps → New
  - [ ] Name: "blogo (production)"
  - [ ] Homepage: https://[site-name].netlify.app
  - [ ] Callback: https://[site-name].netlify.app/api/auth/callback/github
  - [ ] Copy Client ID and Secret to Netlify env vars

- [ ] **Task 5: Deploy Convex to Production**
  - [ ] Run `npx convex deploy --prod`
  - [ ] Copy production deployment URL
  - [ ] Update CONVEX_DEPLOYMENT and VITE_CONVEX_URL in Netlify

- [ ] **Task 6: Test Production Deployment**
  - [ ] Visit Netlify deployment URL
  - [ ] Test GitHub OAuth login flow
  - [ ] Verify Convex queries work (no connection errors)
  - [ ] Check browser console for errors
  - [ ] Test on mobile device (responsive design)

- [ ] **Task 7: Configure Automatic Deployments**
  - [ ] Verify Netlify connected to GitHub repo
  - [ ] Push commit to main branch
  - [ ] Verify automatic deployment triggers
  - [ ] Test deploy previews on PR branches
  - [ ] Configure branch deploy settings if needed

- [ ] **Task 8: Configure Custom Domain (Optional)**
  - [ ] Netlify → Domain Settings → Add custom domain
  - [ ] Configure DNS records
  - [ ] Enable HTTPS (automatic via Let's Encrypt)
  - [ ] Update BETTER_AUTH_URL and GitHub OAuth callback URL

## Dev Notes

### Architecture Context

Netlify provides the hosting infrastructure for blogo with automatic CI/CD:
- **Build**: TanStack Start SSR build on Netlify's build servers
- **Deploy**: Global CDN distribution
- **CI/CD**: Automatic deployments on git push
- **Preview Deploys**: Automatic preview URLs for pull requests

**Why Netlify**:
- Simple configuration for TanStack Start
- Generous free tier (100GB bandwidth, 300 build minutes)
- Instant cache invalidation
- Built-in form handling and serverless functions
- Excellent DX with CLI and dashboard

[Source: docs/architecture.md#Deployment Architecture]

### Technical Notes

1. **netlify.toml Configuration**:
   - Required for proper TanStack Start routing
   - `[[redirects]]` handles SPA routing
   - Publish directory matches TanStack Start output

2. **Environment Variables**:
   - No `NEXT_PUBLIC_` prefix needed (Vite uses `VITE_`)
   - All env vars prefixed with `VITE_` are exposed to client
   - Server-only vars (secrets) have no prefix

3. **Build Settings**:
   - Node 20+ required (set in Netlify dashboard or netlify.toml)
   - Build time: ~2-3 minutes for initial build
   - Cache dependencies to speed up subsequent builds

4. **Deploy Previews**:
   - Every PR gets unique preview URL
   - Perfect for testing before merging
   - Preview deploys use same env vars as production

5. **Custom Domain**:
   - Free SSL via Let's Encrypt (automatic)
   - DNS propagation takes 24-48 hours
   - Remember to update OAuth callback URLs

### Prerequisites & Dependencies

- Story 1.1-1.4: Application built and ready
- GitHub repository with code pushed
- Netlify account (free tier sufficient)
- Convex production deployment

### Testing Checklist

- [ ] Homepage loads without errors
- [ ] GitHub OAuth login works
- [ ] Convex real-time queries functional
- [ ] No console errors in browser
- [ ] Lighthouse score >90 for performance
- [ ] Mobile responsive design works
- [ ] Deploy previews work for PRs

### Common Issues & Troubleshooting

**Issue**: "Build failed: Command not found"
- **Solution**: Verify `npm run build` script exists in package.json

**Issue**: "404 on page refresh"
- **Solution**: Ensure `[[redirects]]` section in netlify.toml

**Issue**: "Environment variables not found"
- **Solution**: Restart build after adding env vars in Netlify dashboard

**Issue**: "OAuth callback mismatch"
- **Solution**: Verify GitHub OAuth app callback URL matches Netlify domain exactly

### References

- [Architecture: Deployment](../architecture.md#Deployment-Architecture)
- [Epic 1: Story 1.5](../epics.md#Story-15)
- [Netlify TanStack Start Guide](https://docs.netlify.com/)
- [Netlify CLI Documentation](https://cli.netlify.com/)

## Dev Agent Record

_To be filled during implementation_

---

**Change Log**: 2025-11-14 - Initial creation (SM agent)
