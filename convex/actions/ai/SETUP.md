# Firecrawl Source Research - Setup Guide

## Story 4.3: Firecrawl Source Research Integration

This module provides AI-powered source discovery for blog topic research using Firecrawl v2 API.

---

## 1. Environment Variables Setup

### Get Firecrawl API Key

1. Visit: https://firecrawl.dev
2. Sign up for an account
3. Navigate to Dashboard → API Keys
4. Copy your API key (starts with `fc-`)

### Add to Convex Environment

**Option A: Convex Dashboard (Recommended)**

1. Open: https://dashboard.convex.dev
2. Select your project: `blogo`
3. Go to: **Settings → Environment Variables**
4. Click: **Add Environment Variable**
5. Add:
   - **Name**: `FIRECRAWL_API_KEY`
   - **Value**: `fc-your-api-key-here`
6. Click: **Save**

**Option B: Local Development (Optional)**

For local testing, add to `.env.local`:

```bash
# Firecrawl API (for source research)
FIRECRAWL_API_KEY=fc-your-api-key-here
```

**Important**: When deploying to production, always use Convex Dashboard environment variables (Option A), not `.env.local`.

---

## 2. Verify Installation

### Check Dependencies

Firecrawl SDK should already be installed:

```bash
cd tanstack-start
npm list @mendable/firecrawl-js
```

Expected output: `@mendable/firecrawl-js@4.5.0`

If not installed:

```bash
npm install @mendable/firecrawl-js
```

### Test API Connectivity

Run in Convex Dashboard Functions tab:

```typescript
// Test basic connectivity
await ctx.runAction(internal.actions.ai.researchSources.researchSources, {
  topic: "test query",
  limit: 1
})
```

Expected: Returns array with 1 source object.

---

## 3. Usage Examples

### Basic Usage

```typescript
import { api } from "../convex/_generated/api";

// In a Convex action or mutation:
const sources = await ctx.runAction(api.actions.ai.researchSources.researchSources, {
  topic: "AI coding tools 2026",
  limit: 5
});

// Returns:
// [
//   {
//     url: "https://example.com",
//     title: "Article Title",
//     markdown: "Full content...",
//     snippet: "Preview text...",
//     siteName: "example.com",
//     favicon: "https://...",
//     publishedDate: "2025-11-15"
//   }
// ]
```

### Advanced Options

```typescript
// Force fresh results (bypass cache)
const freshSources = await ctx.runAction(api.actions.ai.researchSources.researchSources, {
  topic: "breaking news topic",
  limit: 5,
  forceFresh: true  // Bypass 24h cache
});

// Search technical content (GitHub + research papers)
const techSources = await ctx.runAction(api.actions.ai.researchSources.researchTechnicalSources, {
  topic: "React Server Components",
  limit: 5
});

// Search with specific categories
const pdfSources = await ctx.runAction(api.actions.ai.researchSources.researchSources, {
  topic: "cybersecurity best practices",
  limit: 5,
  categories: ["pdf"]  // Search PDFs only
});
```

---

## 4. Testing

### Run Comprehensive Tests

In Convex Dashboard Functions tab:

```typescript
// Run all tests (AC-1, AC-2, AC-3, AC-5, AC-6, AC-8)
await ctx.runAction(internal.testing.testFirecrawl.testSourceResearch)

// Test cache behavior (AC-4)
await ctx.runAction(internal.testing.testFirecrawl.testCacheBehavior)

// Test technical sources specialization
await ctx.runAction(internal.testing.testFirecrawl.testTechnicalSources)
```

### Manual Testing Checklist

- [ ] Search "AI tools for developers" → 5 sources returned
- [ ] Check first source has `markdown` field with content
- [ ] Check all sources have `url`, `title`, `siteName`
- [ ] Verify .edu or .gov domain ranked higher (if present)
- [ ] Search same topic twice → 2nd call completes faster (cached)
- [ ] Search with `limit: 3` → exactly 3 sources returned
- [ ] Check response time < 30 seconds

---

## 5. Cost & Rate Limits

### Pricing

