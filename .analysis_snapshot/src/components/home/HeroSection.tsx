import { Link } from '@tanstack/react-router'
import { Button } from '~/components/ui/button'
import { ArrowRight, Sparkles, BookOpen, Zap, Globe } from 'lucide-react'

export function HeroSection() {
  return (
    <div className="relative overflow-hidden bg-white">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-40 right-0 h-80 w-80 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 left-0 h-80 w-80 bg-green-50 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 sm:px-12 lg:px-20">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-green-600 to-green-700">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">Bloggarden</span>
        </div>
        <div className="hidden sm:flex items-center gap-8">
          <a href="#features" className="text-sm text-gray-600 hover:text-green-600 transition">
            Features
          </a>
          <a href="#how-it-works" className="text-sm text-gray-600 hover:text-green-600 transition">
            How it works
          </a>
        </div>
        <Link to="/login">
          <Button variant="default" size="sm">
            Sign In
          </Button>
        </Link>
      </nav>

      {/* Hero Content */}
      <div className="max-w-6xl mx-auto px-6 py-24 sm:py-32 lg:py-40 sm:px-12 lg:px-20">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full border border-green-200">
            <Sparkles className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-700">AI-powered blog generation in minutes</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
            Turn Your Ideas Into
            <br />
            <span className="bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              SEO-Optimized Blogs
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Bloggarden generates beautiful, citation-backed blog posts with AI. Schedule them on a visual calendar and auto-publish to your repository. No writers needed.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/login">
              <Button variant="default" size="lg" className="gap-2">
                <Zap className="w-5 h-5" />
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </a>
          </div>

          {/* Trust badges */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              <span>Free for up to 10 blogs/month</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              <span>Deploy to GitHub in seconds</span>
            </div>
          </div>
        </div>

        {/* Visual showcase */}
        <div className="mt-20 relative">
          {/* Glow effect */}
          <div className="absolute inset-0 -z-10 blur-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-green-100 via-transparent to-green-100 opacity-30"></div>
          </div>

          {/* Mock interface */}
          <div className="bg-gradient-to-b from-gray-50 to-white border border-gray-200 rounded-2xl p-1 shadow-2xl">
            <div className="bg-white rounded-xl p-6 sm:p-12">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                </div>

                {/* Mock content */}
                <div className="space-y-6 mt-8">
                  <div className="space-y-2">
                    <div className="h-4 bg-gradient-to-r from-green-200 to-green-100 rounded-full w-3/4"></div>
                    <div className="h-4 bg-gradient-to-r from-green-100 to-gray-100 rounded-full w-2/3"></div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
                      <div className="h-3 bg-green-300 rounded-full w-1/2"></div>
                      <div className="h-3 bg-green-200 rounded-full w-3/4"></div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
                      <div className="h-3 bg-green-300 rounded-full w-1/2"></div>
                      <div className="h-3 bg-green-200 rounded-full w-3/4"></div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
                      <div className="h-3 bg-green-300 rounded-full w-1/2"></div>
                      <div className="h-3 bg-green-200 rounded-full w-3/4"></div>
                    </div>
                  </div>

                  <div className="h-32 bg-gradient-to-br from-green-100 to-green-50 rounded-lg border border-green-200 flex items-center justify-center">
                    <div className="text-center">
                      <Globe className="w-8 h-8 text-green-600 mx-auto mb-2 opacity-50" />
                      <p className="text-sm text-gray-500">Visual calendar & AI generation</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-32 px-6 sm:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to blog faster
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Bloggarden combines AI generation, scheduling, and publishing into one seamless workflow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Writing</h3>
              <p className="text-gray-600">
                Claude Haiku researches credible sources and writes SEO-optimized blogs in minutes.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Visual Calendar</h3>
              <p className="text-gray-600">
                Drag-and-drop scheduling with timezone support. Plan your content weeks in advance.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">GitHub Integration</h3>
              <p className="text-gray-600">
                Auto-publish to Next.js, Astro, or Nuxt repositories. One-click deployment.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hero Images</h3>
              <p className="text-gray-600">
                AI-generated hero images for every blog post, stored securely on Cloudflare R2.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">SEO Optimized</h3>
              <p className="text-gray-600">
                Every blog comes with SEO scoring, meta descriptions, and optimized frontmatter.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition bg-gradient-to-br from-green-50/50 to-white">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Globe className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Multi-Framework</h3>
              <p className="text-gray-600">
                Supports Next.js, Astro, and Nuxt. Deploy to any repository you own.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-32 px-6 sm:px-12 lg:px-20 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How it works
            </h2>
            <p className="text-gray-600 text-lg">
              Three simple steps to publish your next blog
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4">
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center text-white text-xl font-bold mb-4">
                  1
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Generate</h3>
                <p className="text-gray-600 text-center">
                  Enter your topic. Our AI researches sources and writes a complete blog post.
                </p>
              </div>
              {/* Connector */}
              <div className="hidden md:block absolute top-8 -right-4 w-8 h-0.5 bg-gradient-to-r from-green-600 to-transparent"></div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center text-white text-xl font-bold mb-4">
                  2
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Schedule</h3>
                <p className="text-gray-600 text-center">
                  Pick a publish date on the calendar. We'll handle the rest automatically.
                </p>
              </div>
              {/* Connector */}
              <div className="hidden md:block absolute top-8 -right-4 w-8 h-0.5 bg-gradient-to-r from-green-600 to-transparent"></div>
            </div>

            {/* Step 3 */}
            <div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center text-white text-xl font-bold mb-4">
                  3
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Publish</h3>
                <p className="text-gray-600 text-center">
                  Blog automatically commits to GitHub and deploys live. That's it!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 px-6 sm:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Ready to grow your blog?
          </h2>
          <p className="text-lg text-gray-600">
            Join developers and content creators who are publishing faster with Bloggarden.
          </p>
          <Link to="/login">
            <Button variant="default" size="lg" className="gap-2">
              <span>Start Writing Today</span>
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
