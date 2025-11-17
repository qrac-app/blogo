# Story 4.4: Gemini Hero Image Generation

**Status:** ready-for-dev  
**Epic:** 4 - AI Content Generation Engine  
**Story ID:** 4.4  
**Depends On:** None (foundational)  
**Blocks:** 4.1 (Single Blog Generation)

---

## Story

**As a** blog generation system,  
**I want** to generate relevant hero images using Gemini 2.5 Flash Image,  
**So that** every blog has a visually engaging header image uploaded to Cloudflare R2.

---

## Context

Gemini 2.5 Flash Image provides fast, cost-effective image generation at $0.039/image (1290 tokens @ $30/1M). Images are generated from text prompts and returned as base64-encoded data, which we upload to Cloudflare R2 for permanent storage.

**Key Features:**
- Multiple aspect ratios (16:9 optimal for blog headers)
- Built-in SynthID watermarking (ethical AI labeling)
- Average generation time: <=20 seconds
- High-quality output suitable for production blogs

**Technical Challenge:** Handling base64 image data, uploading to R2 with proper access controls, and constructing effective prompts for blog-appropriate imagery.

---

## Acceptance Criteria

| # | Criterion | Verification Method |
|---|-----------|---------------------|
| AC-1 | System can generate image from blog topic/title prompt | Call generateHeroImage({ topic, title }), verify returns R2 URL |
| AC-2 | Generated images are 1200x630px (OG-safe, ~16:9) | Download image, check dimensions |
| AC-3 | Images uploaded to Cloudflare R2 with public read access | Access URL in browser, image loads without auth |
| AC-4 | Image URLs follow pattern: https://blogo-images.r2.dev/{userId}/{blogId}-hero.webp | Check URL structure matches pattern |
| AC-5 | Generation completes in <20 seconds end-to-end | Measure API call duration across 5 samples |
| AC-6 | Images are blog-appropriate (professional, relevant, no text overlays) | Visual inspection of 5 generated samples |
| AC-7 | System handles generation failures gracefully (fallback to placeholder) | Mock API error → fallback URL returned |
| AC-8 | Invalid API key returns actionable error message | Use invalid key → error says "Check Google Gemini API key" |
| AC-9 | Images stored in WebP format for optimal file size | Check file extension is .webp |
| AC-10 | R2 bucket configured with CORS for browser access | Fetch image from browser console, no CORS error |
| AC-11 | heroImageUrl persisted to blogs.heroImageUrl after generation | Create blog, run generateHeroImage, verify DB field set |

**Sources:** Derived from Epic 4.4 and PRD FR-019; no tech spec issued for this epic. [Source: docs/epics.md:1336] [Source: docs/PRD.md:425]

## Tasks / Subtasks

### **Task 1: Install Gemini SDK and Configure API Key** (AC-8)

- [ ] **Subtask 1.1:** Install Google Generative AI SDK:
  ```bash
  npm install @google/genai
  ```

- [ ] **Subtask 1.2:** Add environment variable to `.env.local`:
  ```bash
  GOOGLE_GENAI_API_KEY=AIzaSy...your-api-key-here
  ```
  
  Get API key from: https://aistudio.google.com/apikey

- [ ] **Subtask 1.3:** Verify API key in Convex environment:
  ```bash
  # In Convex dashboard → Settings → Environment Variables
  # Add: GOOGLE_GENAI_API_KEY = AIzaSy...
  ```

- [ ] **Subtask 1.4:** Test API connectivity:
  ```typescript
  // In Convex dashboard, test action:
  import { GoogleGenAI } from '@google/genai'
  
  const ai = new GoogleGenAI({})
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: 'A simple test image',
    config: { imageConfig: { aspectRatio: '1:1' } }
  })
  // Should return response with inlineData
  ```

---

### **Task 2: Set Up Cloudflare R2 Storage** (AC-3, AC-4, AC-9, AC-10)

- [ ] **Subtask 2.1:** Install Convex R2 component:
  ```bash
  npm install @convex-dev/r2
  ```

- [ ] **Subtask 2.2:** Add R2 component to Convex config:
  ```typescript
  // convex/convex.config.ts
  import { defineApp } from 'convex/server'
  import workflow from '@convex-dev/workflow/convex.config'
  import r2 from '@convex-dev/r2/convex.config'
  
  const app = defineApp()
  app.use(workflow)
  app.use(r2)  // NEW
  
  export default app
  ```

