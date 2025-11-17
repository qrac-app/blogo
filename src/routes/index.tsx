import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../convex/_generated/api'
import { HeroSection } from '~/components/home/HeroSection'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  // Get current user from Better Auth
  const { data: user } = useSuspenseQuery(
    convexQuery(api.auth.safeGetCurrentUser, {})
  )

  // If user is logged in, show dashboard hero, otherwise show landing page hero
  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-white p-8">
        <div className="max-w-4xl mx-auto text-center space-y-8 py-20">
          <h1 className="text-5xl font-bold text-gray-900">
            Welcome back, <span className="text-green-600">{user.name}</span>
          </h1>
          <p className="text-xl text-gray-600">
            Ready to create more amazing blogs?
          </p>
          <a
            href="/dashboard"
            className="inline-block px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
          >
            Go to Dashboard →
          </a>
        </div>
      </div>
    )
  }

  // Show hero section for unauthenticated users
  return <HeroSection />
}
