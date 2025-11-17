# 🌱 Bloggarden

An AI-powered blog generation platform that creates SEO-optimized, citation-backed blog posts in minutes. Write once, publish everywhere.

## What is Bloggarden?

Bloggarden is a full-stack web application that automates the entire blog writing and publishing workflow:

- **AI-Powered Writing**: Uses Claude Haiku to research credible sources and write high-quality blog posts (1500-2500 words)
- **Smart Scheduling**: Drag-and-drop calendar interface to schedule blog publishing with timezone support
- **Auto-Publishing**: One-click deployment to GitHub repositories (Next.js, Astro, or Nuxt)
- **Hero Images**: AI-generated hero images using Gemini 2.5 Flash for every blog post
- **SEO Optimization**: Automatic SEO scoring (0-100) with actionable recommendations
- **Real-Time Progress**: Live generation tracking with detailed progress logs
- **Multi-User Ready**: Authentication via GitHub OAuth with session management

## How It Works

### 1. Generate Blog
- Enter a topic or keyword
- AI researches 5 credible sources using Firecrawl
- Claude Haiku writes a complete, SEO-optimized blog post
- Gemini generates a professional hero image
- SEO score calculated automatically
- All completed in ~3 minutes

### 2. Schedule Publishing
- Visual calendar with month/week/list views
- Drag-and-drop scheduling with timezone support
- Choose publish date and time
- Set to any timezone, automatically converts to UTC
- Unscheduled panel for easy access to drafts

### 3. Auto-Publish to GitHub
- Selects target repository (Next.js, Astro, or Nuxt)
- Generates MDX file with frontmatter
- Handles slug conflicts automatically (adds -2, -3, etc.)
- Commits directly to your repo via GitHub OAuth
- Waits for build/deploy pipeline
- Shows live URL when ready

## Tech Stack

### Frontend
- **TanStack Start 1.132.2** - Full-stack React framework with SSR
- **React 18** - UI components
- **TailwindCSS** - Styling with green theme
- **shadcn/ui** - Premium UI components
- **TipTap** - Rich text editor for blog editing
- **date-fns** - Date manipulation and formatting
- **Lucide React** - Beautiful icons

### Backend
- **Convex 1.29.1** - Real-time database + serverless functions
- **Better Auth** - Authentication with GitHub OAuth
- **Node.js** - Runtime

### AI & External Services
- **OpenRouter (Claude Haiku 4.5)** - Blog content generation
- **Firecrawl** - Web scraping for source research
- **Gemini 2.5 Flash** - Hero image generation
- **Cloudflare R2** - Image storage
- **GitHub API** - Repository management and commits

### Deployment
- **Netlify** - Frontend hosting with automatic deployments
- **Convex Cloud** - Backend hosting

## Project Structure

```
bloggarden/
├── convex/                          # Backend (Convex serverless)
│   ├── actions/                     # External API calls
│   │   ├── ai/                      # OpenRouter, Firecrawl, Gemini
│   │   ├── github/                  # GitHub OAuth, repo operations
│   │   └── uploads/                 # R2 image uploads
│   ├── mutations/                   # Database writes
│   ├── queries/                     # Real-time reads
│   ├── crons.ts                     # Scheduled publishing
│   └── schema.ts                    # Database schema
│
├── src/
│   ├── routes/                      # TanStack Router pages
│   │   ├── index.tsx                # Landing page (hero section)
│   │   ├── login.tsx                # GitHub OAuth login
│   │   └── dashboard/               # Authenticated user routes
│   │       ├── index.tsx            # Dashboard overview
│   │       ├── generate.tsx         # Blog generation UI
│   │       ├── calendar.tsx         # Calendar scheduling
│   │       ├── drafts.tsx           # Drafts list
│   │       ├── blogs.tsx            # All blogs view
│   │       └── blogs.$blogId.tsx    # Blog editor
│   ├── components/                  # React components
│   │   ├── dashboard/               # Dashboard components
│   │   ├── github/                  # GitHub integration UI
│   │   ├── calendar/                # Calendar widgets
│   │   ├── publish/                 # Publishing status UI
│   │   └── ui/                      # shadcn/ui primitives
│   └── lib/                         # Utilities and helpers
│
├── docs/                            # Documentation
│   ├── epics.md                     # Feature breakdown
│   └── sprint-artifacts/            # Implementation details
│
└── package.json                     # Dependencies
```

## Key Features

### Blog Generation Pipeline
1. **Research Phase** - Firecrawl searches for 5 credible sources
2. **Content Generation** - Claude Haiku writes optimized blog post
3. **Image Generation** - Gemini creates professional hero image
4. **SEO Scoring** - Calculates SEO metrics and recommendations
5. **Storage** - Saves blog with all metadata to database