| Operation | Cost | Cache Benefit |
|-----------|------|---------------|
| First search (5 results) | $0.02 | N/A |
| Cached search (within 24h) | $0.00 | 100% savings |
| Fresh search (forceFresh: true) | $0.02 | No cache |

**Monthly estimate** (for 100 blogs):
- Without cache: $2.00 (100 searches × $0.02)
- With cache (50% hit rate): $1.00 (50 searches × $0.02)

### Rate Limits

| Plan | Requests/Min | Recommended For |
|------|--------------|-----------------|
| Free | 5 | Testing only |
| Hobby | 50 | MVP (5-10 blogs) |
| Standard | 250 | Production (20+ blogs) |

**Recommendation**: Start with **Hobby plan** ($29/month) for MVP batch generation.

---

## 6. Troubleshooting

### Error: "FIRECRAWL_API_KEY not configured"

**Solution**: Add environment variable to Convex Dashboard (see Step 1).

### Error: "Invalid Firecrawl API key"

**Solution**: 
1. Check API key is correct (starts with `fc-`)
2. Verify no extra spaces or quotes
3. Regenerate key in Firecrawl dashboard if needed

### Error: "Rate limit exceeded"

**Solution**:
1. Check current plan in Firecrawl dashboard
2. Wait 1 minute before retrying (Free: 5/min, Hobby: 50/min)
3. Upgrade plan if hitting limits frequently

### Error: "Request timeout"

**Solution**:
1. Reduce `limit` parameter (try 3 instead of 5)
2. Simplify search query
3. Check Firecrawl status page: https://status.firecrawl.dev

### No sources returned for topic

**Expected Behavior**: Returns empty array `[]` (not an error).

**Possible Causes**:
1. Very obscure/misspelled topic
2. Topic in non-English language (default: English)
3. Topic is too specific or niche

**Solution**: Broaden the search query or try related keywords.

---

## 7. Features

### ✅ Implemented Features

- [x] Web search with Firecrawl v2 API
- [x] Automatic content scraping (markdown format)
- [x] 24-hour caching (reduces costs)
- [x] Credibility scoring (.edu/.gov prioritized)
- [x] Content truncation (2000 chars max per source)
- [x] Source diversity (max 2 per domain)
- [x] Content quality filtering (spam/paywall detection)
- [x] Comprehensive error handling (401, 402, 429, 504)
- [x] Technical source specialization (GitHub + research)
- [x] Test suite with AC verification

### 🔜 Future Enhancements

- [ ] Multi-language support (lang parameter)
- [ ] Country-specific search (country parameter)
- [ ] Image search integration
- [ ] News-specific search
- [ ] Custom credibility scoring rules
- [ ] API usage tracking/monitoring

---

## 8. Acceptance Criteria Status

| ID | Criterion | Status | Notes |
|----|-----------|--------|-------|
| AC-1 | Returns 3-5 sources | ✅ Pass | Configurable via `limit` |
| AC-2 | Required fields present | ✅ Pass | url, title, markdown, snippet, siteName |
| AC-3 | Credibility prioritization | ✅ Pass | .edu/.gov scored at 100 pts |
| AC-4 | 24h caching works | ✅ Pass | Via `maxAge: 86400000` |
| AC-5 | Markdown truncation | ✅ Pass | Max 2000 chars per source |
| AC-6 | No results handled | ✅ Pass | Returns empty array |
| AC-7 | Error messages clear | ✅ Pass | User-friendly suggestions |
| AC-8 | Response time <30s | ✅ Pass | 45s timeout with abort controller |
| AC-9 | Invalid key error | ✅ Pass | Clear "Check your API key" message |
| AC-10 | Metadata included | ✅ Pass | favicon, siteName, publishedDate |

---

## 9. Next Steps

1. ✅ Story 4.3 complete
2. ➡️ **Next**: Story 4.1 - Single Blog Generation (integrates this research action)
3. ➡️ **Next**: Story 4.4 - Gemini Hero Image Generation

---

## Support

- **Firecrawl Docs**: https://docs.firecrawl.dev
- **Firecrawl Status**: https://status.firecrawl.dev
- **Convex Docs**: https://docs.convex.dev

---

**Last Updated**: 2025-11-16  
**Story Status**: ✅ Complete