- [ ] **Subtask 2.3:** Add R2 credentials to environment variables:
  ```bash
  # In Convex dashboard → Settings → Environment Variables
  
  R2_ACCESS_KEY_ID=your-access-key-id
  R2_SECRET_ACCESS_KEY=your-secret-access-key
  R2_BUCKET_NAME=blogo-images
  R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
  ```

- [ ] **Subtask 2.4:** Create Cloudflare R2 bucket:
  ```bash
  # In Cloudflare dashboard:
  # 1. Go to R2 → Create bucket
  # 2. Name: "blogo-images"
  # 3. Location: Automatic (closest to users)
  # 4. Enable Public Access:
  #    - Settings → Public Access → Allow
  #    - Add custom domain: blogo-images.r2.dev (or your domain)
  ```

- [ ] **Subtask 2.5:** Configure R2 bucket CORS:
  ```json
  // In Cloudflare R2 bucket settings → CORS policy
  [
    {
      "AllowedOrigins": ["*"],
      "AllowedMethods": ["GET"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": [],
      "MaxAgeSeconds": 3600
    }
  ]
  ```

- [ ] **Subtask 2.6:** Create R2 helper module:
  ```typescript
  // convex/lib/r2.ts
  import { R2StorageClient } from '@convex-dev/r2'
  import { components } from '../_generated/api'
  
  export class R2Helper {
    private client: R2StorageClient
    
    constructor() {
      this.client = new R2StorageClient(components.r2, {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
        endpoint: process.env.R2_ENDPOINT!,
        bucketName: process.env.R2_BUCKET_NAME!
      })
    }
    
    async uploadImage(
      buffer: Buffer,
      key: string,
      contentType: string = 'image/webp'
    ): Promise<string> {
      await this.client.putObject({
        Key: key,
        Body: buffer,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000'  // 1 year cache
      })
      
      // Return public URL
      const baseUrl = process.env.R2_PUBLIC_URL || 
        `https://${process.env.R2_BUCKET_NAME}.r2.dev`
      return `${baseUrl}/${key}`
    }
    
    async deleteImage(key: string): Promise<void> {
      await this.client.deleteObject({ Key: key })
    }
  }
  ```

---

### **Task 3: Create Gemini Image Generation Action** (AC-1, AC-2, AC-5, AC-6, AC-9, AC-11)

- [ ] **Subtask 3.1:** Create `convex/actions/ai/generateHeroImage.ts`:
  ```typescript
  import { action } from '../../_generated/server'
  import { v } from 'convex/values'
  import { GoogleGenAI } from '@google/genai'
  import { R2Helper } from '../../lib/r2'
  import sharp from 'sharp'  // For WebP conversion
  
  export const generateHeroImage = action({
    args: {
      topic: v.string(),
      title: v.string(),
      userId: v.string(),
      blogId: v.string()
    },
    returns: v.string(),  // Returns R2 URL
    handler: async (ctx, args) => {
      const apiKey = process.env.GOOGLE_GENAI_API_KEY
      
      if (!apiKey) {
        throw new Error('GOOGLE_GENAI_API_KEY not configured. Add it to environment variables.')
      }
      
      try {
        // Step 1: Generate image with Gemini
        const ai = new GoogleGenAI({})
        
        // Construct blog-appropriate prompt
        const prompt = constructImagePrompt(args.topic, args.title)
        
        console.log('Generating hero image with prompt:', prompt)
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: prompt,
          config: {
            imageConfig: {
              aspectRatio: '16:9'  // 1200x630px output
            }
          }
        })
        
        // Step 2: Extract base64 image data
        let imageData: string | null = null
        
        for (const part of response.parts) {
          if (part.inlineData) {
            imageData = part.inlineData.data  // base64 string
            break
          }
        }
        
        if (!imageData) {
          throw new Error('No image data returned from Gemini')
        }
        
        // Step 3: Convert to WebP and optimize
        const buffer = Buffer.from(imageData, 'base64')
        
        const optimizedBuffer = await sharp(buffer)
          .resize(1200, 630, { fit: 'cover' })  // Normalize to OG-safe 1200x630
          .webp({ quality: 85 })  // Good balance of quality/size
          .toBuffer()
        
        // Step 4: Upload to R2
        const r2 = new R2Helper()
        const key = `${args.userId}/${args.blogId}-hero.webp`
        const imageUrl = await r2.uploadImage(optimizedBuffer, key, 'image/webp')
        
        console.log('Hero image uploaded:', imageUrl)
        
        return imageUrl
        
      } catch (error) {
        console.error('Image generation failed:', {
          topic: args.topic,
          error: error instanceof Error ? error.message : String(error)
        })
        
        // Return fallback placeholder image
        return getFallbackImageUrl()
      }
    }
  })
  
  // Construct effective image generation prompt
  function constructImagePrompt(topic: string, title: string): string {
    /*
     * PROMPT ENGINEERING FOR BLOG HERO IMAGES:
     * 
     * Best practices:
     * 1. Be specific about style (modern, clean, professional)
     * 2. Avoid text overlays (Gemini struggles with legible text)
     * 3. Focus on imagery that represents the topic
     * 4. Use "header image" or "banner" to hint at wide aspect ratio
     * 5. Specify color palette for consistency
     */
    
    return `Create a professional header image for a blog post titled "${title}" about ${topic}.
    
Style: Modern, clean, professional aesthetic suitable for a tech/business blog.
Composition: Wide horizontal banner format, suitable for a website hero section.
Visual elements: Abstract or conceptual imagery that represents the topic without text overlays.
Color palette: Tech-focused colors (blues, purples, gradients) with good contrast.
Mood: Informative, engaging, trustworthy.

Do NOT include:
- Text, logos, or words in the image
- People's faces (to avoid ethical concerns)
- Overly busy or cluttered compositions

Focus on clean, iconic visuals that immediately convey the blog topic.`
  }
  
  // Fallback placeholder image (hosted on blogo domain or R2)
  function getFallbackImageUrl(): string {
    // Return a generic placeholder image
    // In production, this would be a professionally designed default hero image
    return 'https://blogo-images.r2.dev/defaults/placeholder-hero.webp'
  }
  ```

- [ ] **Subtask 3.2:** Install Sharp for image optimization:
  ```bash
  npm install sharp
  ```

- [ ] **Subtask 3.3:** Add prompt variation helpers:
  ```typescript
  // Add to generateHeroImage.ts
  
  // Detect blog category and adjust prompt
  function detectBlogCategory(topic: string, title: string): string {
    const text = (topic + ' ' + title).toLowerCase()
    
    if (text.match(/code|programming|developer|software|api|framework/)) {
      return 'technical'
    }
    if (text.match(/business|marketing|strategy|sales|growth/)) {
      return 'business'
    }
    if (text.match(/design|ui|ux|interface|visual/)) {
      return 'design'
    }
    if (text.match(/ai|machine learning|artificial intelligence|llm/)) {
      return 'ai'
    }
    
    return 'general'
  }
  
  // Category-specific prompt adjustments
  function getCategoryPromptAdjustments(category: string): string {
    const adjustments: Record<string, string> = {
      technical: 'Include elements like code symbols, circuit boards, or abstract tech patterns.',
      business: 'Use professional imagery with charts, graphs, or corporate aesthetics.',
      design: 'Emphasize visual composition, color theory, and modern design elements.',
      ai: 'Show futuristic elements, neural networks, or AI-themed visuals.',
      general: 'Use universal visual metaphors and clean abstract shapes.'
    }
    
    return adjustments[category] || adjustments.general
  }
  
  // Update constructImagePrompt to use category:
  function constructImagePrompt(topic: string, title: string): string {
    const category = detectBlogCategory(topic, title)
    const categoryAdjustment = getCategoryPromptAdjustments(category)
    
    return `Create a professional header image for a blog post titled "${title}" about ${topic}.
    
Style: Modern, clean, professional aesthetic suitable for a ${category} blog.
Composition: Wide horizontal banner format, suitable for a website hero section.
Visual elements: ${categoryAdjustment}
Color palette: Tech-focused colors with good contrast.
Mood: Informative, engaging, trustworthy.

Do NOT include text, logos, people's faces, or cluttered compositions.`
  }
  ```

---

- [ ] **Subtask 3.4:** Persist heroImageUrl to blogs.heroImageUrl after upload; ensure Convex mutation updates blog record with the public URL (AC-11).

### **Task 4: Add Error Handling and Fallback Strategy** (AC-7)

- [ ] **Subtask 4.1:** Create fallback placeholder system:
  ```typescript
  // convex/lib/fallbackImages.ts
  
  export const FALLBACK_IMAGES: Record<string, string> = {
    technical: 'https://blogo-images.r2.dev/defaults/tech-hero.webp',
    business: 'https://blogo-images.r2.dev/defaults/business-hero.webp',
    design: 'https://blogo-images.r2.dev/defaults/design-hero.webp',
    ai: 'https://blogo-images.r2.dev/defaults/ai-hero.webp',
    general: 'https://blogo-images.r2.dev/defaults/general-hero.webp'
  }
  
  export function getFallbackImageUrl(category: string = 'general'): string {
    return FALLBACK_IMAGES[category] || FALLBACK_IMAGES.general
  }
  
  // These placeholders should be professionally designed static images
  // uploaded to R2 during deployment
  ```

- [ ] **Subtask 4.2:** Add retry logic with exponential backoff:
  ```typescript
  // Add to generateHeroImage action:
  
  async function generateWithRetry(
    ai: any,
    prompt: string,
    maxAttempts: number = 3
  ): Promise<any> {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: prompt,
          config: {
            imageConfig: { aspectRatio: '16:9' }
          }
        })
      } catch (error) {
        console.warn(`Image generation attempt ${attempt} failed:`, error)
        
        if (attempt === maxAttempts) {
          throw error
        }
        
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, attempt - 1) * 1000
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  
  // Use in handler:
  const response = await generateWithRetry(ai, prompt)
  ```

- [ ] **Subtask 4.3:** Handle specific Gemini errors:
  ```typescript
  // Add error classification:
  
  function classifyGeminiError(error: any): {
    message: string
    useFallback: boolean
  } {
    const errorMessage = error.message || String(error)
    
    if (errorMessage.includes('API key')) {
      return {
        message: 'Invalid Google Gemini API key. Check GOOGLE_GENAI_API_KEY environment variable.',
        useFallback: true
      }
    }
    
    if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
      return {
        message: 'Gemini API quota exceeded. Using fallback image.',
        useFallback: true
      }
    }
    
    if (errorMessage.includes('safety')) {
      return {
        message: 'Image generation blocked by safety filters. Using fallback image.',
        useFallback: true
      }
    }
    
    if (errorMessage.includes('timeout')) {
      return {
        message: 'Image generation timeout. Using fallback image.',
        useFallback: true
      }
    }
    
    return {
      message: 'Image generation failed. Using fallback image.',
      useFallback: true
    }
  }
  
  // Use in catch block:
  catch (error) {
    const classified = classifyGeminiError(error)
    console.error(classified.message, error)
    
    if (classified.useFallback) {
      const category = detectBlogCategory(args.topic, args.title)
      return getFallbackImageUrl(category)
    }
    
    throw error
  }
  ```

---

### **Task 5: Add Image Metadata Tracking** (AC-2, AC-9)

- [ ] **Subtask 5.1:** Add image generation tracking to schema:
  ```typescript
  // convex/schema.ts
  
  imageGenerations: defineTable({
    blogId: v.id('blogs'),
    topic: v.string(),
    title: v.string(),
    prompt: v.string(),
    imageUrl: v.string(),
    aspectRatio: v.string(),  // '16:9'
    format: v.string(),  // 'webp'
    fileSize: v.number(),  // bytes
    generatedAt: v.number(),  // timestamp
    costCents: v.number(),  // 3.9 cents = 3.9
    isFallback: v.boolean()
  }).index('by_blogId', ['blogId'])
  ```

- [ ] **Subtask 5.2:** Log generation metadata:
  ```typescript
  // Add to generateHeroImage action after successful upload:
  
  await ctx.runMutation(internal.tracking.logImageGeneration, {
    blogId: args.blogId,
    topic: args.topic,
    title: args.title,
    prompt,
    imageUrl,
    aspectRatio: '16:9',
    format: 'webp',
    fileSize: optimizedBuffer.length,
    generatedAt: Math.floor(Date.now() / 1000),
    costCents: 3.9,  // $0.039
    isFallback: false
  })
  ```

---

### **Task 6: Create Testing Utilities**

- [ ] **Subtask 6.1:** Create test action:
  ```typescript
  // convex/testing/testGemini.ts
  
  import { action } from '../_generated/server'
  import { internal } from '../_generated/api'
  
  export const testImageGeneration = action({
    handler: async (ctx) => {
      const testCases = [
        {
          topic: 'AI coding tools',
          title: 'Top 10 AI Coding Assistants for 2026',
          userId: 'test-user',
          blogId: 'test-blog-1'
        },
        {
          topic: 'React hooks',
          title: 'Understanding React Hooks: A Complete Guide',
          userId: 'test-user',
          blogId: 'test-blog-2'
        },
        {
          topic: 'business strategy',
          title: 'Growth Hacking Strategies for SaaS Startups',
          userId: 'test-user',
          blogId: 'test-blog-3'
        }
      ]
      
      const results: any[] = []
      
      for (const testCase of testCases) {
        const startTime = Date.now()
        
        try {
          const imageUrl = await ctx.runAction(
            internal.ai.generateHeroImage,
            testCase
          )
          
          const duration = Date.now() - startTime
          
          results.push({
            ...testCase,
            success: true,
            imageUrl,
            duration,
            isFallback: imageUrl.includes('defaults/')
          })
        } catch (error) {
          results.push({
            ...testCase,
            success: false,
            error: error instanceof Error ? error.message : String(error),
            duration: Date.now() - startTime
          })
        }
      }
      
      return {
        testCount: testCases.length,
        results,
        summary: {
          passed: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          avgDuration: results.reduce((sum, r) => sum + r.duration, 0) / results.length,
          fallbackUsed: results.filter(r => r.isFallback).length
        }
      }
    }
  })
  ```

- [ ] **Subtask 6.2:** Manual test checklist:
  - [ ] Generate image for "AI tools" → image saved to R2
  - [ ] Check image URL follows pattern: {userId}/{blogId}-hero.webp
  - [ ] Download image → verify dimensions 1200x630px
  - [ ] Confirm blogs.heroImageUrl field populated for the test blog
  - [ ] Open image URL in browser → loads without CORS errors
  - [ ] Check file size < 200KB (WebP optimization working)
  - [ ] Visual inspection: image relevant to topic, no text overlays
  - [ ] Test with invalid API key → fallback image returned
  - [ ] Generation completes in <20 seconds end-to-end
  - [ ] Multiple generations don't overwrite each other (unique blogId)
---

### **Task 7: Upload Default Fallback Images to R2**

- [ ] **Subtask 7.1:** Create fallback images:
  ```bash
  # Use Figma, Canva, or design tool to create:
  # 1. tech-hero.webp (circuit board/code theme, 1200x630)
  # 2. business-hero.webp (charts/growth theme, 1200x630)
  # 3. design-hero.webp (color palette theme, 1200x630)
  # 4. ai-hero.webp (neural network theme, 1200x630)
  # 5. general-hero.webp (abstract geometric, 1200x630)
  
  # All images should be:
  # - 1200x630px (16:9)
  # - WebP format
  # - < 200KB file size
  # - No text or branding
  # - Professional, modern aesthetic
  ```

- [ ] **Subtask 7.2:** Upload to R2:
  ```bash
  # Using Cloudflare R2 dashboard or CLI:
  # Upload to: blogo-images/defaults/
  #   - tech-hero.webp
  #   - business-hero.webp
  #   - design-hero.webp
  #   - ai-hero.webp
  #   - general-hero.webp
  
  # Or use R2Helper:
  const r2 = new R2Helper()
  await r2.uploadImage(
    fs.readFileSync('./fallbacks/tech-hero.webp'),
    'defaults/tech-hero.webp'
  )
  ```

---

## Dev Notes

### Architecture patterns and constraints
- Use Convex actions with official @convex-dev/r2 integration for uploads; keep flow simple and deterministic. [Source: docs/architecture.md:13]
- Install Convex integrations (@convex-dev/auth, @convex-dev/workflow, @convex-dev/r2) as per architecture stack. [Source: docs/architecture.md:38]
- Store generated hero images in Cloudflare R2 via the S3-compatible API and apply cache-friendly headers. [Source: docs/architecture.md:70]
- Implementation hook for generateImage.ts is expected for Gemini + R2 upload. [Source: docs/architecture.md:165]

### Learnings from Previous Story
- Previous story 4-3 (Firecrawl source research) is backlog; no learnings to carry forward yet. [Source: docs/sprint-artifacts/sprint-status.yaml:77]

### References
- Epic 4.4 hero image requirements and SLA. [Source: docs/epics.md:1336]
- PRD FR-019 mandates Gemini hero image generation. [Source: docs/PRD.md:425]
- Architecture summary for Convex + Cloudflare R2 integration. [Source: docs/architecture.md:13]

## Dev Agent Record

- Context Reference:
  - docs/sprint-artifacts/stories/4-4-gemini-hero-image-generation.context.xml
- Agent Model Used: To be recorded by developer
- Debug Log References: Link to Convex logs once action deployed
- Completion Notes:
  - [ ] Notes to be added during development
- File List:
  - [ ] convex/actions/ai/generateHeroImage.ts (NEW)
  - [ ] convex/lib/r2.ts (NEW)
  - [ ] convex/lib/fallbackImages.ts (NEW)

## Change Log
- 2025-11-16 - Updated story after validation to align epic requirements, add citations, and initialize Dev Notes/Record. (SM)

## Technical Notes

### Gemini Image Generation Specifics

**Model:** `gemini-2.5-flash-image`  
**Cost:** $0.039 per image (1290 tokens @ $30/1M output)  
**Generation Time:** <=20 seconds average  
**Output:** Base64-encoded image data

**Aspect Ratio Options:**
| Ratio | Resolution | Use Case |
|-------|------------|----------|
| 1:1 | 1024x1024 | Social media square |
| 16:9 | 1200x630 | **Blog headers (optimal)** |
| 4:3 | 1184x864 | Traditional displays |
| 9:16 | 768x1344 | Mobile vertical stories |

### WebP Optimization

Using Sharp for optimization:
- Original PNG from Gemini: ~800KB
- Optimized WebP (quality 85): ~150KB
- **5.3x size reduction** with minimal quality loss

### R2 Storage Costs

| Operation | Cost | Notes |
|-----------|------|-------|
| Storage | $0.015/GB/month | ~150KB/image = $0.000002/month/image |
| Upload (PUT) | $4.50/million | Negligible |
| Download (GET) | Free (egress) | First 10GB/month, then $0.36/GB |

**For 1000 blogs:** ~$0.002/month storage cost (effectively free)

### Prompt Engineering Insights

**Good Prompt Elements:**
- Specific style keywords ("modern", "clean", "professional")
- Clear composition hints ("header image", "banner", "wide format")
- Category-specific imagery ("tech", "business", "design")
- Color palette guidance ("blues", "gradients", "high contrast")

**Avoid:**
- Requesting text (Gemini struggles with legible text)
- People's faces (ethical/legal concerns)
- Complex scenes (busy, cluttered)
- Brand logos (copyright issues)

---

## Definition of Done

- [ ] Gemini SDK installed and API key configured
- [ ] Cloudflare R2 bucket created and configured with CORS
- [ ] generateHeroImage action created and returns R2 URLs
- [ ] blogs.heroImageUrl field updated with public URL after generation
- [ ] Images generated at 1200x630px (OG-safe, ~16:9)
- [ ] Generation completes in <20 seconds end-to-end
- [ ] Images optimized to WebP format, <200KB file size
- [ ] Images accessible via public URL with proper CORS headers
- [ ] Fallback placeholder system implemented (5 category-specific images)
- [ ] Error handling for API failures (returns fallback, not crash)
- [ ] Image metadata tracking implemented
- [ ] Test action created and manual tests passing
- [ ] Code reviewed and merged to main branch
- [ ] Story 4.1 can successfully call this action and receive valid image URLs

---

## Story Points

**Estimate:** 3 points (Medium)

**Reasoning:**
- Gemini API integration straightforward (well-documented)
- R2 setup adds complexity (bucket config, CORS, upload logic)
- Image optimization requires Sharp library
- Prompt engineering requires iteration
- Fallback system needs default image design

---

## Notes

**From Architecture Analysis:**
- Gemini 2.5 Flash Image chosen for:
  1. Cost efficiency: $0.039 vs. DALL-E $0.12 (3x cheaper)
  2. Speed: 15-20s vs. DALL-E 30-40s (faster)
  3. Quality: Sufficient for blog headers (not art)

**Alternative Considered:**
- **Unsplash API:** Free stock photos, but:
  - Limited control over relevance
  - No custom generation
  - Requires attribution
  - **Decision:** Use Unsplash as secondary fallback if Gemini fails

**Prompt Engineering Tips:**
- Start with category detection to tailor visual style
- Avoid overly specific requests (Gemini works better with conceptual prompts)
- Test multiple prompts, keep the ones with best consistency

**Next Story:** 4.5 (SEO Score Calculation) - pure algorithm, no external APIs