### Blog Status Flow
- `draft` - Created but not yet generated
- `generating` - AI pipeline running
- `scheduled` - Scheduled for future publish
- `published` - Live on GitHub repository
- `failed` - Generation or publishing failed

### Real-Time Updates
- Uses Convex subscriptions for live data
- Dashboard updates instantly when blogs are generated/published
- Calendar reflects scheduling changes immediately
- Progress bars update in real-time during generation

### Publishing to GitHub
Supports three popular frameworks:

**Next.js**
- Stores blogs in `content/blog/` directory
- Uses content collections for type-safe access
- Auto-detects from package.json

**Astro**
- Stores blogs in `src/content/blog/` directory
- Integrates with Astro content collections
- Auto-detects framework

**Nuxt**
- Stores blogs in `content/blog/` directory
- Uses Nuxt Content module
- Auto-detects from package.json

## Getting Started

### Prerequisites
- Node.js 18+
- GitHub account
- Git installed

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/bloggarden.git
cd bloggarden
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create a `.env.local` file in the root:
```
VITE_CONVEX_URL=https://[deployment].convex.cloud
CONVEX_DEPLOYMENT=[deployment-id]

BETTER_AUTH_SECRET=[32-char-random-string]
BETTER_AUTH_URL=http://localhost:5173

GITHUB_CLIENT_ID=[from-github-oauth-app]
GITHUB_CLIENT_SECRET=[from-github-oauth-app]

OPENROUTER_API_KEY=[from-openrouter]
FIRECRAWL_API_KEY=[from-firecrawl]
GOOGLE_GENAI_API_KEY=[from-google-ai-studio]

R2_ACCESS_KEY_ID=[from-cloudflare]
R2_SECRET_ACCESS_KEY=[from-cloudflare]
R2_BUCKET_NAME=blogo-images
R2_ENDPOINT=[from-cloudflare]
```

4. **Start development server**
```bash
npm run dev
```

The app runs on `http://localhost:5173`

### Build for Production
```bash
npm run build
```

## Usage

### Generate a Blog

1. Sign in with GitHub
2. Click "Generate Blog" on the dashboard
3. Enter a topic (e.g., "Top 10 AI Tools for Developers")
4. Watch the progress as AI researches and writes
5. Review generated blog in the editor
6. Edit if needed (TipTap editor with markdown support)

### Schedule Publishing

1. Open the calendar from the dashboard
2. Drag a blog from the unscheduled panel to a date
3. Select publish time (defaults to 9:00 AM)
4. Choose your timezone
5. Blog publishes automatically at scheduled time

### Publish to GitHub

1. Connect your GitHub account (if not already connected)
2. Select target repository from the modal
3. Choose branch (defaults to main)
4. Framework is auto-detected or manually selected
5. Click "Save Repository"
6. Publish a blog - it commits and deploys automatically

### Edit a Blog

1. Go to Drafts or Blogs list
2. Click edit button on a blog
3. Use TipTap editor with keyboard shortcuts:
   - **Cmd/Ctrl + B** - Bold
   - **Cmd/Ctrl + I** - Italic
   - **Cmd/Ctrl + U** - Underline
   - **Cmd/Ctrl + K** - Link
4. Save automatically (debounced)
5. Generate/replace hero images

## Development Commands

```bash
# Start development (Convex + web server)
npm run dev

# Start only web server
npm run dev:web

# Start only Convex backend
npm run dev:convex

# Type checking
npm run dev:ts

# Build for production
npm run build

# Lint and type check
npm run lint

# Run tests
npm run test

# Deploy Convex backend
npx convex deploy
```

## Architecture Highlights

### Real-Time Data Flow
- Convex provides live subscriptions via `useQuery`
- Frontend components update automatically when data changes
- No polling needed - true real-time updates

### Error Handling
- Convex functions throw typed errors
- Frontend catches and displays user-friendly messages
- Retry mechanisms for failed generations

### Database Schema
- **users** - User accounts with subscription info
- **githubConnections** - OAuth tokens and repo config
- **blogs** - Blog posts with content and metadata
- **generationProgress** - Real-time generation tracking
- **deploymentFailures** - Publishing failure logs

### Authentication
- GitHub OAuth via Better Auth
- 7-day session expiry
- Secure token management
- User context available in all Convex functions

## Naming Conventions

- **Components**: PascalCase (BlogCard.tsx)
- **Hooks**: camelCase with "use" prefix (useBlogs.ts)
- **Convex functions**: camelCase (generateBlog.ts)
- **Constants**: UPPER_SNAKE_CASE (MAX_BLOGS_FREE)

## License

This project is open source and licensed under the MIT License. See the LICENSE file for details.

## Contributing

Contributions are welcome! Feel free to fork, improve, and submit pull requests.

## Support

For issues, feature requests, or questions, please open an issue in the repository.

---

**Built with ❤️ for content creators and developers.**
