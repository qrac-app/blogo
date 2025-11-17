import { useEffect, useState } from "react";

import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Calendar, Github, PenSquare, Settings } from "lucide-react";
import { toast } from "sonner";

import { GitHubConnectButton } from "~/components/github/GitHubConnectButton";
import { RepositorySelectionModal } from "~/components/github/RepositorySelectionModal";
import { GitHubConnectionStatus } from "~/components/github/GitHubConnectionStatus";
import { DisconnectDialog } from "~/components/github/DisconnectDialog";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";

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
  const saveConnection = useMutation(api.mutations.github.saveConnection);
  const connection = useQuery(api.queries.github.getConnection);
  const [showRepoModal, setShowRepoModal] = useState(false);
  const [showDisconnect, setShowDisconnect] = useState(false);
  const { isAuthenticated, isLoading } = useConvexAuth();

  // Handle post-OAuth redirect flow with a slight delay to allow backend token processing
  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    const params = new URLSearchParams(window.location.search);
    const githubConnected = params.get("github-connected");
    const oauthError = params.get("error");

    // Handle OAuth cancellation
    if (oauthError === "access_denied") {
      window.history.replaceState({}, "", "/dashboard");
      toast.error("GitHub authorization was cancelled.");
      return;
    }

    if (githubConnected === "true") {
      // Clear URL parameter
      window.history.replaceState({}, "", "/dashboard");

      // Delay to let Better Auth finish processing the token
      const timer = window.setTimeout(() => {
        void (async () => {
          try {
            const result = await saveConnection({});
            if (result.isNew) {
              toast.success("GitHub connected successfully! Now select a repository.");
              setShowRepoModal(true);
            } else {
              toast.success("GitHub reconnected successfully!");
            }
          } catch (err) {
            console.error("Failed to save GitHub connection:", err);
            toast.error("Failed to save connection. Please try again.");
          }
        })();
      }, 500);

      return () => {
        window.clearTimeout(timer);
      };
    }
  }, [isAuthenticated, isLoading, saveConnection]);

  useEffect(() => {
    // Handle existing but incomplete connections (no repo set yet)
    if (isLoading || !isAuthenticated || connection === undefined) return;

    if (connection && (!connection.repoOwner || connection.repoOwner === "")) {
      setShowRepoModal(true);
    } else {
      setShowRepoModal(false);
    }
  }, [connection, isAuthenticated, isLoading]);
  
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
        
        {/* GitHub Integration Card + Status */}
        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-900">
                <Github className="mr-2 h-5 w-5" />
                GitHub Integration
              </CardTitle>
              <CardDescription className="text-blue-700">
                Connect your GitHub account to publish blogs directly to your repository.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <GitHubConnectButton />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowRepoModal(true)}>
                  Change Repository
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setShowDisconnect(true)}>
                  Disconnect
                </Button>
              </div>
            </CardContent>
          </Card>

          <GitHubConnectionStatus
            onChangeRepo={() => setShowRepoModal(true)}
            onDisconnect={() => setShowDisconnect(true)}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PenSquare className="mr-2 h-5 w-5 text-green-600" />
                Generate Blog
              </CardTitle>
              <CardDescription>Create AI-powered blog posts</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/dashboard/generate">
                <Button className="w-full">
                  Open Generator
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5 text-blue-600" />
                Calendar
              </CardTitle>
              <CardDescription>Schedule and manage publishing</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/dashboard/calendar">
                <Button className="w-full" variant="outline">
                  View Calendar
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5 text-green-600" />
                Blogs List
              </CardTitle>
              <CardDescription>Browse and manage generated blogs</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/dashboard/blogs">
                <Button className="w-full" variant="outline">
                  View Blogs
                </Button>
              </Link>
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

      <DisconnectDialog
        open={showDisconnect}
        onClose={() => setShowDisconnect(false)}
        onDisconnected={() => {
          setShowRepoModal(false);
        }}
      />
      <RepositorySelectionModal
        open={showRepoModal}
        onComplete={() => setShowRepoModal(false)}
      />
    </div>
  );
}
