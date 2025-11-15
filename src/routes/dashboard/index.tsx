import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "~/components/ui/card";
import { Settings, PenSquare, Calendar } from "lucide-react";

export const Route = createFileRoute("/dashboard/")({
  beforeLoad: ({ context }) => {
    // Require authentication
    if (!context.userId) {
      throw redirect({ to: "/login" });
    }
  },
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome to bloggarden 🌱
            </h1>
            <p className="mt-2 text-gray-600">
              Your AI-powered blog generation platform
            </p>
          </div>
          <Link to="/dashboard/settings">
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PenSquare className="mr-2 h-5 w-5 text-green-600" />
                Generate Blog
              </CardTitle>
              <CardDescription>Create AI-powered blog posts</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" disabled>
                Coming in Epic 4
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5 text-green-600" />
                Calendar
              </CardTitle>
              <CardDescription>Schedule your content</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" variant="outline" disabled>
                Coming in Epic 6
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5 text-green-600" />
                Settings
              </CardTitle>
              <CardDescription>Manage your profile</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/dashboard/settings">
                <Button className="w-full" variant="outline">
                  Open Settings
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Status Card */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-900">Account Status</CardTitle>
            <CardDescription className="text-green-700">
              Your account is active and ready to use
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-green-800">
              <p>✓ Authentication configured</p>
              <p>✓ Profile settings available</p>
              <p>✓ Free tier subscription active</p>
              <p className="text-green-600 mt-4">
                Blog generation features coming soon in Epic 4!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
