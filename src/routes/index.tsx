import { createFileRoute } from '@tanstack/react-router'
import { HeroSection } from '~/components/home/HeroSection'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  // Show hero section for all users
  return <HeroSection />
}
